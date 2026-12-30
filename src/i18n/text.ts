import type { SectionId } from "@/data/navigation";
import type { Lang } from "@/i18n/lang";
import type { ContactError, ContactField } from "@/lib/contact";
import type { Theme } from "@/lib/theme";
import type { Skill } from "@/types/portfolio";

/*
 * Text that belongs to the site itself. Text about the person is in
 * content/portfolio.json. Words in braces, such as {name}, are filled in later.
 */

export type UiText = {
  skipToContent: string;
  nav: {
    main: string;
    footer: string;
    /** Labels of the button that changes the theme. */
    useTheme: Record<Theme, string>;
    sections: Record<SectionId, string>;
    /** Short names for the bottom bar. They have to fit a 320 px screen. */
    bar: Partial<Record<SectionId, string>>;
    more: string;
  };
  cv: {
    download: string;
    view: string;
    title: string;
    note: string;
    pageTitle: string;
    description: string;
    back: string;
    loading: string;
    failed: string;
    retry: string;
    pageLabel: string;
  };
  hero: { viewProjects: string };
  about: { title: [plain: string, accent: string]; career: string; expertise: string; objective: string; languages: string };
  skills: { title: string; groups: Record<Skill["group"], string>; support: string };
  experience: { title: string; work: string; study: string; volunteering: string };
  projects: { title: string; technologies: string; demo: string; demoOf: string; codeOf: string };
  education: { title: string };
  achievements: { title: string; training: string; volunteering: string };
  contact: {
    title: string;
    send: string;
    phone: string;
    address: string;
    country: string;
    website: string;
    copyEmail: string;
    copied: string;
  };
  form: {
    name: string;
    email: string;
    message: string;
    leaveEmpty: string;
    openApp: string;
    submit: string;
    sending: string;
    sent: string;
    opened: string;
    failed: string;
    limited: string;
    subject: string;
    errors: Record<ContactField, Record<ContactError, string>>;
  };
  notFound: { title: string; body: string; home: string };
  pdf: {
    title: string;
    personal: string;
    fullName: string;
    dateOfBirth: string;
    placeOfBirth: string;
    nationality: string;
    contact: string;
    phone: string;
    email: string;
    address: string;
    social: string;
    website: string;
    education: string;
    experience: string;
    skills: string;
    software: string;
    languages: string;
    training: string;
    volunteering: string;
    references: string;
    reference: { name: string; position: string; company: string; address: string; city: string; phone: string; email: string };
  };
};

