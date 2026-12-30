export const MAX_PASSWORD_LENGTH = 128;

/** Rules for a new password, in the order that the form lists them. */
export const passwordRules = [
  { id: "length", passes: (password: string) => password.length >= 8 && password.length <= MAX_PASSWORD_LENGTH },
  { id: "case", passes: (password: string) => /\p{Ll}/u.test(password) && /\p{Lu}/u.test(password) },
  { id: "digit", passes: (password: string) => /\d/.test(password) },
  { id: "symbol", passes: (password: string) => /[^\p{L}\p{M}\p{N}\s]/u.test(password) },
] as const;

export type PasswordRuleId = (typeof passwordRules)[number]["id"];

export function isStrongPassword(password: string): boolean {
  return passwordRules.every((rule) => rule.passes(password));
}
