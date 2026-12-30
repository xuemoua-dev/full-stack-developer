import { fill, getText } from "@/i18n/text";
import { getPortfolio } from "@/lib/content/store";
import { validateContact } from "@/lib/contact";
import { createRateLimiter } from "@/lib/rate-limit";

const MAX_BODY_BYTES = 20_000;
const HOUR = 60 * 60 * 1000;

const visitorLimit = createRateLimiter({ limit: 5, windowMs: HOUR });
// Holds even when a visitor changes address on every request.
const siteLimit = createRateLimiter({ limit: 60, windowMs: HOUR });

const reply = (status: number, body: object) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  return origin !== null && URL.canParse(origin) && new URL(origin).host === host;
}

export async function POST(request: Request) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM;
  if (!apiKey || !from) return reply(503, { error: "not_configured" });

  if (!isSameOrigin(request)) return reply(403, { error: "forbidden" });
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return reply(415, { error: "unsupported_type" });
  }
  if (Number(request.headers.get("content-length") ?? Infinity) > MAX_BODY_BYTES) {
    return reply(413, { error: "too_large" });
  }

  const visitor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!visitorLimit(visitor) || !siteLimit("site")) return reply(429, { error: "rate_limited" });

  const body: unknown = await request.json().catch(() => null);

  // People never see this field. Bots that fill it in are told it worked.
  if (typeof body === "object" && body !== null && "website" in body && body.website) {
    return reply(200, { ok: true });
  }

  const result = validateContact(body);
  if (!result.ok) return reply(422, { error: "invalid", errors: result.errors });

  const { name, email, message } = result.message;
  const sent = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [process.env.CONTACT_TO || getPortfolio("lo").contact.email],
      reply_to: email,
      subject: fill(getText("lo").form.subject, { name }),
      text: `${message}\n\n${name}\n${email}`,
    }),
    signal: AbortSignal.timeout(10_000),
  }).catch(() => null);

  if (!sent?.ok) {
    console.error("Contact email was not sent", sent?.status ?? "no response");
    return reply(502, { error: "send_failed" });
  }
  return reply(200, { ok: true });
}
