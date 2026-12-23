export type Wave = { x: number; y: number; charge: number; start: number };

const LASTS_MS = 1200;

/** Rings spreading over the background: one for each right-click, which changes the charge. */
export const waves: Wave[] = [];

export function sendWave(x: number, y: number, charge: number) {
    waves.push({ x, y, charge, start: performance.now() });
    if (waves.length > 8) waves.shift();
}

/** How old a wave is, from 0 to 1, and how far it has spread. Null when it's over. */
export function spreadOf(wave: Wave, now: number) {
    const age = (now - wave.start) / LASTS_MS;
    return age > 0 && age < 1 ? { age, radius: (1 - (1 - age) ** 3) * 520 } : null;
}

/** How hard a wave shakes what is this far from where it started, from 0 to 1. */
export function waveFront(wave: Wave, distance: number, now: number): number {
    const spread = spreadOf(wave, now);
    return spread ? Math.exp(-(((distance - spread.radius) / 60) ** 2)) * (1 - spread.age) : 0;
}
