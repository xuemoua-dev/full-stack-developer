import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/ui/icon";
import { Section } from "@/components/ui/section";
import { TechIcon } from "@/components/ui/tech-icon";
import { TileGrid } from "@/components/ui/tile-grid";
import type { Lang } from "@/i18n/lang";
import { getText } from "@/i18n/text";
import { getPortfolio } from "@/lib/content/store";
import type { Skill } from "@/types/portfolio";
import { cn } from "@/utils/cn";

/** Picks an icon by topic, so the entries can change and move. Knows the words in both languages. */
function supportIcon(entry: string): IconName {
  if (/network|server|cloud|ເຄືອຂ່າຍ|ເຊີບເວີ|ຄລາວ/i.test(entry)) return "network";
  if (/troubleshoot|repair|maintenance|install|ແກ້ໄຂ|ສ້ອມ|ບຳລຸງ|ຕິດຕັ້ງ/i.test(entry)) return "wrench";
  if (/maxhub|screen|display|hardware|ໜ້າຈໍ|ຮາດແວ/i.test(entry)) return "screen";
  return "check";
}

/** Strongest first, using the levels from the CV. */
function skillsIn(skills: readonly Skill[], group: Skill["group"]) {
  return skills
    .filter((skill) => skill.group === group)
    .toSorted((a, b) => b.level - a.level);
}

function SkillTile({ title, className, children }: {
  title: string; className?: string; children: ReactNode;
}) {
  return (
    <div className={cn("tile lean flex flex-col justify-between gap-8 p-6 sm:p-8", className)}>
      <h3 className="text-lg text-soft">{title}</h3>
      {children}
    </div>
  );
}

type SkillListProps = {
  skills: readonly Skill[];
  /** Bigger logos, for the main tile. */
  large?: boolean;
  /** The tile is wide enough for four logos in a row. */
  wide?: boolean;
};

function SkillList({ skills, large = false, wide = false }: SkillListProps) {
  return (
    <ul
      className={cn(
        "grid gap-x-4 gap-y-8",
        skills.length > 1 && "grid-cols-2",
        skills.length > 1 && wide && "sm:max-md:grid-cols-4 lg:grid-cols-4",
      )}
    >
      {skills.map(({ name }, index) => (
        <li key={index} data-skill className="flex flex-col gap-4">
          {/* The 3D logo lands on this spot. */}
          <span data-logo={name} className={cn("block", large ? "size-20 sm:size-28 lg:size-32" : "size-16 lg:size-20")}>
            <TechIcon name={name} className="flat-copy size-full p-[9%]" />
          </span>
          <span className="font-display text-xl font-semibold tracking-tight">{name}</span>
        </li>
      ))}
    </ul>
  );
}

export function Skills({ lang }: { lang: Lang }) {
  const { skills, otherExpertise } = getPortfolio(lang);
  const { title, groups, support } = getText(lang).skills;
  const web = skillsIn(skills, "Web frameworks");
  const languages = skillsIn(skills, "Languages");
  const side = [
    { title: groups.Mobile, skills: skillsIn(skills, "Mobile") },
    { title: groups["Office tools"], skills: skillsIn(skills, "Office tools") },
  ].filter((group) => group.skills.length > 0);

  // A group without skills has no tile, and its neighbours take the space.
  const sideSpan = web.length > 0 ? "md:col-span-2" : side.length > 1 ? "md:col-span-3" : "md:col-span-6";

  return (
    <Section id="skills" title={title} scene>
      <TileGrid className="grid gap-4 md:grid-cols-6">
        {web.length > 0 && (
          <SkillTile
            title={groups["Web frameworks"]}
            className={cn(side.length > 0 ? "md:col-span-4" : "md:col-span-6", side.length > 1 && "md:row-span-2")}
          >
            <SkillList skills={web} large />
          </SkillTile>
        )}
        {side.map(({ title, skills }) => (
          <SkillTile key={title} title={title} className={sideSpan}>
            <SkillList skills={skills} />
          </SkillTile>
        ))}
        {otherExpertise.length > 0 && (
          <SkillTile
            title={support}
            className={cn("md:order-last", languages.length > 0 ? "md:col-span-2" : "md:col-span-6")}
          >
            <ul className="space-y-3">
              {otherExpertise.map((item, index) => (
                <li key={index} className="flex items-center gap-3 font-semibold leading-snug">
                  <Icon name={supportIcon(item)} className="text-accent" />
                  {item}
                </li>
              ))}
            </ul>
          </SkillTile>
        )}
        {languages.length > 0 && (
          <SkillTile
            title={groups.Languages}
            className={otherExpertise.length > 0 ? "md:col-span-4" : "md:col-span-6"}
          >
            <SkillList skills={languages} wide />
          </SkillTile>
        )}
      </TileGrid>
    </Section>
  );
}
