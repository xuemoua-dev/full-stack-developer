import type { IconName } from "@/components/ui/icon";

/** Sections in page order. Their names are in src/i18n/text.ts. */
export const sections = [
  { id: "about", icon: "person" },
  { id: "skills", icon: "code" },
  { id: "experience", icon: "briefcase" },
  { id: "projects", icon: "layers" },
  { id: "education", icon: "school" },
  { id: "achievements", icon: "award" },
  { id: "contact", icon: "mail" },
] as const satisfies readonly { id: string; icon: IconName }[];

export type SectionId = (typeof sections)[number]["id"];
