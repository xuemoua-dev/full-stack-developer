import Image from "next/image";
import type { Lang } from "@/i18n/lang";
import { getText } from "@/i18n/text";
import { getPortfolio } from "@/lib/content/store";

export function About({ lang }: { lang: Lang }) {
  const { person, about, summary, languages } = getPortfolio(lang);
  const text = getText(lang).about;
  const points = [
    { term: text.career, text: summary.overview },
    { term: text.expertise, text: summary.expertise },
    { term: text.objective, text: summary.objective },
  ];

  return (
    <section
      id="about"
      aria-labelledby="about-title"
      data-stage="over"
      className="px-5 py-16 sm:px-8 sm:py-20 lg:py-28"
    >
      <div className="mx-auto grid max-w-7xl gap-x-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="hidden lg:block">
          {/* The portrait from the hero lands here. */}
          <Image
            data-anchor="about-portrait"
            src={person.photo.cutout}
            alt=""
            width={person.photo.width}
            height={person.photo.height}
            sizes="460px"
            className="flat-copy portrait-mask sticky top-[14svh] mx-auto h-[min(78svh,44rem,58vw)] w-auto max-w-none"
          />
        </div>
        <div>
          <h2
            id="about-title"
            className="text-[clamp(3rem,12vw,4.5rem)] font-extrabold leading-[0.95] tracking-[-0.04em] lo:leading-[1.3] lo:tracking-normal lg:text-[5.25rem]"
          >
            {text.title[0]}<span className="text-accent">{text.title[1]}</span>
          </h2>
          <div className="mt-8 max-w-[52ch] space-y-5 font-display text-xl leading-snug tracking-tight sm:text-2xl">
            {about.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          </div>
          <dl className="mt-12 divide-y divide-line border-y border-line">
            {points.map(({ term, text: point }) => (
              <div key={term} className="grid gap-1 py-5 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-6">
                <dt className="font-semibold">{term}</dt>
                <dd className="max-w-[60ch] text-soft">{point}</dd>
              </div>
            ))}
          </dl>
          <h3 className="mt-12 text-2xl">{text.languages}</h3>
          <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
            {languages.map(({ name, proficiency }, index) => (
              <li key={index}>
                <span className="block font-display text-xl font-semibold tracking-tight">{name}</span>
                <span className="text-soft">{proficiency}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
