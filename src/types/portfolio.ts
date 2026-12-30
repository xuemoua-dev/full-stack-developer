import type { Localized } from "@/i18n/lang";

/*
 * T is the type of a translated text. It is a plain string on a page, which
 * shows one language, and both languages in the content file.
 */

export type YearMonth = {
  year: number;
  /** 1 to 12. Leave it out when the CV gives only a year. */
  month?: number;
};

export type Period = {
  start: YearMonth & { month: number };
  end: YearMonth | "present";
  /** First and last day, for an event inside one month. */
  days?: readonly [number, number];
};

export type Skill = {
  name: string;
  group: "Languages" | "Web frameworks" | "Mobile" | "Office tools";
  /** Filled share of the bar in the CV template, from 0 to 1. PDF only. */
  level: number;
  /** Which of the two skill columns on the CV holds this entry. */
  cvColumn: "skills" | "software";
};

export type SpokenLanguage<T = string> = {
  name: T;
  proficiency: T;
  level: number;
};

export type Job<T = string> = {
  role: T;
  company: T;
  period: Period;
  description: T;
};

export type Activity<T = string> = {
  title: T;
  detail: T;
  period: Period;
};

export type Education<T = string> = {
  institution: T;
  faculty: T;
  department: T;
  degree: T;
  period: Period;
};

export type Project<T = string> = {
  title: T;
  client: string;
  role: T;
  description: T;
  technologies: readonly string[];
  /** Path under /public, with real pixel dimensions. */
  image?: { src: string; alt: T; width: number; height: number };
  /** Drawing used until there is a screenshot. */
  drawing: "stack" | "device" | "page" | "network";
  url?: string;
  github?: string;
};

export type Reference<T = string> = {
  name: T;
  position: T;
  company: T;
  address: T;
  city: T;
  phone: string;
  email: string;
};

export type SocialLink = {
  label: string;
  value: string;
  /** Leave it out when there is no working address. The value shows as text. */
  href?: string;
};

export type Portfolio<T = string> = {
  person: {
    honorific: T;
    firstName: T;
    lastName: T;
    title: T;
    /** `src` is for the PDF. `cutout` has no background and is for the website; `alt`, `width` and `height` describe it. */
    photo: { src: string; cutout: string; alt: T; width: number; height: number };
    dateOfBirth: T;
    placeOfBirth: T;
    nationality: T;
    website: string;
  };
  /** Shown by search engines and in link previews. */
  siteDescription: T;
  hero: { greeting: T; headline: T; introduction: T };
  about: readonly T[];
  summary: { overview: T; expertise: T; objective: T };
  /** Opening paragraph of the CV. */
  cvProfile: T;
  contact: {
    email: string;
    phones: readonly string[];
    address: T;
    social: readonly SocialLink[];
  };
  skills: readonly Skill[];
  otherExpertise: readonly T[];
  languages: readonly SpokenLanguage<T>[];
  experience: readonly Job<T>[];
  education: readonly Education<T>[];
  projects: readonly Project<T>[];
  training: readonly Activity<T>[];
  volunteering: readonly Activity<T>[];
  /** Printed in the public PDF when filled in. Ask the referees first. */
  references: readonly Reference<T>[];
};

/** What content/portfolio.json holds. */
export type PortfolioContent = Portfolio<Localized>;
