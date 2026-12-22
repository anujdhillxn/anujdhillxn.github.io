export type Wave = { x: number; y: number; charge: number; start: number };

/** Rings spreading over the background: one for each click and change of charge. */
export const waves: Wave[] = [];

export function sendWave(x: number, y: number, charge: number) {
    waves.push({ x, y, charge, start: performance.now() });
    if (waves.length > 8) waves.shift();
}
