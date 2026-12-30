"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { buttonStyles } from "@/components/ui/button-styles";
import { fieldClass } from "@/components/ui/field-class";
import { Icon } from "@/components/ui/icon";
import { fill, type UiText } from "@/i18n/text";
import {
  contactLimits, validateContact,
  type ContactErrors, type ContactField, type ContactMessage,
} from "@/lib/contact";
import { cn } from "@/utils/cn";

type Status = "idle" | "sending" | "sent" | "opened" | "failed" | "limited";

type ContactFormProps = {
  recipient: string;
  /** True when the server can send email. Otherwise the visitor's app does. */
  canSend: boolean;
  text: UiText["form"];
};

function mailtoLink(recipient: string, subjectText: string, { name, email, message }: ContactMessage) {
  const subject = encodeURIComponent(fill(subjectText, { name }));
  const body = encodeURIComponent(`${message}\n\n${name}\n${email}`);
  return `mailto:${recipient}?subject=${subject}&body=${body}`;
}

export function ContactForm({ recipient, canSend, text }: ContactFormProps) {
  const form = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<ContactErrors>({});

  function showErrors(next: ContactErrors) {
    setErrors(next);
    setStatus("idle");
    const first = (["name", "email", "message"] as const).find((field) => next[field]);
    if (first) form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;

    const values = Object.fromEntries(new FormData(event.currentTarget));
    const result = validateContact(values);
    if (!result.ok) return showErrors(result.errors);
    setErrors({});

    if (!canSend) {
      window.location.href = mailtoLink(recipient, text.subject, result.message);
      setStatus("opened");
      return;
    }

    setStatus("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...result.message, website: values.website }),
      });
      if (response.ok) {
        form.current?.reset();
        setStatus("sent");
      } else if (response.status === 422) {
        const body = (await response.json()) as { errors?: ContactErrors };
        showErrors(body.errors ?? {});
      } else {
        setStatus(response.status === 429 ? "limited" : "failed");
      }
    } catch {
      setStatus("failed");
    }
  }

  const statusText: Record<Status, string> = {
    idle: "",
    sending: "",
    sent: text.sent,
    opened: fill(text.opened, { email: recipient }),
    failed: fill(text.failed, { email: recipient }),
    limited: fill(text.limited, { email: recipient }),
  };

  const errorText = (field: ContactField) => {
    const error = errors[field];
    return error && fill(text.errors[field][error], { max: contactLimits[field] });
  };

  const control = (field: ContactField) => ({
    id: `contact-${field}`,
    name: field,
    required: true,
    maxLength: contactLimits[field],
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `contact-${field}-error` : undefined,
  });

  return (
    <form ref={form} onSubmit={onSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
      <Field name="name" label={text.name} error={errorText("name")}>
        <input {...control("name")} type="text" autoComplete="name" className={fieldClass} />
      </Field>
      <Field name="email" label={text.email} error={errorText("email")}>
        <input {...control("email")} type="email" autoComplete="email" className={fieldClass} />
      </Field>
      <Field name="message" label={text.message} error={errorText("message")} className="sm:col-span-2">
        <textarea {...control("message")} rows={6} className={cn(fieldClass, "block resize-y")} />
      </Field>
      <div aria-hidden="true" className="absolute -left-[999rem]">
        <label>
          {text.leaveEmpty}
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 sm:col-span-2">
        <button
          type="submit"
          aria-disabled={status === "sending"}
          className={buttonStyles("primary", "aria-disabled:cursor-progress aria-disabled:opacity-70")}
        >
          <Icon name="send" />
          {!canSend ? text.openApp : status === "sending" ? text.sending : text.submit}
        </button>
        <p
          role="status"
          className={cn("min-w-0 flex-1 basis-60", (status === "failed" || status === "limited") && "text-danger")}
        >
          {statusText[status]}
        </p>
      </div>
    </form>
  );
}

type FieldProps = {
  name: ContactField;
  label: string;
  error?: string;
  className?: string;
  children: ReactNode;
};

function Field({ name, label, error, className, children }: FieldProps) {
  return (
    <div className={className}>
      <label htmlFor={`contact-${name}`} className="mb-1.5 block font-semibold">{label}</label>
      {children}
      {error && <p id={`contact-${name}-error`} className="mt-1.5 text-danger">{error}</p>}
    </div>
  );
}
