import path from "node:path";
import {
  Document, Font, Image, Page, StyleSheet, Text, View,
} from "@react-pdf/renderer";
import type { ReactNode } from "react";
import type { Lang } from "@/i18n/lang";
import { getText } from "@/i18n/text";
import { getPortfolio } from "@/lib/content/store";
import { lineParts } from "@/lib/line-break";
import { getSite } from "@/lib/site";
import type { Skill } from "@/types/portfolio";
import { formatPeriod } from "@/utils/period";

/*
 * Measurements are in points and come from the shapes in the Word template:
 * A4 page, 195 pt sidebar, Poppins, and the colours below.
 */
const publicFile = (...parts: string[]) => path.join(process.cwd(), "public", ...parts);

Font.register({
  family: "Poppins",
  fonts: [
    { src: publicFile("fonts", "Poppins-Regular.ttf") },
    { src: publicFile("fonts", "Poppins-Bold.ttf"), fontWeight: 700 },
  ],
});
// Built by scripts/lao-pdf-font, because react-pdf misplaces the marks of a normal Lao font.
Font.register({
  family: "Noto Sans Lao CV",
  fonts: [
    { src: publicFile("fonts", "NotoSansLao-CV-Regular.ttf") },
    { src: publicFile("fonts", "NotoSansLao-CV-Bold.ttf"), fontWeight: 700 },
  ],
});
Font.registerHyphenationCallback((word) =>
  /\p{Script=Lao}/u.test(word) ? lineParts(word).map((string) => ({ string, hyphen: null })) : [word],
);

const color = {
  page: "#E7E6E6",
  navy: "#222A35",
  rule: "#1F3864",
  sidebarText: "#F2F2F2",
  profile: "#595959",
  dot: "#4F81BD",
  bar: "#0070C0",
  barTrack: "#C7C7C7",
  text: "#000000",
};

const SIDEBAR = 195;

/** Ends a text with a full stop when it has none. */
const sentence = (text: string) => (/[.!?]$/.test(text) ? text : `${text}.`);

const s = StyleSheet.create({
  page: {
    fontFamily: "Poppins",
    fontSize: 11.5,
    lineHeight: 1.4,
    color: color.text,
    backgroundColor: color.page,
    paddingTop: 28,
    paddingBottom: 28,
  },
  // One font for both scripts. A change of font inside a sentence lets a line start with its full stop.
  laoPage: { fontFamily: ["Noto Sans Lao CV", "Poppins"], lineHeight: 1.5 },
  firstPage: { paddingLeft: SIDEBAR, paddingTop: 16, paddingBottom: 16 },
  innerPage: { paddingHorizontal: 22 },
  sidebar: {
    position: "absolute", top: 0, bottom: 0, left: 0,
    width: SIDEBAR, backgroundColor: color.navy,
  },
  sidebarContent: {
    position: "absolute", top: 18, left: 0, width: SIDEBAR,
    paddingLeft: 15, paddingRight: 8, color: color.sidebarText,
  },
  photo: { width: 118.6, height: 159.1, marginLeft: 20.6, marginBottom: 18 },
  sidebarHeading: { flexDirection: "row", alignItems: "center", marginTop: 10, marginBottom: 10 },
  sidebarHeadingText: { fontSize: 14, fontWeight: 700 },
  sidebarRule: { flexGrow: 1, height: 1.2, marginLeft: 14, marginRight: 8, backgroundColor: color.sidebarText },
  field: { marginBottom: 12 },
  fieldLabel: { fontSize: 12 },
  fieldValue: { fontSize: 11 },
  main: { paddingLeft: 7, paddingRight: 20 },
  title: { fontSize: 28, fontWeight: 700, lineHeight: 1.3, textAlign: "center" },
  titleRule: { height: 1.5, marginTop: 6, marginBottom: 8, backgroundColor: color.rule },
  profile: { fontSize: 13.5, fontWeight: 700, color: color.profile, marginBottom: 14 },
  heading: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  headingText: { fontSize: 16, fontWeight: 700, color: color.navy, lineHeight: 1.3 },
  headingRule: { flexGrow: 1, height: 1.5, marginLeft: 14, backgroundColor: color.rule },
  entry: { flexDirection: "row" },
  entryDate: { color: color.navy, paddingRight: 10 },
  entryBody: { flex: 1, borderLeftWidth: 1, borderLeftColor: color.navy, paddingLeft: 14, paddingBottom: 20 },
  dot: {
    position: "absolute", left: -6, top: 3, width: 11, height: 11, borderRadius: 5.5,
    backgroundColor: color.dot, borderWidth: 1.5, borderColor: "#FFFFFF",
  },
  columns: { flexDirection: "row" },
  skillRow: { flexDirection: "row", alignItems: "center", height: 53 },
  barTrack: { height: 8.5, backgroundColor: color.barTrack },
  bar: { height: 8.5, backgroundColor: color.bar },
  label: { fontSize: 12, color: color.navy },
  reference: { marginBottom: 18, fontSize: 12 },
  bold: { fontWeight: 700 },
});

