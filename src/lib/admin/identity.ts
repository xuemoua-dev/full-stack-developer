/**
 * Countries that the phone tab accepts. With one entry the form shows its flag
 * and code. A second entry also needs a picker in the form.
 */
export const phoneCountry = { code: "LA", dialCode: "856", digits: 10, example: "20 1234 5678" } as const;

/**
 * The digits after the country code. 020 1234 5678 and +856 20 1234 5678 both
 * give 2012345678. Digits from a Lao keyboard count too.
 */
export function localDigits(input: string): string {
  return input
    .replace(/[\u0ED0-\u0ED9]/g, (digit) => String(digit.charCodeAt(0) - 0x0ed0))
    .replace(/\D/g, "")
    .replace(new RegExp(`^(?:00)?${phoneCountry.dialCode}`), "")
    .replace(/^0/, "");
}

/** Returns the number as +8562012345678, or null when it has too few or too many digits. */
export function toE164(input: string): string | null {
  const local = localDigits(input);
  return local.length === phoneCountry.digits ? `+${phoneCountry.dialCode}${local}` : null;
}

export function normalizeEmail(input: string): string {
  return input.trim().toLowerCase();
}
