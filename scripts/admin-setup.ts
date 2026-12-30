/**
 * Creates the admin account, or sets a new password for it:
 *
 *   npm run admin:setup
 *
 * Writes content/admin.json, or the same file in CONTENT_DIR. A new password
 * ends every login.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { normalizeEmail, phoneCountry, toE164 } from "../src/lib/admin/identity.ts";
import { hashPassword } from "../src/lib/admin/password.ts";
import { isStrongPassword } from "../src/lib/admin/password-rules.ts";

const folder = path.resolve(process.env.CONTENT_DIR || "content");
const file = path.join(folder, "admin.json");

function readJson(name: string) {
  try {
    return JSON.parse(readFileSync(name, "utf8"));
  } catch {
    return null;
  }
}

let hidden = false;
const output = new Writable({
  write(chunk, _encoding, done) {
    if (!hidden) process.stdout.write(chunk);
    done();
  },
});
const terminal = createInterface({ input: process.stdin, output, terminal: process.stdin.isTTY });
const lines = terminal[Symbol.asyncIterator]();

function stop(): never {
  console.log("\nNothing was changed.");
  process.exit(1);
}
terminal.on("SIGINT", stop);

async function readLine(question: string): Promise<string> {
  terminal.setPrompt(question);
  terminal.prompt();
  const { value, done } = await lines.next();
  return done ? stop() : value;
}

async function ask<T>(question: string, accept: (answer: string) => T | null, problem: string): Promise<T> {
  for (;;) {
    const value = accept((await readLine(question)).trim());
    if (value !== null) return value;
    console.log(problem);
  }
}

async function askHidden(question: string): Promise<string> {
  // The question is on the screen before the output goes quiet.
  const answer = readLine(question);
  hidden = true;
  const password = await answer;
  hidden = false;
  process.stdout.write("\n");
  return password;
}

const existing = readJson(file);
const contact = readJson(path.join(folder, "portfolio.json"))?.contact ?? readJson("content/portfolio.json")?.contact;
const knownEmail: string = existing?.email ?? contact?.email ?? "";
const knownPhone: string = existing?.phone ?? toE164(contact?.phones?.[0] ?? "") ?? "";

console.log(existing ? "Set a new password for the admin page." : "Create the admin account.");
console.log("Press Enter to keep a value in brackets.\n");

const email = await ask(
  `Email [${knownEmail}]: `,
  (answer) => {
    const value = normalizeEmail(answer || knownEmail);
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? value : null;
  },
  "Enter an email address like name@example.com.",
);
const phone = await ask(
  `Phone [${knownPhone}]: `,
  (answer) => toE164(answer || knownPhone),
  `Enter ${phoneCountry.digits} digits, like ${phoneCountry.example}.`,
);

let password = "";
for (;;) {
  password = await askHidden("New password (hidden): ");
  if (!isStrongPassword(password)) {
    console.log("Use at least 8 characters with a small letter, a capital letter, a digit and a symbol.");
  } else if ((await askHidden("Type it again: ")) !== password) {
    console.log("The two passwords are different.");
  } else {
    break;
  }
}
terminal.close();

mkdirSync(folder, { recursive: true });
const account = {
  email,
  phone,
  passwordHash: await hashPassword(password),
  passwordChangedAt: new Date().toISOString(),
};
writeFileSync(file, `${JSON.stringify(account, null, 2)}\n`, { mode: 0o600 });
console.log(`\nSaved in ${file}. Log in at /admin.`);
