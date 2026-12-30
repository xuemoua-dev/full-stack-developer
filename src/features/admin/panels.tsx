import type { ReactNode } from "react";
import type { IconName } from "@/components/ui/icon";
import { CommaField, LevelField, PairField, PeriodField, SelectField, TextField } from "@/features/admin/fields";
import { ItemList, PairList, TextList } from "@/features/admin/lists";
import type { Localized } from "@/i18n/lang";
import { getText } from "@/i18n/text";
import type {
  Activity, Education, Job, Period, Project, Reference, Skill, SocialLink, SpokenLanguage,
} from "@/types/portfolio";
import { formatPeriod } from "@/utils/period";

export type Panel = {
  id: string;
  label: string;
  icon: IconName;
  /** The parts of the content that this panel edits. */
  owns: readonly string[];
  content: ReactNode;
};

function Group({ title, note, children }: { title?: string; note?: string; children: ReactNode }) {
  return (
    <section className="border-t border-line pt-6 first:border-0 first:pt-0">
      {title && <h3 className="font-sans text-lg tracking-normal">{title}</h3>}
      {note && <p className="mt-1 max-w-[60ch] text-soft">{note}</p>}
      <div className={title || note ? "mt-4" : undefined}>{children}</div>
    </section>
  );
}

function Grid({ children }: { children: ReactNode }) {
  return <div className="grid gap-5 sm:grid-cols-2">{children}</div>;
}

const thisYear = () => new Date().getFullYear();
const newPeriod = () => ({ start: { year: thisYear(), month: 1 }, end: { year: thisYear(), month: 1 } });
const newText = (): Localized => ({ lo: "", en: "" });

/** An unfinished date has no text yet. */
function periodText(period: Period): string {
  try {
    return formatPeriod(period, "lo");
  } catch {
    return "ວັນທີຍັງບໍ່ຄົບ";
  }
}

const join = (...parts: string[]) => parts.filter(Boolean).join(", ");
const percent = (level: number) => `${Math.round(level * 100)}%`;

const site = getText("lo");
const groupNames = site.skills.groups;
const skillGroups = ["Languages", "Web frameworks", "Mobile", "Office tools"] as const;
const skillGroupOptions = skillGroups.map((group) => ({ value: group, label: groupNames[group] }));
const columnOptions = [
  { value: "skills", label: site.pdf.skills },
  { value: "software", label: site.pdf.software },
] as const;
const drawingOptions = [
  { value: "stack", label: "ຊັ້ນຂອງແອັບເວັບ" },
  { value: "device", label: "ໂທລະສັບ" },
  { value: "page", label: "ໜ້າເວັບ" },
  { value: "network", label: "ເຄືອຂ່າຍ" },
] as const;

function ActivityList({ path, empty }: { path: string; empty?: string }) {
  return (
    <ItemList<Activity<Localized>>
      path={path}
      noun="ລາຍການ"
      empty={empty}
      title={(item) => item.title.lo}
      subtitle={(item) => periodText(item.period)}
      create={() => ({ title: newText(), detail: newText(), period: newPeriod() })}
    >
      {(item) => (
        <>
          <PairField path={`${item}.title`} label="ຊື່ລາຍການ" />
          <PairField path={`${item}.detail`} label="ລາຍລະອຽດ" multiline />
          <PeriodField path={`${item}.period`} allowDays />
        </>
      )}
    </ItemList>
  );
}

