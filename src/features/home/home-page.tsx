import { heroWords } from "@/data/scene";
import { About } from "@/features/about/about";
import { Achievements } from "@/features/certifications/achievements";
import { Contact } from "@/features/contact/contact";
import { Education } from "@/features/education/education";
import { Experience } from "@/features/experience/experience";
import { Hero } from "@/features/hero/hero";
import { Projects } from "@/features/projects/projects";
import { SceneRoot } from "@/features/scene/scene-root";
import { Skills } from "@/features/skills/skills";
import type { Lang } from "@/i18n/lang";
import { getPortfolio } from "@/lib/content/store";
import { personJsonLd } from "@/lib/structured-data";

export function HomePage({ lang }: { lang: Lang }) {
  const { cutout, width, height } = getPortfolio(lang).person.photo;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: personJsonLd(lang) }} />
      <SceneRoot photo={{ src: cutout, width, height }} word={heroWords[lang]}>
        <Hero lang={lang} />
        <About lang={lang} />
        <Skills lang={lang} />
        <Experience lang={lang} />
        <Projects lang={lang} />
        <Education lang={lang} />
        <Achievements lang={lang} />
        <Contact lang={lang} />
      </SceneRoot>
    </>
  );
}
