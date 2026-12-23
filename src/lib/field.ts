export type Point = { x: number; y: number };
export type Pole = Point & { charge: number };

/** How charged a point is, from -1 to 1: the nearest charge decides, and they blend halfway between. */
export function chargeAt(poles: Pole[], x: number, y: number): number {
    let sum = 0;
    let total = 0;
    for (const pole of poles) {
        const distance = Math.max(Math.hypot(pole.x - x, pole.y - y), 40);
        const weight = (100 / distance) ** 4;
        sum += pole.charge * weight;
        total += Math.abs(pole.charge) * weight;
    }
    return total ? sum / total : 0;
}
