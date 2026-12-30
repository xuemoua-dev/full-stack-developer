"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { readAccount, writeAccount } from "@/lib/admin/account";
import { normalizeEmail, toE164 } from "@/lib/admin/identity";
import { hashPassword, verifyPassword } from "@/lib/admin/password";
import { isStrongPassword, MAX_PASSWORD_LENGTH } from "@/lib/admin/password-rules";
import {
  countAttempt, endSession, getSession, renewSessions, startSession, type PasswordCheck,
} from "@/lib/admin/session";
import { portfolioSchema, toFieldErrors, type FieldErrors } from "@/lib/content/schema";
import { readContent, writeContent } from "@/lib/content/store";
import type { PortfolioContent } from "@/types/portfolio";

/*
 * Anyone can call these actions with any input, so each one checks the login
 * and the values itself. Next.js refuses calls from other sites.
 */

export type LoginInput = { method: "phone" | "email"; identifier: string; password: string; remember: boolean };
export type Refusal = Extract<PasswordCheck, { ok: false }>;

const isText = (value: unknown, max: number): value is string => typeof value === "string" && value.length <= max;

export async function login(input: LoginInput): Promise<Refusal> {
  const account = readAccount();
  const { method, identifier, password } = input;
  if (!account || !isText(identifier, 200) || !isText(password, MAX_PASSWORD_LENGTH)) {
    return { ok: false, lockedUntil: null, attemptsLeft: null };
  }

  const result = await countAttempt(async () => {
    const known =
      method === "phone" ? toE164(identifier) === account.phone : normalizeEmail(identifier) === account.email;
    // Always runs the hash, so the time does not tell which part was wrong.
    return (await verifyPassword(password, account.passwordHash)) && known;
  });
  if (!result.ok) return result;

  await startSession(account.passwordChangedAt, input.remember === true);
  redirect("/admin?welcome=1");
}

export async function logout(reason?: "idle") {
  await endSession();
  redirect(reason === "idle" ? "/admin?reason=idle" : "/admin");
}

/** Tells the server that the admin is still working. False when the login has ended. */
export async function keepAlive(): Promise<boolean> {
  return (await getSession()) !== null;
}

export type PasswordInput = { current: string; next: string; keepOthers: boolean };
export type PasswordResult = { ok: true } | { ok: false; reason: "signed_out" | "weak" | "same" } | (Refusal & { reason: "wrong" });

export async function changePassword(input: PasswordInput): Promise<PasswordResult> {
  const session = await getSession();
  const account = readAccount();
  if (!session || !account) return { ok: false, reason: "signed_out" };

  const { current, next } = input;
  if (!isText(current, MAX_PASSWORD_LENGTH) || !isText(next, MAX_PASSWORD_LENGTH) || !isStrongPassword(next)) {
    return { ok: false, reason: "weak" };
  }

  const result = await countAttempt(() => verifyPassword(current, account.passwordHash));
  if (!result.ok) {
    if (result.lockedUntil) await endSession();
    return { ...result, reason: "wrong" };
  }
  if (current === next) return { ok: false, reason: "same" };

  const passwordChangedAt = new Date().toISOString();
  writeAccount({ ...account, passwordHash: await hashPassword(next), passwordChangedAt });
  renewSessions(session, passwordChangedAt, input.keepOthers === true);
  return { ok: true };
}

export type SaveResult =
  | { ok: true; content: PortfolioContent; version: string }
  | { ok: false; reason: "signed_out" | "changed_elsewhere" }
  | { ok: false; reason: "not_writable"; code: string }
  | { ok: false; reason: "invalid"; errors: FieldErrors };

export async function saveContent(input: unknown, version: string): Promise<SaveResult> {
  if (!(await getSession())) return { ok: false, reason: "signed_out" };

  // The photos are files in the project. The editor does not change them.
  const { photo } = readContent().content.person;
  const sent = (typeof input === "object" && input !== null ? input : {}) as Partial<PortfolioContent>;
  const result = portfolioSchema.safeParse({
    ...sent,
    person: { ...sent.person, photo: { ...photo, alt: sent.person?.photo?.alt } },
  });
  if (!result.success) return { ok: false, reason: "invalid", errors: toFieldErrors(result.error) };

  let saved: string | null;
  try {
    saved = writeContent(result.data, version);
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (!code) throw error;
    console.error("The content file was not saved", code);
    return { ok: false, reason: "not_writable", code };
  }
  if (!saved) return { ok: false, reason: "changed_elsewhere" };

  // Builds every page, PDF and preview image again on the next visit, in both languages.
  revalidatePath("/", "layout");
  return { ok: true, content: result.data, version: saved };
}
