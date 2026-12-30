"use client";

import { createContext, useContext } from "react";

/*
 * The editor holds one copy of the content. Each field names its place in it
 * with a path, such as "experience.0.role.lo". The server uses the same paths for
 * its error messages.
 */

export function getAt(source: unknown, path: string): unknown {
  return path
    .split(".")
    .reduce<unknown>((value, key) => (value as Record<string, unknown> | undefined)?.[key], source);
}

/** Returns a copy with one value changed. `undefined` removes the property. */
export function setAt<T>(source: T, path: string, value: unknown): T {
  const [key = "", ...rest] = path.split(".");
  const next = rest.length > 0 ? setAt(getAt(source, key), rest.join("."), value) : value;
  if (Array.isArray(source)) return source.with(Number(key), next) as T;

  const copy: Record<string, unknown> = { ...source, [key]: next };
  if (next === undefined) delete copy[key];
  return copy as T;
}

export type Draft = {
  read: (path: string) => unknown;
  write: (path: string, value: unknown) => void;
  /** Takes one entry out of a list and offers to put it back. */
  remove: (listPath: string, index: number, name: string) => void;
  errors: Readonly<Record<string, string>>;
};

const DraftContext = createContext<Draft | null>(null);
export const DraftProvider = DraftContext.Provider;

export function useDraft(): Draft {
  const draft = useContext(DraftContext);
  if (!draft) throw new Error("useDraft needs a DraftProvider");
  return draft;
}

const isInside = (path: string, parent: string) => path === parent || path.startsWith(`${parent}.`);

/** First message for the path or for anything below it. */
export function errorUnder(errors: Draft["errors"], path: string): string | undefined {
  const key = Object.keys(errors).find((candidate) => isInside(candidate, path));
  return key && errors[key];
}

/** The messages that still hold after a change at `path`. */
export function withoutErrorsAt(errors: Draft["errors"], path: string): Draft["errors"] {
  const kept = Object.entries(errors).filter(([key]) => !isInside(key, path) && !isInside(path, key));
  return kept.length === Object.keys(errors).length ? errors : Object.fromEntries(kept);
}

export const fieldId = (path: string) => `field-${path.replaceAll(".", "-")}`;
