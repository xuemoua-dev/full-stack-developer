export const contactLimits = { name: 100, email: 200, message: 4000 } as const;

export type ContactField = keyof typeof contactLimits;
export type ContactMessage = Record<ContactField, string>;
/** What is wrong with a field. The form turns it into a sentence. */
export type ContactError = "empty" | "invalid" | "long";
export type ContactErrors = Partial<Record<ContactField, ContactError>>;

const EMAIL = /^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[^\s@<>(),;:"]{2,}$/;

/** Shared by the form and the endpoint, so both give the same answers. */
export function validateContact(input: unknown):
  | { ok: true; message: ContactMessage }
  | { ok: false; errors: ContactErrors } {
  const source = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const read = (field: ContactField) => {
    const value = source[field];
    return typeof value === "string" ? value.trim() : "";
  };

  const message: ContactMessage = {
    // Names and addresses go into mail headers, so they stay on one line.
    name: read("name").replace(/\p{Cc}+/gu, " "),
    email: read("email"),
    message: read("message"),
  };
  const errors: ContactErrors = {};

  if (!message.name) errors.name = "empty";
  if (!message.email) errors.email = "empty";
  else if (!EMAIL.test(message.email)) errors.email = "invalid";
  if (!message.message) errors.message = "empty";

  for (const field of ["name", "email", "message"] as const) {
    if (message[field].length > contactLimits[field]) errors[field] = "long";
  }

  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, message };
}
