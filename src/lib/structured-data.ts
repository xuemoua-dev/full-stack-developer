import { pagePath, type Lang } from "@/i18n/lang";
import { getPortfolio } from "@/lib/content/store";
import { getSite } from "@/lib/site";

export function personJsonLd(lang: Lang): string {
  const { person, contact, skills, languages, education, experience } = getPortfolio(lang);
  const site = getSite(lang);
  const currentJob = experience.find((job) => job.period.end === "present");

  const data = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${site.url}${pagePath(lang)}`,
    inLanguage: lang,
    name: site.title,
    description: site.description,
    mainEntity: {
      "@type": "Person",
      name: site.fullName,
      givenName: person.firstName,
      familyName: person.lastName,
      jobTitle: person.title,
      image: `${site.url}${person.photo.src}`,
      url: site.url,
      email: `mailto:${contact.email}`,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Vientiane",
        addressCountry: "LA",
      },
      worksFor: currentJob && { "@type": "Organization", name: currentJob.company },
      alumniOf: education.map((item) => ({
        "@type": "CollegeOrUniversity",
        name: item.institution,
      })),
      knowsAbout: skills.map((skill) => skill.name),
      knowsLanguage: languages.map((language) => language.name),
    },
  };

  // Escape "<" so no value can close the script element.
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
