import "server-only";
import { readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import { contentDir } from "@/lib/content/store";

/** The one admin. `npm run admin:setup` writes this file, and git ignores it. */
export type AdminAccount = {
  email: string;
  /** In E.164 form, for example +8562012345678. */
  phone: string;
  passwordHash: string;
  /** Changes with the password. Logins from before the change stop working. */
  passwordChangedAt: string;
};

const accountFile = path.join(contentDir, "admin.json");

/** Null until the account is set up. */
export function readAccount(): AdminAccount | null {
  try {
    return JSON.parse(readFileSync(accountFile, "utf8")) as AdminAccount;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

export function writeAccount(account: AdminAccount) {
  const draft = `${accountFile}.tmp`;
  writeFileSync(draft, `${JSON.stringify(account, null, 2)}\n`, { mode: 0o600 });
  renameSync(draft, accountFile);
}
