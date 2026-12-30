"use client";

import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, useTransition, type FormEvent } from "react";
import { buttonStyles } from "@/components/ui/button-styles";
import { fieldClass } from "@/components/ui/field-class";
import { Icon } from "@/components/ui/icon";
import { login, type LoginInput, type Refusal } from "@/features/admin/actions";
import { clockTime, countdown, lao } from "@/features/admin/lao";
import { PasswordField } from "@/features/admin/password-field";
import { localDigits, normalizeEmail, phoneCountry, toE164 } from "@/lib/admin/identity";
import { securityPolicy } from "@/lib/admin/policy";
import { cn } from "@/utils/cn";

type Method = LoginInput["method"];
type LoginFormProps = { siteName: string; lockedUntil: number | null; loggedOutIdle: boolean };

const METHOD_KEY = "admin-login-method";
const noChanges = () => () => {};

/** Seconds until `until`, counted down once a second. */
function useSecondsLeft(until: number | null): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!until) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [until]);
  // The clock above can be older than a lock that has just started.
  const longest = securityPolicy.lockMinutes * 60;
  return until ? Math.min(longest, Math.max(0, Math.ceil((until - now) / 1000))) : 0;
}

export function LoginForm({ siteName, lockedUntil, loggedOutIdle }: LoginFormProps) {
  // The tab used last in this browser. Phone on the first visit.
  const lastMethod = useSyncExternalStore<Method>(
    noChanges,
    () => (localStorage.getItem(METHOD_KEY) === "email" ? "email" : "phone"),
    () => "phone",
  );
  const [chosen, setChosen] = useState<Method | null>(null);
  const method = chosen ?? lastMethod;

  const [identifiers, setIdentifiers] = useState({ phone: "", email: "" });
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [problem, setProblem] = useState<{ field: "identifier" | "password" | "both"; text: string } | null>(null);
  const [lock, setLock] = useState(lockedUntil);
  const [sending, startSending] = useTransition();
  const secondsLeft = useSecondsLeft(lock);
  const locked = secondsLeft > 0;

  function choose(next: Method) {
    setChosen(next);
    setProblem(null);
    localStorage.setItem(METHOD_KEY, next);
  }

  function onIdentifierChange(value: string) {
    if (method === "email") return setIdentifiers({ ...identifiers, email: value });
    const phone = localDigits(value);
    // A longer number is not cut, because that would leave a wrong one in the field.
    if (phone.length <= phoneCountry.digits) setIdentifiers({ ...identifiers, phone });
  }

  function showRefusal(refusal: Refusal) {
    setPassword("");
    if (refusal.lockedUntil) {
      setLock(refusal.lockedUntil);
      setProblem(null);
      return;
    }
    const wrong = method === "phone" ? lao.login.wrongPhone : lao.login.wrongEmail;
    const left = refusal.attemptsLeft === null ? "" : ` · ${lao.attemptsLeft(refusal.attemptsLeft)}`;
    setProblem({ field: "both", text: wrong + left });
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (sending || locked) return;

    const identifier = identifiers[method];
    if (method === "phone" && !toE164(identifier)) {
      return setProblem({ field: "identifier", text: lao.login.shortPhone });
    }
    if (method === "email" && !/^[^\s@]+@[^\s@]+$/.test(normalizeEmail(identifier))) {
      return setProblem({ field: "identifier", text: lao.login.noEmail });
    }
    if (!password) return setProblem({ field: "password", text: lao.login.noPassword });

    setProblem(null);
    startSending(async () => {
      const refusal = await login({ method, identifier, password, remember }).catch((error: unknown) => {
        // A correct password answers with a redirect, which Next.js handles.
        unstable_rethrow(error);
        return null;
      });
      if (refusal) showRefusal(refusal);
      else setProblem({ field: "both", text: lao.offline });
    });
  }

  const identifierInvalid = problem !== null && problem.field !== "password";

  return (
    <div lang="lo" className="grid min-h-dvh place-items-center px-3 py-10">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-5 inline-flex min-h-11 items-center gap-2 px-1 text-soft transition-colors hover:text-ink">
          <Icon name="back" />
          {siteName}
        </Link>
        <form onSubmit={onSubmit} noValidate className="rounded-tile border border-line bg-raised p-6 shadow-raise sm:p-8">
          <h1 className="font-sans text-2xl leading-snug tracking-normal">{lao.login.title}</h1>

          {loggedOutIdle && !problem && !locked && (
            <p role="status" className="mt-4 rounded-control bg-activity/12 px-4 py-3 text-activity">{lao.login.idle}</p>
          )}
          {locked && lock && (
            <p role="alert" className="mt-4 rounded-control bg-danger/12 px-4 py-3 text-danger">{lao.locked(clockTime(lock))}</p>
          )}

          <div role="tablist" aria-label={lao.login.title} className="mt-6 grid grid-cols-2 gap-1 rounded-control bg-sunk p-1">
            {(["phone", "email"] as const).map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                id={`login-tab-${item}`}
                aria-selected={method === item}
                aria-controls="login-panel"
                tabIndex={method === item ? 0 : -1}
                onClick={() => choose(item)}
                onKeyDown={(event) => {
                  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
                  const other = item === "phone" ? "email" : "phone";
                  choose(other);
                  document.getElementById(`login-tab-${other}`)?.focus();
                }}
                className={cn(
                  "min-h-10 rounded-[0.4rem] font-semibold transition-colors",
                  method === item ? "bg-accent/12 text-accent" : "text-soft hover:text-ink",
                )}
              >
                {lao.login[item]}
              </button>
            ))}
          </div>

          <div role="tabpanel" id="login-panel" aria-labelledby={`login-tab-${method}`} className="mt-5">
            <label htmlFor="login-identifier" className="mb-1.5 block font-semibold">{lao.login[method]}</label>
            <div className="relative">
              {method === "phone" && (
                <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center gap-2 border-r border-line pr-3 tabular-nums">
                  <LaoFlag />+{phoneCountry.dialCode}
                </span>
              )}
              <input
                key={method}
                id="login-identifier"
                name={method}
                type={method === "phone" ? "tel" : "email"}
                inputMode={method === "phone" ? "numeric" : "email"}
                autoComplete={method === "phone" ? "tel" : "username"}
                autoCapitalize="none"
                spellCheck={false}
                maxLength={200}
                placeholder={method === "phone" ? phoneCountry.example : "name@example.com"}
                value={identifiers[method]}
                onChange={(event) => onIdentifierChange(event.target.value)}
                disabled={locked}
                aria-invalid={identifierInvalid || undefined}
                aria-describedby={problem?.field === "identifier" ? "login-identifier-error" : undefined}
                className={cn(fieldClass, method === "phone" && "pl-28 tabular-nums")}
              />
            </div>
            {problem?.field === "identifier" && (
              <p id="login-identifier-error" role="alert" className="mt-1.5 text-danger">{problem.text}</p>
            )}
          </div>

          <div className="mt-5">
            <PasswordField
              id="login-password"
              label={lao.login.password}
              value={password}
              onChange={setPassword}
              autoComplete="current-password"
              error={problem?.field === "password" ? problem.text : null}
              invalid={problem?.field === "both"}
              disabled={locked}
            />
            {problem?.field === "both" && <p role="alert" className="mt-1.5 text-danger">{problem.text}</p>}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4">
            <label className="flex min-h-11 items-center gap-2.5">
              <input
                type="checkbox"
                checked={remember}
                onChange={(event) => setRemember(event.target.checked)}
                className="size-4.5"
              />
              {lao.login.remember}
            </label>
            <button
              type="button"
              aria-expanded={showHelp}
              aria-controls="login-help"
              onClick={() => setShowHelp(!showHelp)}
              className="min-h-11 text-accent underline decoration-accent/40 underline-offset-4 transition-colors hover:decoration-accent"
            >
              {lao.login.forgot}
            </button>
          </div>
          <p id="login-help" hidden={!showHelp} className="mt-2 rounded-control bg-sunk px-4 py-3 text-soft">
            {lao.login.forgotHelp}
            <code className="mt-1 block text-ink">npm run admin:setup</code>
          </p>

          <button
            type="submit"
            disabled={locked}
            aria-disabled={sending}
            className={buttonStyles("primary", "mt-5 w-full tabular-nums disabled:cursor-not-allowed disabled:bg-ink/15 disabled:text-soft aria-disabled:cursor-progress aria-disabled:opacity-70")}
          >
            {locked ? lao.retryIn(countdown(secondsLeft)) : sending ? lao.login.submitting : lao.login.submit}
          </button>
        </form>
      </div>
    </div>
  );
}

/** Drawn, because Windows shows no flag emoji. */
function LaoFlag() {
  return (
    <svg viewBox="0 0 24 16" aria-hidden="true" className="h-4 w-6 rounded-[2px]">
      <path fill="#ce1126" d="M0 0h24v16H0z" />
      <path fill="#002868" d="M0 4h24v8H0z" />
      <circle cx="12" cy="8" r="3.2" fill="#fff" />
    </svg>
  );
}