function Heading({ children }: { children: string }) {
  return (
    <View style={s.heading} minPresenceAhead={70}>
      <Text style={s.headingText}>{children}</Text>
      <View style={s.headingRule} />
    </View>
  );
}

function SidebarHeading({ children }: { children: string }) {
  return (
    <View style={s.sidebarHeading}>
      <Text style={s.sidebarHeadingText}>{children}</Text>
      <View style={s.sidebarRule} />
    </View>
  );
}

function Field({ label, children }: { label: string; children: string }) {
  return (
    <View style={s.field}>
      <Text style={s.fieldLabel}>{label}:</Text>
      <Text style={s.fieldValue}>{children}</Text>
    </View>
  );
}

function Entry({ date, dateWidth, children }: { date: string; dateWidth: number; children: ReactNode }) {
  return (
    <View style={s.entry} wrap={false}>
      <Text style={[s.entryDate, { width: dateWidth }]}>{date}</Text>
      <View style={s.entryBody}>
        <View style={s.dot} />
        <Text>{children}</Text>
      </View>
    </View>
  );
}

function LevelBar({ level, width }: { level: number; width: number }) {
  return (
    <View style={[s.barTrack, { width }]}>
      <View style={[s.bar, { width: width * level }]} />
    </View>
  );
}

function SkillColumn({ skills, column, labelWidth, barWidth }: {
  skills: readonly Skill[]; column: Skill["cvColumn"]; labelWidth: number; barWidth: number;
}) {
  return skills
    .filter((skill) => skill.cvColumn === column)
    .map((skill, index) => (
      <View key={index} style={s.skillRow} wrap={false}>
        <Text style={[s.label, { width: labelWidth }]}>{skill.name}</Text>
        <LevelBar level={skill.level} width={barWidth} />
      </View>
    ));
}

