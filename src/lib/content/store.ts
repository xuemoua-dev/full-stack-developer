import "server-only";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import { cache } from "react";
import type { Lang } from "@/i18n/lang";
import { inLanguage } from "@/lib/content/localize";
import { portfolioSchema, toFieldErrors } from "@/lib/content/schema";
import type { Portfolio, PortfolioContent } from "@/types/portfolio";

const bundledDir = path.join(process.cwd(), "content");

/** Folder for the content and the admin account. Set it to keep both outside the release. */
export const contentDir = process.env.CONTENT_DIR
  ? path.resolve(/* turbopackIgnore: true */ process.env.CONTENT_DIR)
  : bundledDir;

const contentFile = path.join(contentDir, "portfolio.json");

const versionOf = (source: string) => createHash("sha256").update(source).digest("hex").slice(0, 16);

function readSource(): string {
  // A new CONTENT_DIR starts with the content that came with the release.
  const file = existsSync(contentFile) ? contentFile : path.join(bundledDir, "portfolio.json");
  return readFileSync(file, "utf8");
}

/** The content, and a version that changes with every save. */
export function readContent(): { content: PortfolioContent; version: string } {
  const source = readSource();
  const result = portfolioSchema.safeParse(JSON.parse(source));
  if (!result.success) {
    const details = Object.entries(toFieldErrors(result.error)).map(([field, message]) => `  ${field}: ${message}`);
    throw new Error(`portfolio.json has values that the site cannot use:\n${details.join("\n")}`);
  }
  return { content: result.data, version: versionOf(source) };
}

/** All text on the site and in the PDF, in one language. Read once for each page that is built. */
export const getPortfolio = cache((lang: Lang): Portfolio => inLanguage(readContent().content, lang));

/**
 * Replaces the content file and keeps the one before it. Every step is
 * synchronous, so two saves cannot mix, and the rename means that a reader
 * never sees half a file. Returns the new version, or null when the file has
 * changed since `expectedVersion`.
 */
export function writeContent(content: PortfolioContent, expectedVersion: string): string | null {
  if (versionOf(readSource()) !== expectedVersion) return null;

  const source = `${JSON.stringify(content, null, 2)}\n`;
  const draft = `${contentFile}.tmp`;
  mkdirSync(contentDir, { recursive: true });
  writeFileSync(draft, source);
  if (existsSync(contentFile)) copyFileSync(contentFile, path.join(contentDir, "portfolio.previous.json"));
  renameSync(draft, contentFile);
  return versionOf(source);
}
