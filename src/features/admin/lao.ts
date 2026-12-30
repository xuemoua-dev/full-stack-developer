import type { PasswordRuleId } from "@/lib/admin/password-rules";
import { phoneCountry } from "@/lib/admin/identity";
import { securityPolicy } from "@/lib/admin/policy";

/** Text of the login and security screens, from the TechSole Auth Standard. */
export const lao = {
  login: {
    title: "ເຂົ້າສູ່ລະບົບ",
    phone: "ເບີໂທ",
    email: "ອີເມວ",
    password: "ລະຫັດຜ່ານ",
    remember: "ຈື່ການເຂົ້າສູ່ລະບົບ",
    submit: "ເຂົ້າສູ່ລະບົບ",
    submitting: "ກຳລັງເຂົ້າສູ່ລະບົບ",
    welcome: "ເຂົ້າລະບົບສຳເລັດແລ້ວ",
    forgot: "ລືມລະຫັດຜ່ານ ?",
    forgotHelp: "ຕັ້ງລະຫັດຜ່ານໃໝ່ໃນເຄື່ອງທີ່ເກັບເວັບໄຊນີ້ · ເປີດ terminal ໃນໂຟນເດີໂປຣເຈັກ ແລ້ວໃຊ້ຄຳສັ່ງ:",
    shortPhone: `ເບີບໍ່ຄົບ · ເບີລາວມີ ${phoneCountry.digits} ຕົວເລກ ເຊັ່ນ ${phoneCountry.example}`,
    noEmail: "ໃສ່ອີເມວໃຫ້ຖືກຕ້ອງ",
    noPassword: "ໃສ່ລະຫັດຜ່ານ",
    wrongPhone: "ເບີໂທ ຫຼື ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ",
    wrongEmail: "ອີເມວ ຫຼື ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ",
    idle: `ອອກຈາກລະບົບແລ້ວ · ບໍ່ໃຊ້ງານ ${securityPolicy.idleMinutes} ນາທີ`,
  },
  attemptsLeft: (count: number) => `ເຫຼືອ ${count} ຄັ້ງ`,
  locked: (time: string) => `ບັນຊີຖືກລັອກຊົ່ວຄາວ ເນື່ອງຈາກໃສ່ລະຫັດຜິດຫຼາຍຄັ້ງ · ລອງໃໝ່ໄດ້ ${time}`,
  retryIn: (time: string) => `ລອງໃໝ່ໃນ ${time}`,
  offline: "ເຊື່ອມຕໍ່ບໍ່ໄດ້ · ລອງໃໝ່ອີກຄັ້ງ",
  showPassword: "ສະແດງລະຫັດຜ່ານ",
  hidePassword: "ເຊື່ອງລະຫັດຜ່ານ",
  logout: "ອອກຈາກລະບົບ",
  cancel: "ຍົກເລີກ",
  idle: {
    title: "ກຳລັງຈະອອກຈາກລະບົບ",
    body: "ທ່ານບໍ່ໄດ້ໃຊ້ງານໄລຍະໜຶ່ງ · ລະບົບຈະອອກໃຫ້ເອງໃນ",
    stay: "ໃຊ້ງານຕໍ່",
  },
  change: {
    title: "ປ່ຽນລະຫັດຜ່ານ",
    current: "ລະຫັດຜ່ານປັດຈຸບັນ",
    next: "ລະຫັດຜ່ານໃໝ່",
    confirm: "ຢືນຢັນລະຫັດຜ່ານໃໝ່",
    wrongCurrent: "ລະຫັດຜ່ານປັດຈຸບັນບໍ່ຖືກຕ້ອງ",
    generate: "ສ້າງລະຫັດໃຫ້",
    generated: "ສ້າງໃຫ້ແລ້ວ",
    copy: "ສຳເນົາ",
    copied: "ສຳເນົາລະຫັດຜ່ານແລ້ວ",
    again: "ສ້າງໃໝ່",
    match: "ລະຫັດຜ່ານກົງກັນ",
    mismatch: "ລະຫັດຜ່ານບໍ່ກົງກັນ",
    save: "ບັນທຶກລະຫັດຜ່ານໃໝ່",
    saving: "ກຳລັງບັນທຶກ",
    done: "ປ່ຽນລະຫັດຜ່ານສຳເລັດ",
    strength: "ຄວາມແຂງແຮງ",
    levels: ["ອ່ອນ", "ປານກາງ", "ແຂງແຮງ"],
    missing: "ຍັງຂາດ",
    rules: {
      length: "ຢ່າງໜ້ອຍ 8 ຕົວ",
      case: "ມີທັງໂຕນ້ອຍ ແລະ ໂຕໃຫຍ່",
      digit: "ມີຕົວເລກ",
      symbol: "ມີສັນຍາລັກ ເຊັ່ນ @ # !",
      different: "ບໍ່ຊ້ຳກັບລະຫັດເກົ່າ",
    } satisfies Record<PasswordRuleId | "different", string>,
  },
  devices: {
    title: "ອອກຈາກອຸປະກອນອື່ນບໍ?",
    body: "ອຸປະກອນນີ້ຈະຍັງຢູ່ໃນລະບົບ",
    all: "ອອກທຸກອຸປະກອນອື່ນ",
    keep: "ໃຫ້ຢູ່ຕໍ່",
  },
} as const;

const twoDigits = (value: number) => String(value).padStart(2, "0");

/** 14:05, in the reader's time zone. */
export function clockTime(at: number): string {
  const date = new Date(at);
  return `${twoDigits(date.getHours())}:${twoDigits(date.getMinutes())}`;
}

/** 65 seconds becomes "1:05". */
export function countdown(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${twoDigits(seconds % 60)}`;
}
