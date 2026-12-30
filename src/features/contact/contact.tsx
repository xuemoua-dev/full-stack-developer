import { CvButtons } from "@/components/shared/cv-buttons";
import { Section } from "@/components/ui/section";
import { TileGrid } from "@/components/ui/tile-grid";
import type { Lang } from "@/i18n/lang";
import { getText } from "@/i18n/text";
import { getPortfolio } from "@/lib/content/store";
import { ContactForm } from "@/features/contact/contact-form";
import { CopyButton } from "@/features/contact/copy-button";
import { getSite } from "@/lib/site";

/** "+8562077412886" becomes "+856 20 77 412 886". */
function formatPhone(phone: string) {
  return phone.replace(/^\+856(20)(\d{2})(\d{3})(\d{3})$/, "+856 $1 $2 $3 $4");
}

const linkClass =
  "underline decoration-accent/40 decoration-1 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent";

export function Contact({ lang }: { lang: Lang }) {
  const { contact, person } = getPortfolio(lang);
  const { contact: text, cv, form } = getText(lang);
  const showWebsite = new URL(person.website).origin !== getSite(lang).url;
  const canSend = Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_FROM);

  return (
    <Section id="contact" title={text.title}>
      <TileGrid className="grid gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div className="tile p-6 sm:p-8 lg:row-span-2 lg:p-10">
          <h3 className="mb-6 text-2xl">{text.send}</h3>
          <ContactForm recipient={contact.email} canSend={canSend} text={form} />
        </div>

        <div className="tile p-6 sm:p-8">
          <div className="flex items-center justify-between gap-2">
            <a
              href={`mailto:${contact.email}`}
              className={`${linkClass} min-w-0 font-display text-xl font-semibold tracking-tight [overflow-wrap:anywhere]`}
            >
              {contact.email}
            </a>
            <CopyButton value={contact.email} label={text.copyEmail} done={text.copied} />
          </div>
          <dl className="mt-3 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-soft">{text.phone}</dt>
              {contact.phones.map((phone, index) => (
                <dd key={index}>
                  <a href={`tel:${phone}`} className={`${linkClass} inline-flex min-h-9 items-center whitespace-nowrap tabular-nums`}>
                    {formatPhone(phone)}
                  </a>
                </dd>
              ))}
            </div>
            {contact.social.map(({ label, value, href }, index) => (
              <div key={index}>
                <dt className="text-soft">{label}</dt>
                <dd className="mt-1">
                  {href ? (
                    <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{value}</a>
                  ) : (
                    value
                  )}
                </dd>
              </div>
            ))}
            <div className="sm:col-span-2">
              <dt className="text-soft">{text.address}</dt>
              <dd>{contact.address}, {text.country}</dd>
            </div>
            {showWebsite && (
              <div className="sm:col-span-2">
                <dt className="text-soft">{text.website}</dt>
                <dd>
                  <a href={person.website} className={linkClass}>{new URL(person.website).host}</a>
                </dd>
              </div>
            )}
          </dl>
        </div>

        <div className="tile flex flex-col justify-between gap-8 bg-panel p-6 text-on-panel sm:p-8">
          <div
            aria-hidden="true"
            className="absolute -bottom-2/3 -right-1/4 size-[30rem] rounded-full bg-[radial-gradient(closest-side,var(--panel-glow),transparent)]"
          />
          <div className="relative">
            <h3 className="text-2xl">{cv.title}</h3>
            <p className="mt-2 text-on-panel-soft">{cv.note}</p>
          </div>
          <CvButtons lang={lang} className="relative" />
        </div>
      </TileGrid>
    </Section>
  );
}
