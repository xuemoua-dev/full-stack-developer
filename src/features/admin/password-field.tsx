"use client";

import { useState, type ReactNode } from "react";
import { fieldClass } from "@/components/ui/field-class";
import { Icon } from "@/components/ui/icon";
import { lao } from "@/features/admin/lao";
import { MAX_PASSWORD_LENGTH } from "@/lib/admin/password-rules";
import { cn } from "@/utils/cn";

type PasswordFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: "current-password" | "new-password";
  error?: string | null;
  /** Marks the box red without a message of its own. */
  invalid?: boolean;
  disabled?: boolean;
  /** Shows the letters, for a generated password. */
  reveal?: boolean;
  /** Sits at the end of the label row. */
  action?: ReactNode;
};

export function PasswordField({
  id, label, value, onChange, autoComplete, error, invalid, disabled, reveal = false, action,
}: PasswordFieldProps) {
  const [shown, setShown] = useState(false);
  const visible = shown || reveal;

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <label htmlFor={id} className="font-semibold">{label}</label>
        {action}
      </div>
      <div className="relative">
        <input
          id={id}
          name={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={autoComplete}
          autoCapitalize="none"
          spellCheck={false}
          maxLength={MAX_PASSWORD_LENGTH}
          disabled={disabled}
          aria-invalid={Boolean(error) || invalid || undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(fieldClass, "pr-13")}
        />
        <button
          type="button"
          onClick={() => setShown(!visible)}
          disabled={disabled || reveal}
          aria-label={visible ? lao.hidePassword : lao.showPassword}
          className="absolute inset-y-0 right-0.5 grid w-11 place-items-center rounded-control text-soft transition-colors hover:text-ink disabled:opacity-40"
        >
          <Icon name={visible ? "eyeOff" : "eye"} />
        </button>
      </div>
      {error && <p id={`${id}-error`} className="mt-1.5 text-danger">{error}</p>}
    </div>
  );
}
