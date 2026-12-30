"use client";

import { useState, type ReactNode } from "react";
import { controlClass, fieldClass } from "@/components/ui/field-class";
import { errorUnder, fieldId, useDraft } from "@/features/admin/draft";
import { langs, type Lang } from "@/i18n/lang";
import type { Period, YearMonth } from "@/types/portfolio";
import { cn } from "@/utils/cn";
import { monthNames } from "@/utils/period";

type FieldProps = { path: string; label: string; hint?: string; className?: string };

function FieldFrame({ path, label, hint, error, className, children }: FieldProps & { error?: string; children: ReactNode }) {
  const id = fieldId(path);
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block font-semibold">{label}</label>
      {children}
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-[0.9375rem] leading-snug text-soft">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1.5 text-danger">{error}</p>}
    </div>
  );
}

/** Ids and error state that every control shares. */
function useControl(path: string, hint?: string) {
  const { read, write, errors } = useDraft();
  const id = fieldId(path);
  const error = errors[path];
  return {
    value: read(path),
    write: (value: unknown) => write(path, value),
    error,
    props: {
      id,
      "aria-invalid": error ? (true as const) : undefined,
      "aria-describedby": [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined,
    },
  };
}

type TextFieldProps = FieldProps & {
  type?: "text" | "email" | "tel" | "url";
  placeholder?: string;
  /** An empty box removes the value. */
  optional?: boolean;
};

export function TextField({ type = "text", placeholder, optional = false, ...field }: TextFieldProps) {
  const { value, write, error, props } = useControl(field.path, field.hint);
  return (
    <FieldFrame {...field} error={error}>
      <input
        {...props}
        type={type}
        value={(value as string | undefined) ?? ""}
        placeholder={placeholder}
        onChange={(event) => write(event.target.value || (optional ? undefined : ""))}
        className={fieldClass}
      />
    </FieldFrame>
  );
}

export const langLabels: Record<Lang, string> = { lo: "ລາວ", en: "ອັງກິດ" };

type PairFieldProps = FieldProps & { multiline?: boolean; rows?: number; placeholder?: Record<Lang, string> };

/** One text in Lao and in English, side by side when there is room. */
export function PairField({ path, label, hint, multiline = false, rows = 3, placeholder, className }: PairFieldProps) {
  const hintId = `${fieldId(path)}-hint`;
  return (
    <fieldset className={cn("min-w-0 sm:col-span-2", className)} aria-describedby={hint ? hintId : undefined}>
      <legend className="font-semibold">{label}</legend>
      <div className="grid gap-x-4 gap-y-2 sm:grid-cols-2">
        {langs.map((lang) => (
          <PairInput key={lang} path={`${path}.${lang}`} lang={lang} multiline={multiline} rows={rows} placeholder={placeholder?.[lang]} />
        ))}
      </div>
      {hint && <p id={hintId} className="mt-1.5 text-[0.9375rem] leading-snug text-soft">{hint}</p>}
    </fieldset>
  );
}

function PairInput({ path, lang, multiline, rows, placeholder }: {
  path: string; lang: Lang; multiline: boolean; rows: number; placeholder?: string;
}) {
  const { value, write, error, props } = useControl(path);
  const shared = { ...props, lang, placeholder, value: value as string };
  return (
    <div className="flex flex-col">
      <label htmlFor={props.id} className="mb-1 text-[0.9375rem] text-soft">{langLabels[lang]}</label>
      {multiline ? (
        <textarea
          {...shared}
          rows={rows}
          onChange={(event) => write(event.target.value)}
          className={cn(fieldClass, "block flex-1 resize-y field-sizing-content")}
        />
      ) : (
        <input {...shared} onChange={(event) => write(event.target.value)} className={fieldClass} />
      )}
      {error && <p id={`${props.id}-error`} className="mt-1.5 text-danger">{error}</p>}
    </div>
  );
}

type Option = { value: string; label: string };

export function SelectField({ options, ...field }: FieldProps & { options: readonly Option[] }) {
  const { value, write, error, props } = useControl(field.path, field.hint);
  return (
    <FieldFrame {...field} error={error}>
      <select {...props} value={value as string} onChange={(event) => write(event.target.value)} className={cn(fieldClass, "h-12")}>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </FieldFrame>
  );
}

/** Stored from 0 to 1 and shown as a percentage. */
export function LevelField(field: FieldProps) {
  const { value, write, error, props } = useControl(field.path, field.hint);
  const percent = Math.round(Number(value) * 100);
  return (
    <FieldFrame {...field} error={error}>
      <div className="flex h-12 items-center gap-4">
        <input
          {...props}
          type="range"
          min={0}
          max={100}
          value={percent}
          onChange={(event) => write(Number(event.target.value) / 100)}
          aria-valuetext={`${percent}%`}
          className="min-w-0 flex-1"
        />
        <output htmlFor={props.id} className="w-12 text-right tabular-nums">{percent}%</output>
      </div>
    </FieldFrame>
  );
}

/** A list of short names in one box. */
export function CommaField(field: FieldProps) {
  const { read, write, errors } = useDraft();
  const id = fieldId(field.path);
  const stored = (read(field.path) as string[]).join(", ");
  // Keeps the comma that was just typed. The list itself has no empty names.
  const [typed, setTyped] = useState(stored);
  const toList = (text: string) => text.split(",").map((name) => name.trim()).filter(Boolean);
  const text = toList(typed).join(", ") === stored ? typed : stored;
  const error = errorUnder(errors, field.path);

  return (
    <FieldFrame {...field} error={error}>
      <input
        id={id}
        value={text}
        onChange={(event) => {
          setTyped(event.target.value);
          write(field.path, toList(event.target.value));
        }}
        aria-invalid={error ? true : undefined}
        aria-describedby={[field.hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined}
        className={fieldClass}
      />
    </FieldFrame>
  );
}

const toNumber = (text: string) => (text.trim() === "" ? null : Number(text));

function YearInput({ label, value, invalid, onChange }: {
  label: string; value: number | null; invalid: boolean; onChange: (year: number | null) => void;
}) {
  return (
    <input
      aria-label={label}
      inputMode="numeric"
      maxLength={4}
      placeholder="ປີ"
      value={value ?? ""}
      onChange={(event) => onChange(toNumber(event.target.value.replace(/\D/g, "")))}
      aria-invalid={invalid || undefined}
      className={cn(controlClass, "h-12 w-22 shrink-0 tabular-nums")}
    />
  );
}

const monthOptions = monthNames.lo.map((name, index) => <option key={name} value={index + 1}>{name}</option>);
const selectClass = cn(controlClass, "h-12 min-w-0 flex-1");

/** Start and end of a job, a study or an event. */
export function PeriodField({ path, allowPresent = false, allowDays = false }: {
  path: string; allowPresent?: boolean; allowDays?: boolean;
}) {
  const { read, write, errors } = useDraft();
  const { start, end, days } = read(path) as Period;
  const id = fieldId(path);
  const startError = errorUnder(errors, `${path}.start`);
  const endError = errorUnder(errors, `${path}.end`);
  const daysError = errorUnder(errors, `${path}.days`);
  const sameMonth = end !== "present" && end.year === start.year && end.month === start.month;

  function changeEnd(choice: string) {
    if (choice === "present") return write(`${path}.end`, "present");
    const year = end === "present" ? new Date().getFullYear() : end.year;
    write(`${path}.end`, (choice === "year" ? { year } : { year, month: Number(choice) }) satisfies YearMonth);
  }

  function changeDay(index: 0 | 1, day: number | null) {
    const next = [days?.[0] ?? null, days?.[1] ?? null].with(index, day);
    write(`${path}.days`, next.every((value) => value === null) ? undefined : next);
  }

  return (
    <div className="grid gap-5 sm:col-span-2 sm:grid-cols-2">
      <fieldset aria-describedby={startError ? `${id}-start-error` : undefined}>
        <legend className="mb-1.5 font-semibold">ເລີ່ມຕົ້ນ</legend>
        <div className="flex gap-2">
          <select
            aria-label="ເດືອນເລີ່ມຕົ້ນ"
            value={start.month}
            onChange={(event) => write(`${path}.start.month`, Number(event.target.value))}
            className={selectClass}
          >
            {monthOptions}
          </select>
          <YearInput
            label="ປີເລີ່ມຕົ້ນ"
            value={start.year}
            invalid={Boolean(startError)}
            onChange={(year) => write(`${path}.start.year`, year)}
          />
        </div>
        {startError && <p id={`${id}-start-error`} className="mt-1.5 text-danger">{startError}</p>}
      </fieldset>
      <fieldset aria-describedby={endError ? `${id}-end-error` : undefined}>
        <legend className="mb-1.5 font-semibold">ສິ້ນສຸດ</legend>
        <div className="flex gap-2">
          <select
            aria-label="ເດືອນສິ້ນສຸດ"
            value={end === "present" ? "present" : (end.month ?? "year")}
            onChange={(event) => changeEnd(event.target.value)}
            className={selectClass}
          >
            {allowPresent && <option value="present">ປັດຈຸບັນ</option>}
            <option value="year">ປີຢ່າງດຽວ</option>
            {monthOptions}
          </select>
          {end !== "present" && (
            <YearInput
              label="ປີສິ້ນສຸດ"
              value={end.year}
              invalid={Boolean(endError)}
              onChange={(year) => write(`${path}.end.year`, year)}
            />
          )}
        </div>
        {endError && <p id={`${id}-end-error`} className="mt-1.5 text-danger">{endError}</p>}
      </fieldset>
      {allowDays && (sameMonth || days) && (
        <fieldset className="sm:col-span-2" aria-describedby={daysError ? `${id}-days-error` : undefined}>
          <legend className="mb-1.5 font-semibold">ວັນທີ (ບໍ່ບັງຄັບ)</legend>
          <div className="flex items-center gap-3">
            {([0, 1] as const).map((index) => (
              <input
                key={index}
                aria-label={index === 0 ? "ວັນທຳອິດ" : "ວັນສຸດທ້າຍ"}
                inputMode="numeric"
                maxLength={2}
                placeholder={index === 0 ? "ຈາກ" : "ຫາ"}
                value={days?.[index] ?? ""}
                onChange={(event) => changeDay(index, toNumber(event.target.value.replace(/\D/g, "")))}
                aria-invalid={daysError ? true : undefined}
                className={cn(controlClass, "h-12 w-22 tabular-nums")}
              />
            ))}
          </div>
          {daysError && <p id={`${id}-days-error`} className="mt-1.5 text-danger">{daysError}</p>}
        </fieldset>
      )}
    </div>
  );
}
