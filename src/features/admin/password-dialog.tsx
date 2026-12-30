"use client";

import { useState, type FormEvent } from "react";
import { buttonStyles } from "@/components/ui/button-styles";
import { Icon } from "@/components/ui/icon";
import { changePassword } from "@/features/admin/actions";
import { Dialog } from "@/features/admin/dialog";
import { lao } from "@/features/admin/lao";
import { PasswordField } from "@/features/admin/password-field";
import { passwordRules } from "@/lib/admin/password-rules";
import { cn } from "@/utils/cn";

const copy = lao.change;
const linkClass =
  "inline-flex min-h-9 items-center gap-1.5 text-accent underline decoration-accent/40 underline-offset-4 transition-colors hover:decoration-accent";

// Without letters and digits that look alike.
const SETS = ["ABCDEFGHJKLMNPQRSTUVWXYZ", "abcdefghijkmnpqrstuvwxyz", "23456789", "@#!%&*?+="] as const;

/** 12 characters with at least two from every set. Made in the browser only. */
function generatePassword(): string {
  const random = (size: number) => crypto.getRandomValues(new Uint32Array(1))[0]! % size;
  const everything = SETS.join("");
  const letters = [...SETS, ...SETS].map((set) => set[random(set.length)]!);
  while (letters.length < 12) letters.push(everything[random(everything.length)]!);
  for (let index = letters.length - 1; index > 0; index -= 1) {
    const other = random(index + 1);
    [letters[index], letters[other]] = [letters[other]!, letters[index]!];
  }
  return letters.join("");
}

type PasswordDialogProps = {
  onClose: () => void;
  onDone: (message: string) => void;
  /** The login ended, for example after too many wrong passwords. */
  onSignedOut: () => void;
};

