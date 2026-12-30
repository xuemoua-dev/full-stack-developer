"use client";

import { useEffect, useState, type ReactNode } from "react";
import { buttonStyles } from "@/components/ui/button-styles";
import { fieldClass } from "@/components/ui/field-class";
import { Icon } from "@/components/ui/icon";
import { errorUnder, fieldId, useDraft } from "@/features/admin/draft";
import { langLabels } from "@/features/admin/fields";
import { langs, type Localized } from "@/i18n/lang";
import { cn } from "@/utils/cn";

const iconButton =
  "grid size-11 shrink-0 place-items-center rounded-control text-soft transition-colors hover:bg-ink/5 hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent";
const rowButton =
  "inline-flex min-h-11 items-center gap-1.5 rounded-control px-3 font-medium transition-colors hover:bg-ink/5 disabled:opacity-30 disabled:hover:bg-transparent";

function swap<T>(items: readonly T[], from: number, to: number): T[] {
  const copy = [...items];
  [copy[from], copy[to]] = [copy[to] as T, copy[from] as T];
  return copy;
}

/** Moves the cursor into an entry that was just added. */
function useFocusAdded(prefix: string) {
  // An object, so that adding at the same place twice runs the effect twice.
  const [added, setAdded] = useState<{ index: number } | null>(null);
  useEffect(() => {
    if (!added) return;
    const entry = document.getElementById(`${prefix}-${added.index}`);
    const input = entry?.matches("input, textarea") ? entry : entry?.querySelector<HTMLElement>("input, textarea");
    input?.focus();
  }, [added, prefix]);
  return (index: number) => setAdded({ index });
}

type ItemListProps<Item> = {
  path: string;
  /** Used in button names, for example "ວຽກ". */
  noun: string;
  title: (item: Item) => string;
  subtitle: (item: Item) => string;
  create: () => Item;
  /** Most entries that the page has room for. */
  max?: number;
  empty?: string;
  children: (path: string) => ReactNode;
};

