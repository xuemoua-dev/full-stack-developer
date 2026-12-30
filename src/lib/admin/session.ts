import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { readAccount } from "@/lib/admin/account";
import { securityPolicy } from "@/lib/admin/policy";

const COOKIE = "portfolio_admin";
const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

type Session = { createdAt: number; lastSeen: number; passwordChangedAt: string };
type AuthState = { sessions: Map<string, Session>; attempts: number; lockedUntil: number };

/*
 * Kept in memory, so a restart logs everyone out and clears a lock. The site
 * runs as one Node.js process. `globalThis` shares the state between the page
 * and the actions, which Next.js can load as separate modules.
 */
const STATE = Symbol.for("portfolio.admin.auth");
const shared = globalThis as typeof globalThis & { [STATE]?: AuthState };
const state = (shared[STATE] ??= { sessions: new Map(), attempts: 0, lockedUntil: 0 });

const keyOf = (token: string) => createHash("sha256").update(token).digest("hex");

function isAlive(session: Session, passwordChangedAt: string, now: number): boolean {
  return (
    session.passwordChangedAt === passwordChangedAt &&
    now - session.lastSeen < securityPolicy.idleMinutes * MINUTE &&
    now - session.createdAt < securityPolicy.sessionDays * DAY
  );
}

/** The key of this browser's login, or null. Also counts as activity. */
export async function getSession(): Promise<string | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  const account = readAccount();
  if (!token || !account) return null;

  const key = keyOf(token);
  const session = state.sessions.get(key);
  const now = Date.now();
  if (!session) return null;
  if (!isAlive(session, account.passwordChangedAt, now)) {
    state.sessions.delete(key);
    return null;
  }
  session.lastSeen = now;
  return key;
}

export async function startSession(passwordChangedAt: string, remember: boolean) {
  const now = Date.now();
  for (const [key, session] of state.sessions) {
    if (!isAlive(session, passwordChangedAt, now)) state.sessions.delete(key);
  }

  const token = randomBytes(32).toString("base64url");
  state.sessions.set(keyOf(token), { createdAt: now, lastSeen: now, passwordChangedAt });

  // Browsers drop a secure cookie on plain http, which is how the site runs on
  // your own computer.
  const secure = (await headers()).get("origin")?.startsWith("https:") ?? true;
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "strict",
    secure,
    path: "/admin",
    // Without a maximum age, the cookie goes when the browser closes.
    ...(remember && { maxAge: (securityPolicy.sessionDays * DAY) / 1000 }),
  });
}

export async function endSession() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token) state.sessions.delete(keyOf(token));
  store.delete({ name: COOKIE, path: "/admin" });
}

/** After a new password: keeps this login, and the others only when asked to. */
export function renewSessions(current: string, passwordChangedAt: string, keepOthers: boolean) {
  for (const [key, session] of state.sessions) {
    if (key === current || keepOthers) session.passwordChangedAt = passwordChangedAt;
    else state.sessions.delete(key);
  }
}

/** Time when the lock ends, or null when the account is open. */
export function getLock(now = Date.now()): number | null {
  if (state.lockedUntil > now) return state.lockedUntil;
  if (state.lockedUntil > 0) {
    state.lockedUntil = 0;
    state.attempts = 0;
  }
  return null;
}

export type PasswordCheck =
  | { ok: true }
  /** `attemptsLeft` is null while the form should not show it. */
  | { ok: false; lockedUntil: number | null; attemptsLeft: number | null };

/**
 * Runs one password check and counts it. The try counts before the slow hash
 * starts, so many requests at once cannot get extra guesses.
 */
export async function countAttempt(check: () => Promise<boolean>): Promise<PasswordCheck> {
  const lock = getLock();
  if (lock) return { ok: false, lockedUntil: lock, attemptsLeft: null };
  if (state.attempts >= securityPolicy.maxAttempts) {
    // The last allowed tries are still being checked.
    return { ok: false, lockedUntil: Date.now() + securityPolicy.lockMinutes * MINUTE, attemptsLeft: null };
  }

  const attempt = ++state.attempts;
  if (await check()) {
    state.attempts = 0;
    return { ok: true };
  }
  if (attempt >= securityPolicy.maxAttempts) {
    state.lockedUntil = Date.now() + securityPolicy.lockMinutes * MINUTE;
    console.warn(`Admin login locked for ${securityPolicy.lockMinutes} minutes after ${attempt} wrong passwords`);
    return { ok: false, lockedUntil: state.lockedUntil, attemptsLeft: null };
  }
  return {
    ok: false,
    lockedUntil: null,
    attemptsLeft: attempt >= securityPolicy.showAttemptsFrom ? securityPolicy.maxAttempts - attempt : null,
  };
}
