export type Theme = "dark" | "light";

export const THEME_STORAGE_KEY = "theme";

/** Colour of the browser bar on phones: --paper of each theme in globals.css. */
export const barColors: Record<Theme, string> = { dark: "#070b0a", light: "#f3f8f5" };
