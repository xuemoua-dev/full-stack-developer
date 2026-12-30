import Image from "next/image";
import Link from "next/link";
import { DownloadCvButton } from "@/components/shared/cv-buttons";
import { buttonStyles } from "@/components/ui/button-styles";
import { Icon } from "@/components/ui/icon";
import { sectionPath, type Lang } from "@/i18n/lang";
import { getText } from "@/i18n/text";
import { getPortfolio } from "@/lib/content/store";
import { heroWords } from "@/data/scene";
import { FlatWord } from "@/features/scene/flat-word";
import { formatPeriod } from "@/utils/period";

/** English puts the main word of a job title last, and Lao puts it first. */
function splitTitle(title: string, lang: Lang): [accent: string, rest: string] {
  const space = lang === "lo" ? title.indexOf(" ") : title.lastIndexOf(" ");
  return space < 0 ? ["", title] : [title.slice(0, space), title.slice(space + 1)];
}

export function Hero({ lang }: { lang: Lang }) {
  const { person, hero, experience } = getPortfolio(lang);
  const currentJob = experience.find((job) => job.period.end === "present");
  const [jobAccent, jobRest] = splitTitle(person.title, lang);

  return (
    <section
      aria-labelledby="hero-title"
      data-stage="over"
      data-anchor="hero"
      className="px-5 sm:px-8 lg:min-h-svh"
    >
      <div className="relative mx-auto max-w-7xl lg:flex lg:min-h-svh lg:items-center">
        <div className="relative h-[58svh] min-h-96 lg:static lg:h-auto lg:min-h-0">
          <div
            data-anchor="word"
            className="absolute inset-x-[-3%] top-[25%] lg:left-[11%] lg:right-[-3%] lg:top-[29%]"
          >
            <FlatWord word={heroWords[lang]} className="flat-copy block text-panel" />
          </div>
          <Image
            data-anchor="hero-portrait"
            src={person.photo.cutout}
            alt={person.photo.alt}
            width={person.photo.width}
            height={person.photo.height}
            preload
            fetchPriority="high"
            sizes="(min-width: 1024px) 440px, 65vw"
            className="flat-copy portrait-mask absolute bottom-0 left-1/2 h-[calc(100%-5rem)] w-auto max-w-none -translate-x-1/2 lg:left-[63%] lg:h-[min(82svh,48rem)] xl:left-[59%]"
          />
          <p data-clear className="absolute bottom-4 right-0 text-right font-display text-[clamp(1.75rem,8.4vw,2.75rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.03em] lo:leading-[1.3] lo:tracking-normal lg:bottom-[13svh] lg:text-[clamp(2.75rem,4.6vw,4.25rem)]">
            <span className="block text-activity">{jobAccent}</span>
            <span className="block">{jobRest}</span>
          </p>
        </div>

        <div className="relative pb-14 pt-8 lg:w-[31rem] lg:pb-16 lg:pt-28">
          <h1 id="hero-title" className="font-extrabold">
            <span className="block text-2xl font-medium tracking-[-0.02em] lo:tracking-normal sm:text-3xl">{hero.greeting}</span>{" "}
            <span className="mt-2 block text-[clamp(2.75rem,12.5vw,4.5rem)] leading-[0.95] tracking-[-0.04em] text-accent lo:leading-[1.3] lo:tracking-normal lg:text-[clamp(3.5rem,5.4vw,5rem)]">
              {person.firstName}{" "}
              <br />
              {person.lastName}
            </span>
          </h1>
          <p data-clear className="mt-6 w-fit max-w-[44ch] text-lg leading-relaxed text-soft">{hero.introduction}</p>
          <div data-clear className="mt-8 flex w-fit flex-wrap gap-3">
            <DownloadCvButton lang={lang} />
            <Link href={sectionPath(lang, "projects")} className={buttonStyles("secondary")}>
              <Icon name="screen" />
              {getText(lang).hero.viewProjects}
            </Link>
          </div>
          {currentJob && (
            <p className="mt-8 text-soft">
              <span className="font-semibold text-ink">{currentJob.company}</span>
              <br />
              {formatPeriod(currentJob.period, lang)}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