/** Entries that open one at a time. */
export function ItemList<Item>({ path, noun, title, subtitle, create, max = Infinity, empty, children }: ItemListProps<Item>) {
  const { read, write, remove, errors } = useDraft();
  const items = read(path) as Item[];
  const [open, setOpen] = useState<number | null>(null);
  const id = fieldId(path);
  const setAdded = useFocusAdded(id);

  function move(from: number, to: number) {
    write(path, swap(items, from, to));
    setOpen(to);
  }

  return (
    <div id={id} tabIndex={-1} className="outline-none">
      {items.length === 0 && empty && <p className="mb-3 text-soft">{empty}</p>}
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-2">
        {items.map((item, index) => {
          const hasError = errorUnder(errors, `${path}.${index}`) !== undefined;
          // An entry with a problem stays open, so that the message is in view.
          const isOpen = open === index || hasError;
          const name = title(item) || `${noun}ໃໝ່`;
          return (
            <li key={index} className={cn("rounded-tile border bg-raised", hasError ? "border-danger/60" : "border-line")}>
              <h4 className="font-sans text-base">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`${id}-${index}`}
                  onClick={() => setOpen(isOpen ? null : index)}
                  className="flex min-h-16 w-full items-center gap-3 rounded-tile px-4 py-3 text-left transition-colors hover:bg-ink/5 sm:px-5"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{name}</span>
                    <span className="block truncate text-[0.9375rem] text-soft">{subtitle(item)}</span>
                  </span>
                  <Icon name={isOpen ? "up" : "down"} className="text-soft" />
                </button>
              </h4>
              {isOpen && (
                <div id={`${id}-${index}`} className="border-t border-line px-4 pb-3 pt-5 sm:px-5">
                  <div className="grid gap-5 sm:grid-cols-2">{children(`${path}.${index}`)}</div>
                  <div className="-mx-2 mt-4 flex flex-wrap gap-x-1">
                    <button type="button" disabled={index === 0} onClick={() => move(index, index - 1)} className={cn(rowButton, "text-soft hover:text-ink")}>
                      <Icon name="up" className="size-4" />
                      ຍ້າຍຂຶ້ນ
                    </button>
                    <button type="button" disabled={index === items.length - 1} onClick={() => move(index, index + 1)} className={cn(rowButton, "text-soft hover:text-ink")}>
                      <Icon name="down" className="size-4" />
                      ຍ້າຍລົງ
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        remove(path, index, name);
                        setOpen(null);
                      }}
                      className={cn(rowButton, "ml-auto text-danger")}
                    >
                      <Icon name="trash" className="size-4" />
                      ລຶບ
                    </button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {errors[path] && <p className="mt-2 text-danger">{errors[path]}</p>}
      {items.length < max ? (
        <button
          type="button"
          onClick={() => {
            write(path, [...items, create()]);
            setOpen(items.length);
            setAdded(items.length);
          }}
          className={buttonStyles("secondary", "mt-3")}
        >
          <Icon name="plus" />
          ເພີ່ມ{noun}
        </button>
      ) : (
        <p className="mt-3 text-soft">ໜ້າເວັບໃສ່ໄດ້ {max} ລາຍການ. ລຶບອອກ 1 ລາຍການກ່ອນ ຈຶ່ງເພີ່ມໄດ້.</p>
      )}
    </div>
  );
}

type TextListProps = { path: string; noun: string; type?: "text" | "tel"; empty?: string };

/** Plain lines that are the same in both languages, such as phone numbers. */
export function TextList({ type = "text", ...list }: TextListProps) {
  const { read, write, errors } = useDraft();
  const items = read(list.path) as string[];

  return (
    <Rows {...list} items={items} create={() => ""} nameOf={(item) => item}>
      {({ path, id, label }) => {
        const error = errors[path];
        return (
          <>
            <input
              id={id}
              type={type}
              value={read(path) as string}
              aria-label={label}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${id}-error` : undefined}
              onChange={(event) => write(path, event.target.value)}
              className={fieldClass}
            />
            {error && <p id={`${id}-error`} className="mt-1.5 text-danger">{error}</p>}
          </>
        );
      }}
    </Rows>
  );
}

/** Lines of text in Lao and English: paragraphs and topics. */
export function PairList({ multiline = false, ...list }: Omit<TextListProps, "type"> & { multiline?: boolean }) {
  const { read, write, errors } = useDraft();
  const items = read(list.path) as Localized[];

  return (
    <Rows {...list} items={items} create={() => ({ lo: "", en: "" })} nameOf={(item) => item.lo || item.en} tall={multiline}>
      {({ path, id, label }) => (
        <div id={id} className="grid gap-x-4 gap-y-2 sm:grid-cols-2">
          {langs.map((lang) => {
            const error = errors[`${path}.${lang}`];
            const props = {
              id: `${id}-${lang}`,
              lang,
              value: read(`${path}.${lang}`) as string,
              placeholder: langLabels[lang],
              "aria-label": `${label}, ${langLabels[lang]}`,
              "aria-invalid": error ? (true as const) : undefined,
              "aria-describedby": error ? `${id}-${lang}-error` : undefined,
            };
            return (
              <div key={lang} className="flex flex-col">
                {multiline ? (
                  <textarea
                    {...props}
                    rows={3}
                    onChange={(event) => write(`${path}.${lang}`, event.target.value)}
                    className={cn(fieldClass, "block flex-1 resize-y field-sizing-content")}
                  />
                ) : (
                  <input {...props} onChange={(event) => write(`${path}.${lang}`, event.target.value)} className={fieldClass} />
                )}
                {error && <p id={`${id}-${lang}-error`} className="mt-1.5 text-danger">{error}</p>}
              </div>
            );
          })}
        </div>
      )}
    </Rows>
  );
}

type RowsProps<Item> = {
  path: string;
  noun: string;
  empty?: string;
  items: readonly Item[];
  create: () => Item;
  nameOf: (item: Item) => string;
  /** Puts the buttons at the top of a row, one above the other on phones. */
  tall?: boolean;
  children: (row: { path: string; id: string; label: string }) => ReactNode;
};

function Rows<Item>({ path, noun, empty, items, create, nameOf, tall = false, children }: RowsProps<Item>) {
  const { write, remove, errors } = useDraft();
  const id = fieldId(path);
  const setAdded = useFocusAdded(id);

  return (
    <div>
      {items.length === 0 && empty && <p className="mb-3 text-soft">{empty}</p>}
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-3">
        {items.map((item, index) => {
          const label = `${noun} ${index + 1}`;
          return (
            <li key={index} className="flex items-start gap-1">
              <div className="min-w-0 flex-1">{children({ path: `${path}.${index}`, id: `${id}-${index}`, label })}</div>
              <div className={cn("flex", tall && "max-sm:flex-col")}>
                <button
                  type="button"
                  aria-label={`ຍ້າຍ${label} ຂຶ້ນ`}
                  disabled={index === 0}
                  onClick={() => write(path, swap(items, index, index - 1))}
                  className={iconButton}
                >
                  <Icon name="up" />
                </button>
                <button
                  type="button"
                  aria-label={`ລຶບ${label}`}
                  onClick={() => remove(path, index, nameOf(item) || label)}
                  className={iconButton}
                >
                  <Icon name="trash" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      {errors[path] && <p className="mt-2 text-danger">{errors[path]}</p>}
      <button
        type="button"
        onClick={() => {
          write(path, [...items, create()]);
          setAdded(items.length);
        }}
        className={buttonStyles("secondary", "mt-3")}
      >
        <Icon name="plus" />
        ເພີ່ມ{noun}
      </button>
    </div>
  );
}
