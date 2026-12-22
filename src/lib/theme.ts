import { writable } from "svelte/store";

const root = typeof document === "undefined" ? undefined : document.documentElement;

/** Dark unless the visitor chose light: app.html applies their choice before the first paint. */
export const isDarkTheme = writable(root?.dataset.theme !== "light");

export function setDarkTheme(dark: boolean) {
    const theme = dark ? "dark" : "light";
    if (root) root.dataset.theme = theme;
    try {
        localStorage.setItem("theme", theme);
    } catch {
        // Storage can be blocked: the choice then lasts until the page closes.
    }
    // Last, so whoever reads the colours on this change gets the new ones.
    isDarkTheme.set(dark);
}
