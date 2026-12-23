import { get } from "svelte/store";
import { isDarkTheme } from "./theme";

export type Palette = { positive: string; negative: string; text: string; dark: boolean };

/** The theme's colours as rgb(), for drawing on a canvas: light-dark() only resolves on an element. */
export function readPalette(): Palette {
    const probe = document.createElement("i");
    document.body.append(probe);
    const resolve = (name: string) => {
        probe.style.color = `var(${name})`;
        return getComputedStyle(probe).color;
    };
    const palette = {
        positive: resolve("--positive2"),
        negative: resolve("--negative2"),
        text: resolve("--text1"),
        dark: get(isDarkTheme),
    };
    probe.remove();
    return palette;
}

/** Calls back now, and whenever the page switches between light and dark. Returns how to stop. */
export function onSchemeChange(callback: () => void): () => void {
    return isDarkTheme.subscribe(callback);
}

/** Colours are asked for thousands of times a frame, so each palette's are only mixed once. */
const SHADES = 128;
const mixed = new WeakMap<Palette, string[]>();

/** The colour for a charge from -1 to 1, between the palette's negative and positive. */
export function chargeColor(palette: Palette, charge: number): string {
    const step = Math.round((charge + 1) * (SHADES / 2));
    let shades = mixed.get(palette);
    if (!shades) mixed.set(palette, (shades = []));
    return (shades[step] ??= mix(palette, (step / SHADES) * 2 - 1));
}

function mix(palette: Palette, charge: number): string {
    const channels = (color: string) => color.match(/[\d.]+/g)!.map(Number);
    const from = channels(palette.negative);
    const to = channels(palette.positive);
    const color = [0, 1, 2].map((i) => Math.round(from[i] + (to[i] - from[i]) * ((charge + 1) / 2)));
    return `rgb(${color.join(", ")})`;
}