const lo: UiText = {
  skipToContent: "ຂ້າມໄປຫາເນື້ອຫາ",
  nav: {
    main: "ເມນູຫຼັກ",
    footer: "ເມນູທ້າຍໜ້າ",
    useTheme: { dark: "ໃຊ້ໂໝດມືດ", light: "ໃຊ້ໂໝດສະຫວ່າງ" },
    sections: {
      about: "ກ່ຽວກັບ",
      skills: "ທັກສະ",
      experience: "ປະສົບການ",
      projects: "ຜົນງານ",
      education: "ການສຶກສາ",
      achievements: "ຜົນສຳເລັດ",
      contact: "ຕິດຕໍ່",
    },
    bar: { about: "ກ່ຽວກັບ", skills: "ທັກສະ", experience: "ວຽກ", projects: "ຜົນງານ" },
    more: "ເພີ່ມເຕີມ",
  },
  cv: {
    download: "ດາວໂຫຼດ CV (PDF)",
    view: "ເບິ່ງ CV",
    title: "ຊີວະປະຫວັດ",
    note: "ປະຫວັດການເຮັດວຽກທັງໝົດໃນຂະໜາດ A4 ພ້ອມພິມ.",
    pageTitle: "CV",
    description: "ອ່ານ ຫຼື ດາວໂຫຼດຊີວະປະຫວັດຂອງ {name} ເປັນ PDF ຂະໜາດ A4.",
    back: "ໜ້າຫຼັກ",
    loading: "ກຳລັງໂຫຼດ CV",
    failed: "ສະແດງ CV ບໍ່ໄດ້. ທ່ານສາມາດລອງໃໝ່ ຫຼື ດາວໂຫຼດ PDF.",
    retry: "ລອງໃໝ່",
    pageLabel: "CV ໜ້າ {page} ຈາກ {total}",
  },
  hero: { viewProjects: "ເບິ່ງຜົນງານ" },
  about: {
    title: ["ກ່ຽວກັບ", "ຂ້ອຍ"],
    career: "ເສັ້ນທາງອາຊີບ",
    expertise: "ຄວາມຊຳນານ",
    objective: "ເປົ້າໝາຍ",
    languages: "ພາສາທີ່ຂ້ອຍໃຊ້",
  },
  skills: {
    title: "ທັກສະດ້ານເຕັກນິກ",
    groups: {
      "Web frameworks": "ເຟຣມເວີກເວັບ",
      Languages: "ພາສາໂປຣແກຣມ",
      Mobile: "ແອັບມືຖື",
      "Office tools": "ໂປຣແກຣມສຳນັກງານ",
    },
    support: "ສະໜັບສະໜູນດ້ານໄອທີ",
  },
  experience: {
    title: "ປະສົບການເຮັດວຽກ",
    work: "ເຮັດວຽກ",
    study: "ຮຽນ ແລະ ຝຶກອົບຮົມ",
    volunteering: "ອາສາສະໝັກ",
  },
  projects: {
    title: "ຜົນງານເດັ່ນ",
    technologies: "ເທັກໂນໂລຊີ",
    demo: "ເບິ່ງຕົວຢ່າງຈິງ",
    demoOf: "ຂອງ {title}, ເປີດໃນແທັບໃໝ່",
    codeOf: "ໂຄ້ດຂອງ {title}, ເປີດໃນແທັບໃໝ່",
  },
  education: { title: "ການສຶກສາ" },
  achievements: {
    title: "ການຝຶກອົບຮົມ ແລະ ຜົນສຳເລັດ",
    training: "ການຝຶກອົບຮົມ ແລະ ເວີກຊັອບ",
    volunteering: "ວຽກອາສາສະໝັກ",
  },
  contact: {
    title: "ຕິດຕໍ່",
    send: "ສົ່ງຂໍ້ຄວາມຫາຂ້ອຍ",
    phone: "ເບີໂທ",
    address: "ທີ່ຢູ່",
    country: "ສປປ ລາວ",
    website: "ເວັບໄຊ",
    copyEmail: "ສຳເນົາອີເມວ",
    copied: "ສຳເນົາແລ້ວ",
  },
  form: {
    name: "ຊື່",
    email: "ອີເມວ",
    message: "ຂໍ້ຄວາມ",
    leaveEmpty: "ປ່ອຍຊ່ອງນີ້ໃຫ້ຫວ່າງ",
    openApp: "ເປີດໃນແອັບອີເມວ",
    submit: "ສົ່ງຂໍ້ຄວາມ",
    sending: "ກຳລັງສົ່ງ",
    sent: "ສົ່ງຂໍ້ຄວາມແລ້ວ. ຂອບໃຈ, ຂ້ອຍຈະຕອບທາງອີເມວ.",
    opened: "ແອັບອີເມວຂອງທ່ານຄວນສະແດງຂໍ້ຄວາມແລ້ວ. ຖ້າບໍ່ເປີດ, ຂຽນຫາ {email}.",
    failed: "ສົ່ງຂໍ້ຄວາມບໍ່ໄດ້. ລອງໃໝ່ ຫຼື ຂຽນຫາ {email}.",
    limited: "ສົ່ງຫຼາຍເກີນໄປແລ້ວ. ລອງໃໝ່ໃນອີກ 1 ຊົ່ວໂມງ ຫຼື ຂຽນຫາ {email}.",
    subject: "ຂໍ້ຄວາມຈາກເວັບໄຊແຟ້ມຜົນງານ: {name}",
    errors: {
      name: { empty: "ໃສ່ຊື່ຂອງທ່ານ.", invalid: "ໃສ່ຊື່ຂອງທ່ານ.", long: "ໃຊ້ບໍ່ເກີນ {max} ຕົວອັກສອນ." },
      email: {
        empty: "ໃສ່ອີເມວຂອງທ່ານ.",
        invalid: "ໃສ່ອີເມວໃຫ້ຖືກຕ້ອງ ເຊັ່ນ name@example.com.",
        long: "ໃຊ້ບໍ່ເກີນ {max} ຕົວອັກສອນ.",
      },
      message: { empty: "ຂຽນຂໍ້ຄວາມ.", invalid: "ຂຽນຂໍ້ຄວາມ.", long: "ໃຊ້ບໍ່ເກີນ {max} ຕົວອັກສອນ." },
    },
  },
  notFound: {
    title: "ບໍ່ພົບໜ້ານີ້",
    body: "ທີ່ຢູ່ນີ້ບໍ່ກົງກັບໜ້າໃດໃນເວັບໄຊ.",
    home: "ໄປໜ້າຫຼັກ",
  },
  pdf: {
    title: "ຊີວະປະຫວັດ",
    personal: "ຂໍ້ມູນສ່ວນຕົວ",
    fullName: "ຊື່ ແລະ ນາມສະກຸນ",
    dateOfBirth: "ວັນເດືອນປີເກີດ",
    placeOfBirth: "ບ່ອນເກີດ",
    nationality: "ສັນຊາດ",
    contact: "ຕິດຕໍ່",
    phone: "ເບີໂທ",
    email: "ອີເມວ",
    address: "ທີ່ຢູ່",
    social: "ສື່ສັງຄົມ",
    website: "ເວັບໄຊ",
    education: "ການສຶກສາ",
    experience: "ປະສົບການເຮັດວຽກ",
    skills: "ທັກສະ",
    software: "ຊອບແວ",
    languages: "ພາສາ",
    training: "ການຝຶກອົບຮົມ ແລະ ເວີກຊັອບ",
    volunteering: "ອາສາສະໝັກ ແລະ ກິດຈະກຳ",
    references: "ບຸກຄົນອ້າງອີງ",
    reference: {
      name: "ຊື່ ແລະ ນາມສະກຸນ",
      position: "ຕຳແໜ່ງ",
      company: "ບໍລິສັດ",
      address: "ທີ່ຢູ່",
      city: "ເມືອງ",
      phone: "ເບີໂທ",
      email: "ອີເມວ",
    },
  },
};