export function getPanels(maxProjects: number): readonly Panel[] {
  return [
    {
      id: "profile",
      label: "ຂໍ້ມູນຫຼັກ",
      icon: "person",
      owns: ["person.firstName", "person.lastName", "person.title", "person.photo", "hero", "siteDescription"],
      content: (
        <>
          <Group>
            <Grid>
              <PairField path="person.firstName" label="ຊື່" />
              <PairField path="person.lastName" label="ນາມສະກຸນ" />
              <PairField
                path="person.title"
                label="ຕຳແໜ່ງ"
                hint="ຂໍ້ຄວາມໃຫຍ່ຂ້າງຮູບ. ພາສາລາວຂຶ້ນແຖວໃໝ່ຫຼັງຊ່ອງຫວ່າງທຳອິດ, ພາສາອັງກິດກ່ອນຄຳສຸດທ້າຍ."
              />
              <PairField path="hero.greeting" label="ຄຳທັກທາຍເທິງຊື່" />
              <PairField path="hero.introduction" label="ຄຳແນະນຳຕົວ" multiline />
            </Grid>
          </Group>
          <Group title="ຜົນການຄົ້ນຫາ ແລະ ຕົວຢ່າງລິ້ງ" note="ຄົນເຫັນຂໍ້ຄວາມນີ້ກ່ອນເປີດເວັບໄຊ.">
            <Grid>
              <PairField path="hero.headline" label="ແຖວລຸ່ມຊື່ໃນຮູບຕົວຢ່າງ" />
              <PairField path="siteDescription" label="ຄຳອະທິບາຍໃນຜົນການຄົ້ນຫາ" hint="ສະແດງໄດ້ປະມານ 150 ຕົວອັກສອນ." multiline />
              <PairField path="person.photo.alt" label="ໃນຮູບມີຫຍັງ" hint="ອ່ານອອກສຽງໃຫ້ຄົນທີ່ເບິ່ງຮູບບໍ່ເຫັນ." />
            </Grid>
          </Group>
        </>
      ),
    },
    {
      id: "about",
      label: site.nav.sections.about,
      icon: "document",
      owns: ["about", "summary"],
      content: (
        <>
          <Group title="ຫຍໍ້ໜ້າ">
            <PairList path="about" noun="ຫຍໍ້ໜ້າ" multiline />
          </Group>
          <Group title="ສະຫຼຸບ">
            <Grid>
              <PairField path="summary.overview" label={site.about.career} multiline />
              <PairField path="summary.expertise" label={site.about.expertise} multiline />
              <PairField path="summary.objective" label={site.about.objective} multiline />
            </Grid>
          </Group>
        </>
      ),
    },
    {
      id: "skills",
      label: site.nav.sections.skills,
      icon: "code",
      owns: ["skills", "otherExpertise", "languages"],
      content: (
        <>
          <Group title={site.skills.title} note="ແຕ່ລະກຸ່ມສະແດງລະດັບສູງສຸດກ່ອນ. ແຖບລະດັບ ແລະ ຖັນ ມີໃນ PDF ເທົ່ານັ້ນ.">
            <ItemList<Skill>
              path="skills"
              noun="ທັກສະ"
              title={(item) => item.name}
              subtitle={(item) => join(groupNames[item.group], percent(item.level))}
              create={() => ({ name: "", group: "Languages", level: 0.6, cvColumn: "skills" })}
            >
              {(item) => (
                <>
                  <TextField path={`${item}.name`} label="ຊື່ທັກສະ" />
                  <SelectField path={`${item}.group`} label="ກຸ່ມ" options={skillGroupOptions} />
                  <LevelField path={`${item}.level`} label="ລະດັບ" />
                  <SelectField path={`${item}.cvColumn`} label="ຖັນໃນ PDF" options={columnOptions} />
                </>
              )}
            </ItemList>
          </Group>
          <Group title={site.skills.support}>
            <PairList path="otherExpertise" noun="ຫົວຂໍ້" empty="ຍັງບໍ່ມີຫົວຂໍ້. ເວັບໄຊຈະເຊື່ອງກ່ອງນີ້." />
          </Group>
          <Group title="ພາສາທີ່ທ່ານໃຊ້">
            <ItemList<SpokenLanguage<Localized>>
              path="languages"
              noun="ພາສາ"
              title={(item) => item.name.lo}
              subtitle={(item) => join(item.proficiency.lo, percent(item.level))}
              create={() => ({ name: newText(), proficiency: newText(), level: 0.5 })}
            >
              {(item) => (
                <>
                  <PairField path={`${item}.name`} label="ພາສາ" />
                  <PairField
                    path={`${item}.proficiency`}
                    label="ຄວາມສາມາດ"
                    placeholder={{ lo: "ພາສາແມ່, ປານກາງ, ເບື້ອງຕົ້ນ", en: "Native, Intermediate, Beginner" }}
                  />
                  <LevelField path={`${item}.level`} label="ລະດັບໃນ PDF" />
                </>
              )}
            </ItemList>
          </Group>
        </>
      ),
    },
    {
      id: "experience",
      label: site.nav.sections.experience,
      icon: "briefcase",
      owns: ["experience"],
      content: (
        <Group note="ໃສ່ວຽກຫຼ້າສຸດໄວ້ເທິງສຸດ. ວຽກທີ່ສິ້ນສຸດ “ປັດຈຸບັນ” ຈະສະແດງຢູ່ລຸ່ມຊື່ຂອງທ່ານນຳ.">
          <ItemList<Job<Localized>>
            path="experience"
            noun="ວຽກ"
            title={(item) => join(item.role.lo, item.company.lo)}
            subtitle={(item) => periodText(item.period)}
            create={() => ({ role: newText(), company: newText(), period: newPeriod(), description: newText() })}
          >
            {(item) => (
              <>
                <PairField path={`${item}.role`} label="ຕຳແໜ່ງ" />
                <PairField path={`${item}.company`} label="ບໍລິສັດ" />
                <PeriodField path={`${item}.period`} allowPresent />
                <PairField path={`${item}.description`} label="ວຽກທີ່ເຮັດ" multiline />
              </>
            )}
          </ItemList>
        </Group>
      ),
    },
    {
      id: "projects",
      label: site.nav.sections.projects,
      icon: "layers",
      owns: ["projects"],
      content: (
        <Group note="ຜົນງານສະແດງຮູບແຕ້ມ 3D ຈົນກວ່າຈະມີຮູບໜ້າຈໍໃນໄຟລ໌.">
          <ItemList<Project<Localized>>
            path="projects"
            noun="ຜົນງານ"
            max={maxProjects}
            title={(item) => item.title.lo}
            subtitle={(item) => join(item.client, item.role.lo)}
            create={() => ({
              title: newText(), client: "", role: newText(), description: newText(), technologies: [], drawing: "page",
            })}
          >
            {(item) => (
              <>
                <PairField path={`${item}.title`} label="ຊື່ຜົນງານ" />
                <TextField path={`${item}.client`} label="ລູກຄ້າ" hint="ເປັນຊື່ໃນຖັນທີ່ປິດຢູ່ນຳ." className="sm:col-span-2" />
                <PairField path={`${item}.role`} label="ໜ້າທີ່ຂອງທ່ານ" />
                <PairField path={`${item}.description`} label="ຄຳອະທິບາຍ" multiline />
                <CommaField path={`${item}.technologies`} label="ເທັກໂນໂລຊີ" hint="ຂັ້ນແຕ່ລະຊື່ດ້ວຍເຄື່ອງໝາຍ ( , )." />
                <SelectField path={`${item}.drawing`} label="ຮູບແຕ້ມ 3D" options={drawingOptions} />
                <TextField path={`${item}.url`} label="ລິ້ງຕົວຢ່າງຈິງ (ບໍ່ບັງຄັບ)" type="url" placeholder="https://" optional />
                <TextField path={`${item}.github`} label="ໂຄ້ດໃນ GitHub (ບໍ່ບັງຄັບ)" type="url" placeholder="https://" optional />
              </>
            )}
          </ItemList>
        </Group>
      ),
    },
    {
      id: "education",
      label: site.nav.sections.education,
      icon: "school",
      owns: ["education"],
      content: (
        <Group>
          <ItemList<Education<Localized>>
            path="education"
            noun="ບ່ອນຮຽນ"
            title={(item) => item.institution.lo}
            subtitle={(item) => periodText(item.period)}
            create={() => ({
              institution: newText(), faculty: newText(), department: newText(), degree: newText(), period: newPeriod(),
            })}
          >
            {(item) => (
              <>
                <PairField path={`${item}.institution`} label="ໂຮງຮຽນ ຫຼື ມະຫາວິທະຍາໄລ" />
                <PairField path={`${item}.degree`} label="ລະດັບການສຶກສາ" />
                <PairField path={`${item}.faculty`} label="ຄະນະ" />
                <PairField path={`${item}.department`} label="ພາກວິຊາ" />
                <PeriodField path={`${item}.period`} allowPresent />
              </>
            )}
          </ItemList>
        </Group>
      ),
    },
    {
      id: "achievements",
      label: site.nav.sections.achievements,
      icon: "award",
      owns: ["training", "volunteering"],
      content: (
        <>
          <Group title={site.achievements.training}>
            <ActivityList path="training" />
          </Group>
          <Group title={site.achievements.volunteering}>
            <ActivityList path="volunteering" empty="ຍັງບໍ່ມີລາຍການ. ເວັບໄຊຈະເຊື່ອງກ່ອງນີ້." />
          </Group>
        </>
      ),
    },
    {
      id: "contact",
      label: site.nav.sections.contact,
      icon: "mail",
      owns: ["contact", "person.website"],
      content: (
        <>
          <Group>
            <Grid>
              <TextField path="contact.email" label="ອີເມວ" type="email" hint="ຂໍ້ຄວາມຈາກແບບຟອມຕິດຕໍ່ຈະສົ່ງມາບ່ອນນີ້." />
              <TextField path="person.website" label="ເວັບໄຊ" type="url" />
              <PairField path="contact.address" label="ທີ່ຢູ່" hint="ເວັບໄຊຈະຕໍ່ທ້າຍດ້ວຍ “ສປປ ລາວ” ຫຼື “Laos” ໃຫ້ເອງ." />
            </Grid>
          </Group>
          <Group title="ເບີໂທ">
            <TextList path="contact.phones" noun="ເບີໂທ" type="tel" />
          </Group>
          <Group title="ສື່ສັງຄົມ">
            <ItemList<SocialLink>
              path="contact.social"
              noun="ບັນຊີ"
              empty="ຍັງບໍ່ມີບັນຊີ."
              title={(item) => item.label}
              subtitle={(item) => item.href ?? item.value}
              create={() => ({ label: "", value: "" })}
            >
              {(item) => (
                <>
                  <TextField path={`${item}.label`} label="ຊື່ສື່ສັງຄົມ" placeholder="Facebook" />
                  <TextField path={`${item}.value`} label="ຊື່ຂອງທ່ານໃນນັ້ນ" />
                  <TextField
                    path={`${item}.href`}
                    label="ລິ້ງໜ້າຂອງທ່ານ (ບໍ່ບັງຄັບ)"
                    type="url"
                    placeholder="https://"
                    optional
                    hint="ຖ້າບໍ່ມີລິ້ງ, ເວັບໄຊຈະສະແດງຊື່ເປັນຂໍ້ຄວາມທຳມະດາ."
                    className="sm:col-span-2"
                  />
                </>
              )}
            </ItemList>
          </Group>
        </>
      ),
    },
    {
      id: "cv",
      label: "ສະເພາະ CV",
      icon: "download",
      owns: ["person", "cvProfile", "references"],
      content: (
        <>
          <Group note="ຂໍ້ມູນນີ້ຢູ່ໃນ PDF ແຕ່ບໍ່ຢູ່ໃນໜ້າເວັບ. ທຸກຄົນທີ່ຮູ້ທີ່ຢູ່ເວັບໄຊສາມາດດາວໂຫຼດ PDF ໄດ້.">
            <Grid>
              <PairField path="cvProfile" label="ຫຍໍ້ໜ້າເປີດ" multiline rows={4} />
              <PairField path="person.honorific" label="ຄຳນຳໜ້າຊື່" placeholder={{ lo: "ທ້າວ, ນາງ", en: "Mr., Ms., Dr." }} />
              <PairField path="person.dateOfBirth" label="ວັນເດືອນປີເກີດ" />
              <PairField path="person.placeOfBirth" label="ບ່ອນເກີດ" />
              <PairField path="person.nationality" label="ສັນຊາດ" />
            </Grid>
          </Group>
          <Group title="ບຸກຄົນອ້າງອີງ" note="ຂໍອະນຸຍາດແຕ່ລະຄົນກ່ອນ. ເບີໂທ ແລະ ອີເມວຂອງເຂົາເຈົ້າຈະເປັນສາທາລະນະ.">
            <ItemList<Reference<Localized>>
              path="references"
              noun="ບຸກຄົນອ້າງອີງ"
              empty="ບໍ່ມີບຸກຄົນອ້າງອີງ. PDF ຈະບໍ່ມີສ່ວນນີ້."
              title={(item) => item.name.lo}
              subtitle={(item) => join(item.position.lo, item.company.lo)}
              create={() => ({
                name: newText(), position: newText(), company: newText(), address: newText(), city: newText(), phone: "", email: "",
              })}
            >
              {(item) => (
                <>
                  <PairField path={`${item}.name`} label="ຊື່ ແລະ ນາມສະກຸນ" />
                  <PairField path={`${item}.position`} label="ຕຳແໜ່ງ" />
                  <PairField path={`${item}.company`} label="ບໍລິສັດ" />
                  <PairField path={`${item}.city`} label="ເມືອງ" />
                  <PairField path={`${item}.address`} label="ທີ່ຢູ່" />
                  <TextField path={`${item}.phone`} label="ເບີໂທ" type="tel" />
                  <TextField path={`${item}.email`} label="ອີເມວ" type="email" />
                </>
              )}
            </ItemList>
          </Group>
        </>
      ),
    },
  ];
}

/** The panel that shows a path. The longest match wins, because "person" is split. */
export function panelOf(panels: readonly Panel[], path: string): string {
  let best = { id: panels[0]?.id ?? "", length: 0 };
  for (const { id, owns } of panels) {
    for (const part of owns) {
      const matches = path === part || path.startsWith(`${part}.`);
      if (matches && part.length > best.length) best = { id, length: part.length };
    }
  }
  return best.id;
}
