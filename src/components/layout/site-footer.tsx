import Link from "next/link";
import { sections } from "@/data/navigation";
import { pagePath, sectionPath, type Lang } from "@/i18n/lang";
import { getText } from "@/i18n/text";
import { getPortfolio } from "@/lib/content/store";
import { getSite } from "@/lib/site";

const linkClass =
  "inline-flex min-h-11 items-center underline decoration-on-panel/30 underline-offset-4 transition-colors hover:decoration-on-panel";

export function SiteFooter({ lang }: { lang: Lang }) {
  const { contact } = getPortfolio(lang);
  const { nav } = getText(lang);

  return (
    <footer className="relative mt-6 px-5 sm:px-8 bg-panel text-on-panel">
      {/* The bottom bar floats over the last 6rem on small screens. */}
      <div className="mx-auto max-w-7xl pb-32 pt-12 lg:pb-12">
        {/* The bottom bar has these links on small screens. */}
        <nav aria-label={nav.footer} className="mb-8 max-lg:hidden">
          <ul className="flex flex-wrap gap-x-6">
            {sections.map(({ id }) => (
              <li key={id}>
                <Link href={sectionPath(lang, id)} className={linkClass}>{nav.sections[id]}</Link>
              </li>
            ))}
            <li><Link href={pagePath(lang, "cv")} className={linkClass}>CV</Link></li>
          </ul>
        </nav>
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 text-on-panel-soft">
          <p>© {new Date().getFullYear()} {getSite(lang).fullName}</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-1">
            <li>
              <a href={`mailto:${contact.email}`} className="hover:text-on-panel">{contact.email}</a>
            </li>
            {contact.social.map(({ label, value, href }, index) => (
              <li key={index}>
                {href ? (
                  <a href={href} rel="noopener noreferrer" target="_blank" className="hover:text-on-panel">{label}</a>
                ) : (
                  `${label}: ${value}`
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
