/** Text boxes, menus and text areas in every form. Set a width next to it. */
export const controlClass =
  "rounded-control border border-ink/25 bg-paper px-4 py-2.5 transition-colors placeholder:text-soft hover:border-ink/50 disabled:opacity-60 aria-invalid:border-danger";

/** The same, as wide as the form allows. */
export const fieldClass = `w-full ${controlClass}`;
