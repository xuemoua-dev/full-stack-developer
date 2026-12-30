import { z } from "zod";
import type { Lang } from "@/i18n/lang";
import type { Period, PortfolioContent } from "@/types/portfolio";
import { toMonthIndex } from "@/utils/period";

/*
 * Checks the content file each time it is read and each time the admin page
 * saves it. The messages appear next to the fields in the editor.
 */

const FILL_IN = "ໃສ່ຂໍ້ມູນໃນຊ່ອງນີ້.";
const FILL_IN_LANG: Record<Lang, string> = { lo: "ໃສ່ຂໍ້ຄວາມພາສາລາວ.", en: "ໃສ່ຂໍ້ຄວາມພາສາອັງກິດ." };
const YEAR = "ໃສ່ປີລະຫວ່າງ 1950 ຫາ 2100.";
const DAY = "ໃສ່ວັນທີ 1 ຫາ 31.";
const ADDRESS = "ໃສ່ທີ່ຢູ່ເວັບໃຫ້ຄົບ ເຊັ່ນ https://example.com.";
const ONE_ENTRY = "ຕ້ອງມີຢ່າງໜ້ອຍ 1 ລາຍການ.";

const text = (max: number, empty = FILL_IN) =>
  z.string(empty).trim().min(1, empty).max(max, `ໃຊ້ບໍ່ເກີນ ${max} ຕົວອັກສອນ.`);

/** A text that the site shows in both languages. */
const both = (max: number) =>
  z.strictObject({ lo: text(max, FILL_IN_LANG.lo), en: text(max, FILL_IN_LANG.en) });

/** Only web addresses, so a saved link can never run a script. */
const webAddress = text(300).regex(
  /^https?:\/\/[^\s/?#]+\.[^\s]+$/i,
  ADDRESS,
).refine((value) => URL.canParse(value), ADDRESS);

/** An empty box in the editor means that there is no link. */
const optionalWebAddress = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  webAddress.optional(),
);