export function CvDocument({ lang }: { lang: Lang }) {
  const portfolio = getPortfolio(lang);
  const { person, contact } = portfolio;
  const { fullName } = getSite(lang);
  const text = getText(lang).pdf;
  const page = lang === "lo" ? [s.page, s.laoPage] : [s.page];

  return (
    <Document
      title={`${fullName} - ${text.title}`}
      author={fullName}
      subject={text.title}
      language={lang}
    >
      <Page size="A4" style={[...page, s.firstPage]}>
        <View style={s.sidebar} fixed />
        <View style={s.sidebarContent}>
          {/* eslint-disable-next-line jsx-a11y/alt-text -- react-pdf images have no alt prop */}
          <Image src={publicFile(person.photo.src)} style={s.photo} />
          <SidebarHeading>{text.personal}</SidebarHeading>
          <Field label={text.fullName}>
            {`${person.honorific} ${person.firstName} ${person.lastName.toUpperCase()}`}
          </Field>
          <Field label={text.dateOfBirth}>{person.dateOfBirth}</Field>
          <Field label={text.placeOfBirth}>{person.placeOfBirth}</Field>
          <Text style={[s.fieldLabel, s.field]}>{text.nationality}: {person.nationality}</Text>
          <SidebarHeading>{text.contact}</SidebarHeading>
          <Field label={text.phone}>{contact.phones.join(",\n")}</Field>
          <Field label={text.email}>{contact.email}</Field>
          <Field label={text.address}>{contact.address}</Field>
          <SidebarHeading>{text.social}</SidebarHeading>
          <Field label={text.website}>{new URL(person.website).host}</Field>
          {contact.social.map((link, index) => (
            <Field key={index} label={link.label.toUpperCase()}>{link.value}</Field>
          ))}
        </View>

        <View style={s.main}>
          <Text style={s.title}>{text.title}</Text>
          <View style={s.titleRule} />
          <Text style={s.profile}>{portfolio.cvProfile}</Text>

          <Heading>{text.education}</Heading>
          {portfolio.education.map((item, index) => (
            <Entry key={index} date={formatPeriod(item.period, lang)} dateWidth={118}>
              {`${item.institution}, ${item.faculty}, ${item.department}. ${sentence(item.degree)}`}
            </Entry>
          ))}

          <View style={{ height: 12 }} />
          <Heading>{text.experience}</Heading>
          {portfolio.experience.map((job, index) => (
            <Entry key={index} date={formatPeriod(job.period, lang)} dateWidth={118}>
              {`${job.role} | ${job.company}. ${job.description}`}
            </Entry>
          ))}
        </View>
      </Page>

      <Page size="A4" style={[...page, s.innerPage]}>
        <View style={s.columns}>
          <View style={{ width: 190 }}>
            <Heading>{text.skills}</Heading>
            <SkillColumn skills={portfolio.skills} column="skills" labelWidth={83} barWidth={102.6} />
          </View>
          <View style={{ flex: 1, paddingLeft: 40 }}>
            <Heading>{text.software}</Heading>
            <SkillColumn skills={portfolio.skills} column="software" labelWidth={124} barWidth={148} />
          </View>
        </View>

        <View style={{ marginTop: 26 }}>
          <View style={s.columns}>
            <View style={{ width: 190 }}><Heading>{text.skills}</Heading></View>
            <View style={{ flex: 1, paddingLeft: 40 }}><Heading>{text.languages}</Heading></View>
          </View>
          {portfolio.languages.map((language, index) => (
            <View key={index} style={s.skillRow} wrap={false}>
              <Text style={[s.label, { width: 83 }]}>{language.name}</Text>
              <LevelBar level={language.level} width={102.6} />
              <Text style={[s.label, { marginLeft: 44 }]}>{language.proficiency}</Text>
            </View>
          ))}
        </View>
      </Page>

      <Page size="A4" style={[...page, s.innerPage]}>
        <Heading>{text.training}</Heading>
        {portfolio.training.map((item, index) => (
          <Entry key={index} date={formatPeriod(item.period, lang)} dateWidth={138}>
            {`${item.title}. ${sentence(item.detail)}`}
          </Entry>
        ))}

        <View style={{ height: 20 }} />
        <Heading>{text.volunteering}</Heading>
        {portfolio.volunteering.map((item, index) => (
          <Entry key={index} date={formatPeriod(item.period, lang)} dateWidth={138}>
            {`${item.title}. ${sentence(item.detail)}`}
          </Entry>
        ))}

        <View style={{ height: 20 }} />
        {portfolio.references.length > 0 && <Heading>{text.references}</Heading>}
        {portfolio.references.map((reference, index) => (
          <View key={index} style={s.reference} wrap={false}>
            <Text><Text style={s.bold}>{text.reference.name}</Text>: {reference.name}</Text>
            <Text><Text style={s.bold}>{text.reference.position}</Text>: {reference.position}</Text>
            <Text><Text style={s.bold}>{text.reference.company}</Text>: {reference.company}</Text>
            <Text><Text style={s.bold}>{text.reference.address}</Text>: {reference.address}</Text>
            <Text><Text style={s.bold}>{text.reference.city}</Text>: {reference.city}</Text>
            <Text><Text style={s.bold}>{text.reference.phone}</Text>: {reference.phone}</Text>
            <Text><Text style={s.bold}>{text.reference.email}</Text>: {reference.email}</Text>
          </View>
        ))}
      </Page>
    </Document>
  );
}
