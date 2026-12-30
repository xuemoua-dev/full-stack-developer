import { renderToBuffer } from "@react-pdf/renderer";
import { CvDocument } from "@/features/resume/cv-document";
import { langs, type Lang } from "@/i18n/lang";
import { getSite } from "@/lib/site";

// Rendered at build time and again after a save on the admin page, then served
// as a static file. Requests cost nothing to answer, so there is no rate limit.
export const dynamic = "force-static";
export const dynamicParams = false;

export const generateStaticParams = () => langs.map((lang) => ({ lang }));

export async function GET(_request: Request, { params }: { params: Promise<{ lang: string }> }) {
  // Other values never get here, because dynamicParams is off.
  const lang = (await params).lang as Lang;
  const pdf = await renderToBuffer(CvDocument({ lang }));

  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${getSite(lang).cvFileName}"`,
      // The CV contains personal details such as the date of birth.
      "X-Robots-Tag": "noindex",
    },
  });
}