const email = text(200).regex(
  /^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[^\s@<>(),;:"]{2,}$/,
  "ໃສ່ອີເມວໃຫ້ຖືກຕ້ອງ ເຊັ່ນ name@example.com.",
);

/** One file directly in public/images. The PDF reads it from disk. */
const imagePath = z.string().regex(/^\/images\/[\w-]+\.(?:webp|jpe?g|png|avif)$/i, "ໃຊ້ໄຟລ໌ໃນ public/images.");

const level = z.number("ເລືອກລະດັບ.").min(0).max(1);
const pixels = z.number().int().positive();
const year = z.number(YEAR).int(YEAR).min(1950, YEAR).max(2100, YEAR);
const month = z.number("ເລືອກເດືອນ.").int().min(1).max(12);
const day = z.number("ໃສ່ທັງສອງວັນ ຫຼື ປ່ອຍໃຫ້ຫວ່າງທັງສອງ.").int(DAY).min(1, DAY).max(31, DAY);

const period: z.ZodType<Period> = z
  .strictObject({
    start: z.strictObject({ year, month }),
    end: z.union([z.literal("present"), z.strictObject({ year, month: month.optional() })], {
      error: (issue) => {
        // Pass on the message for the date, not "invalid union".
        const inner = "errors" in issue ? (issue.errors as z.core.$ZodIssue[][]).at(-1)?.[0] : undefined;
        return inner?.message ?? YEAR;
      },
    }),
    days: z.tuple([day, day]).optional(),
  })
  .superRefine(({ start, end, days }, context) => {
    const fail = (path: string, message: string) => context.addIssue({ code: "custom", path: [path], message });
    if (end !== "present") {
      // Without a month, the job ended at some point in that year.
      const last = toMonthIndex({ year: end.year, month: end.month ?? 12 });
      if (last < toMonthIndex(start)) fail("end", "ວັນສິ້ນສຸດຢູ່ກ່ອນວັນເລີ່ມຕົ້ນ.");
    }
    if (!days) return;
    if (end === "present" || end.year !== start.year || end.month !== start.month) {
      fail("days", "ຖ້າໃສ່ວັນທີ, ເດືອນເລີ່ມຕົ້ນ ແລະ ສິ້ນສຸດຕ້ອງເປັນເດືອນດຽວກັນ.");
    } else if (days[1] < days[0]) {
      fail("days", "ວັນສຸດທ້າຍຢູ່ກ່ອນວັນທຳອິດ.");
    }
  });

const activity = z.strictObject({ title: both(160), detail: both(400), period });

export const limits = { projects: 6 } as const;

export const portfolioSchema: z.ZodType<PortfolioContent> = z.strictObject({
  person: z.strictObject({
    honorific: both(20),
    firstName: both(60),
    lastName: both(60),
    title: both(60),
    photo: z.strictObject({
      src: imagePath, cutout: imagePath, alt: both(200), width: pixels, height: pixels,
    }),
    dateOfBirth: both(60),
    placeOfBirth: both(120),
    nationality: both(60),
    website: webAddress,
  }),
  siteDescription: both(300),
  hero: z.strictObject({ greeting: both(60), headline: both(120), introduction: both(400) }),
  about: z.array(both(1200)).min(1, "ຕ້ອງມີຢ່າງໜ້ອຍ 1 ຫຍໍ້ໜ້າ."),
  summary: z.strictObject({ overview: both(600), expertise: both(600), objective: both(600) }),
  cvProfile: both(1200),
  contact: z.strictObject({
    email,
    phones: z.array(text(30).regex(/^\+?[\d ()-]{6,}$/, "ໃສ່ເບີໂທໃຫ້ຖືກຕ້ອງ ເຊັ່ນ +8562012345678.")).min(1, "ຕ້ອງມີຢ່າງໜ້ອຍ 1 ເບີໂທ."),
    address: both(200),
    social: z.array(z.strictObject({ label: text(40), value: text(120), href: optionalWebAddress })),
  }),
  skills: z
    .array(
      z.strictObject({
        name: text(40),
        group: z.enum(["Languages", "Web frameworks", "Mobile", "Office tools"]),
        level,
        cvColumn: z.enum(["skills", "software"]),
      }),
    )
    .min(1, ONE_ENTRY),
  otherExpertise: z.array(both(80)),
  languages: z
    .array(z.strictObject({ name: both(40), proficiency: both(40), level }))
    .min(1, ONE_ENTRY),
  experience: z
    .array(z.strictObject({ role: both(100), company: both(120), period, description: both(800) }))
    .min(1, ONE_ENTRY),
  education: z
    .array(
      z.strictObject({
        institution: both(120), faculty: both(120), department: both(120), degree: both(120), period,
      }),
    )
    .min(1, ONE_ENTRY),
  projects: z
    .array(
      z.strictObject({
        title: both(120),
        client: text(40),
        role: both(100),
        description: both(800),
        technologies: z.array(text(40)).max(12, "ໃສ່ບໍ່ເກີນ 12 ເທັກໂນໂລຊີ."),
        image: z.strictObject({ src: imagePath, alt: both(200), width: pixels, height: pixels }).optional(),
        drawing: z.enum(["stack", "device", "page", "network"]),
        url: optionalWebAddress,
        github: optionalWebAddress,
      }),
    )
    .min(1, ONE_ENTRY)
    .max(limits.projects, `ໜ້າເວັບໃສ່ໄດ້ ${limits.projects} ຜົນງານ.`),
  training: z.array(activity).min(1, ONE_ENTRY),
  volunteering: z.array(activity),
  references: z.array(
    z.strictObject({
      name: both(100), position: both(100), company: both(120), address: both(200), city: both(80),
      phone: text(40), email,
    }),
  ),
});

/** One message per field, keyed by its path, such as "experience.0.role.lo". */
export type FieldErrors = Record<string, string>;

export function toFieldErrors(error: z.ZodError): FieldErrors {
  const errors: FieldErrors = {};
  for (const { path, message } of error.issues) errors[path.join(".")] ??= message;
  return errors;
}