const en: UiText = {
  skipToContent: "Skip to content",
  nav: {
    main: "Main",
    footer: "Footer",
    useTheme: { dark: "Use dark mode", light: "Use light mode" },
    sections: {
      about: "About",
      skills: "Skills",
      experience: "Experience",
      projects: "Projects",
      education: "Education",
      achievements: "Achievements",
      contact: "Contact",
    },
    bar: { about: "About", skills: "Skills", experience: "Work", projects: "Projects" },
    more: "More",
  },
  cv: {
    download: "Download CV (PDF)",
    view: "View CV",
    title: "Curriculum vitae",
    note: "My full work history on A4, ready to print.",
    pageTitle: "CV",
    description: "Read or download the curriculum vitae of {name} as an A4 PDF.",
    back: "Portfolio",
    loading: "Loading the CV",
    failed: "The preview could not load. You can try again or download the PDF.",
    retry: "Try again",
    pageLabel: "CV page {page} of {total}",
  },
  hero: { viewProjects: "View projects" },
  about: {
    title: ["About ", "me"],
    career: "Career",
    expertise: "Expertise",
    objective: "Objective",
    languages: "Languages I speak",
  },
  skills: {
    title: "Technical skills",
    groups: {
      "Web frameworks": "Web frameworks",
      Languages: "Programming languages",
      Mobile: "Mobile",
      "Office tools": "Office tools",
    },
    support: "IT support",
  },
  experience: {
    title: "Work experience",
    work: "Work",
    study: "Study and training",
    volunteering: "Volunteering",
  },
  projects: {
    title: "Featured projects",
    technologies: "Technologies",
    demo: "Live demo",
    demoOf: "of {title}, opens in a new tab",
    codeOf: "code of {title}, opens in a new tab",
  },
  education: { title: "Education" },
  achievements: {
    title: "Training and achievements",
    training: "Training and workshops",
    volunteering: "Volunteering",
  },
  contact: {
    title: "Contact",
    send: "Send me a message",
    phone: "Phone",
    address: "Address",
    country: "Laos",
    website: "Website",
    copyEmail: "Copy email address",
    copied: "Copied",
  },
  form: {
    name: "Name",
    email: "Email",
    message: "Message",
    leaveEmpty: "Leave this empty",
    openApp: "Open in email app",
    submit: "Send message",
    sending: "Sending",
    sent: "Message sent. Thank you, I will reply by email.",
    opened: "Your email app should now show the message. If nothing opened, write to {email}.",
    failed: "The message was not sent. Try again, or write to {email}.",
    limited: "Too many messages for now. Try again in an hour, or write to {email}.",
    subject: "Portfolio message from {name}",
    errors: {
      name: { empty: "Enter your name.", invalid: "Enter your name.", long: "Use {max} characters or fewer." },
      email: {
        empty: "Enter your email address.",
        invalid: "Enter an email address like name@example.com.",
        long: "Use {max} characters or fewer.",
      },
      message: { empty: "Write a message.", invalid: "Write a message.", long: "Use {max} characters or fewer." },
    },
  },
  notFound: {
    title: "Page not found",
    body: "This address does not match any page on the site.",
    home: "Go to the home page",
  },
  pdf: {
    title: "Curriculum Vitae",
    personal: "PERSONAL",
    fullName: "FULL NAME",
    dateOfBirth: "DATE OF BIRTH",
    placeOfBirth: "PLACE OF BIRTH",
    nationality: "NATIONALITY",
    contact: "CONTACT",
    phone: "PHONE",
    email: "EMAIL",
    address: "ADDRESS",
    social: "SOCIAL",
    website: "WEBSITE",
    education: "EDUCATION",
    experience: "WORK EXPERIENCE",
    skills: "SKILLS",
    software: "SOFTWARE",
    languages: "LANGUAGE",
    training: "TRAINING AND WORKSHOP",
    volunteering: "VOLUNTEERING AND ACTIVITY",
    references: "REFERENCES",
    reference: {
      name: "Full name",
      position: "Position",
      company: "Company name",
      address: "Address",
      city: "City",
      phone: "Phone",
      email: "Email",
    },
  },
};

const texts: Record<Lang, UiText> = { lo, en };

export const getText = (lang: Lang): UiText => texts[lang];

/** Puts values into a text: fill("Page {page}", { page: 2 }) gives "Page 2". */
export function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));
}
