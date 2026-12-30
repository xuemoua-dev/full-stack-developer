import Image from "next/image";
import { buttonStyles } from "@/components/ui/button-styles";
import { Icon } from "@/components/ui/icon";
import { TechIcon } from "@/components/ui/tech-icon";
import { ProjectDrawing } from "@/features/projects/project-drawing";
import type { Lang } from "@/i18n/lang";
import { fill, getText } from "@/i18n/text";
import type { Project } from "@/types/portfolio";

/** The screenshot when there is one. Otherwise the spot where the 3D model stands. */
export function ProjectVisual({ project }: { project: Project }) {
  const { image, drawing, technologies } = project;
  if (image) {
    return <Image src={image.src} alt={image.alt} fill sizes="(min-width: 1024px) 860px, 100vw" className="object-cover object-top" />;
  }
  return (
    <div
      data-model={drawing}
      data-technologies={technologies.join("|")}
      className="absolute inset-3 flex items-center justify-center lg:inset-y-10 lg:left-auto lg:right-0 lg:w-[max(var(--column),54%)]"
    >
      <div className="flat-copy flex w-full justify-center px-4">
        <ProjectDrawing drawing={drawing} technologies={technologies} />
      </div>
    </div>
  );
}

export function ProjectText({ lang, project }: { lang: Lang; project: Project }) {
  const { title, client, role, description, technologies, url, github } = project;
  const text = getText(lang).projects;

  return (
    <>
      <h3 className="text-2xl leading-tight sm:text-3xl">{title}</h3>
      <p className="mt-3 text-lg leading-relaxed text-soft">{description}</p>
      <p className="mt-4">
        <span className="font-semibold">{client}</span>, {role}
      </p>
      {technologies.length > 0 && (
        <ul aria-label={text.technologies} className="mt-5 flex flex-wrap gap-2">
          {technologies.map((name) => (
            <li
              key={name}
              className="flex items-center gap-2 rounded-full border border-line bg-paper/60 py-1 pl-2 pr-3 text-[0.9375rem] font-medium"
            >
              <TechIcon name={name} className="size-4 text-accent" />
              {name}
            </li>
          ))}
        </ul>
      )}
      {(url || github) && (
        <div className="mt-6 flex flex-wrap gap-3">
          {url && (
            <a href={url} target="_blank" rel="noopener noreferrer" className={buttonStyles("primary")}>
              {text.demo} <Icon name="external" />
              <span className="sr-only">{fill(text.demoOf, { title })}</span>
            </a>
          )}
          {github && (
            <a href={github} target="_blank" rel="noopener noreferrer" className={buttonStyles("secondary")}>
              GitHub <Icon name="external" />
              <span className="sr-only">{fill(text.codeOf, { title })}</span>
            </a>
          )}
        </div>
      )}
    </>
  );
}
