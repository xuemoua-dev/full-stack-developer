import { Section } from "@/components/ui/section";
import type { Lang } from "@/i18n/lang";
import { getText } from "@/i18n/text";
import { getPortfolio } from "@/lib/content/store";
import { ProjectText, ProjectVisual } from "@/features/projects/project-panel";
import { ProjectShowcase } from "@/features/projects/project-showcase";

export function Projects({ lang }: { lang: Lang }) {
  const items = getPortfolio(lang).projects.map((project, index) => ({
    id: `project-${index + 1}`,
    title: project.title,
    client: project.client,
    visual: <ProjectVisual project={project} />,
    text: <ProjectText lang={lang} project={project} />,
  }));

  return (
    <Section id="projects" title={getText(lang).projects.title} scene>
      <ProjectShowcase items={items} />
    </Section>
  );
}