export function PasswordDialog({ onClose, onDone, onSignedOut }: PasswordDialogProps) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [generated, setGenerated] = useState(false);
  const [copied, setCopied] = useState(false);
  const [step, setStep] = useState<"form" | "devices" | "saving">("form");
  const [currentError, setCurrentError] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  const checks = [
    ...passwordRules.map((rule) => ({ id: rule.id, passes: rule.passes(next) })),
    { id: "different" as const, passes: next !== current },
  ];
  const firstMissing = next ? checks.find((check) => !check.passes) : undefined;
  const passed = checks.filter((check) => check.passes).length;
  const strength = passed < 4 ? 0 : firstMissing || next.length < 12 ? 1 : 2;
  const ready = current !== "" && next !== "" && !firstMissing && confirm === next;

  function generate() {
    const password = generatePassword();
    setNext(password);
    setConfirm(password);
    setGenerated(true);
    setCopied(false);
  }

  async function copyPassword() {
    // Browsers allow this on https and on your own computer only.
    await navigator.clipboard?.writeText(next).then(() => setCopied(true), () => {});
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (ready) setStep("devices");
  }

  async function save(keepOthers: boolean) {
    setStep("saving");
    setFailed(false);
    const result = await changePassword({ current, next, keepOthers }).catch(() => null);
    if (result?.ok) return onDone(copy.done);
    if (result?.reason === "signed_out" || (result?.reason === "wrong" && result.lockedUntil)) return onSignedOut();

    setStep("form");
    if (result?.reason === "wrong") {
      const left = result.attemptsLeft ? ` · ${lao.attemptsLeft(result.attemptsLeft)}` : "";
      setCurrentError(copy.wrongCurrent + left);
    } else {
      setFailed(true);
    }
  }

  if (step !== "form") {
    const saving = step === "saving";
    return (
      <Dialog key="devices" lang="lo" title={lao.devices.title} onClose={() => !saving && setStep("form")}>
        <p className="mt-3 text-soft">{lao.devices.body}</p>
        <div className="mt-6 grid gap-2">
          <button type="button" disabled={saving} onClick={() => save(false)} className={buttonStyles("primary", "disabled:cursor-progress disabled:opacity-70")}>
            {saving ? copy.saving : lao.devices.all}
          </button>
          <button type="button" disabled={saving} onClick={() => save(true)} className={buttonStyles("secondary", "disabled:cursor-progress disabled:opacity-70")}>
            {lao.devices.keep}
          </button>
        </div>
      </Dialog>
    );
  }

  return (
    <Dialog key="form" lang="lo" title={copy.title} onClose={onClose}>
      <form onSubmit={onSubmit} noValidate className="mt-5 grid gap-5">
        <PasswordField
          id="current-password"
          label={copy.current}
          value={current}
          onChange={(value) => {
            setCurrent(value);
            setCurrentError(null);
          }}
          autoComplete="current-password"
          error={currentError}
        />
        <div>
          <PasswordField
            id="new-password"
            label={copy.next}
            value={next}
            onChange={(value) => {
              setNext(value);
              setGenerated(false);
            }}
            autoComplete="new-password"
            reveal={generated}
            error={firstMissing ? `${copy.missing}: ${copy.rules[firstMissing.id]}` : null}
            action={
              !generated && (
                <button type="button" onClick={generate} className={linkClass}>
                  <Icon name="spark" className="size-4" />
                  {copy.generate}
                </button>
              )
            }
          />
          {generated && (
            <div className="mt-1 flex flex-wrap items-center gap-x-4 text-soft">
              <span className="mr-auto">{copy.generated}</span>
              <button type="button" onClick={copyPassword} className={linkClass}>
                <Icon name={copied ? "check" : "copy"} className="size-4" />
                {copied ? copy.copied : copy.copy}
              </button>
              <button type="button" onClick={generate} className={linkClass}>
                <Icon name="refresh" className="size-4" />
                {copy.again}
              </button>
            </div>
          )}
          {next && (
            <p className="mt-3 flex items-center gap-3 text-[0.9375rem] text-soft">
              <span className="flex flex-1 gap-1" aria-hidden="true">
                {copy.levels.map((level, index) => (
                  <span
                    key={level}
                    className={cn(
                      "h-1 flex-1 rounded-full",
                      index > strength ? "bg-line" : (["bg-danger", "bg-activity", "bg-accent"] as const)[strength],
                    )}
                  />
                ))}
              </span>
              {copy.strength} {copy.levels[strength]}
            </p>
          )}
          <ul className="mt-3 grid gap-1 text-[0.9375rem]">
            {checks.map(({ id, passes }) => {
              const state = !next ? "waiting" : passes ? "ok" : "missing";
              return (
                <li
                  key={id}
                  className={cn(
                    "flex items-center gap-2",
                    state === "ok" ? "text-ink" : state === "missing" ? "text-danger" : "text-soft",
                  )}
                >
                  <Icon
                    name={state === "missing" ? "close" : "check"}
                    className={cn("size-4", state === "ok" && "text-accent")}
                  />
                  {copy.rules[id]}
                  {state === "missing" && ` · ${copy.missing}`}
                </li>
              );
            })}
          </ul>
        </div>
        <div>
          <PasswordField
            id="confirm-password"
            label={copy.confirm}
            value={confirm}
            onChange={setConfirm}
            autoComplete="new-password"
            reveal={generated}
            error={confirm && confirm !== next ? copy.mismatch : null}
          />
          {confirm && confirm === next && (
            <p className="mt-1.5 flex items-center gap-2 text-accent">
              <Icon name="check" className="size-4" />
              {copy.match}
            </p>
          )}
        </div>
        {failed && <p role="alert" className="text-danger">{lao.offline}</p>}
        <div className="grid gap-2">
          <button type="submit" disabled={!ready} className={buttonStyles("primary", "disabled:cursor-not-allowed disabled:bg-ink/15 disabled:text-soft disabled:shadow-none")}>
            {copy.save}
          </button>
          <button type="button" onClick={onClose} className={buttonStyles("secondary")}>{lao.cancel}</button>
        </div>
      </form>
    </Dialog>
  );
}
