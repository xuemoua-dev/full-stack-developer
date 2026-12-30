"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

type DialogProps = { title: string; onClose: () => void; children: ReactNode; lang?: string };

/** A centred dialog, and a sheet at the bottom of the screen on phones. */
export function Dialog({ title, onClose, children, lang }: DialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      lang={lang}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto max-h-[calc(100dvh-1.5rem)] w-[min(27rem,calc(100vw-1.5rem))] overflow-y-auto rounded-tile border border-line bg-raised p-6 text-ink shadow-raise transition-[opacity,translate] duration-200 ease-settle backdrop:bg-sunk/80 starting:open:translate-y-3 starting:open:opacity-0 max-sm:mb-3 max-sm:p-5"
    >
      <h2 id={titleId} className="font-sans text-xl leading-snug tracking-normal">{title}</h2>
      {children}
    </dialog>
  );
}
