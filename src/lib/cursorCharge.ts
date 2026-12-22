import { writable } from "svelte/store";

export type ChargeValue = -1 | 0 | 1;

/** -1 (blue), 0 (neutral), 1 (red). Starts charged, so the page reacts to the first move. */
export const cursorCharge = writable<ChargeValue>(1);

export function nextCharge() {
    cursorCharge.update((charge) => (charge === 1 ? -1 : charge + 1) as ChargeValue);
}
