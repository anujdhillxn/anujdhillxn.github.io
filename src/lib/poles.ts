import type { Pole } from "./field";

/** The background's two poles, where they are on screen right now: FieldLines moves them. */
export const negativePole: Pole = { x: 0, y: 0, charge: -1 };
export const positivePole: Pole = { x: 0, y: 0, charge: 1 };
