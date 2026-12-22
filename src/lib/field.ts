export type Point = { x: number; y: number };
export type Pole = Point & { charge: number };

const STEP = 12;
const MAX_STEPS = 260;
const CAPTURE = 13;

/** The direction of the field at a point, for charges in a plane (so each falls off as 1/r). */
function direction(poles: Pole[], x: number, y: number): Point {
    let ex = 0;
    let ey = 0;
    for (const pole of poles) {
        const dx = x - pole.x;
        const dy = y - pole.y;
        const r2 = dx * dx + dy * dy + 1;
        ex += (pole.charge * dx) / r2;
        ey += (pole.charge * dy) / r2;
    }
    const size = Math.hypot(ex, ey) || 1;
    return { x: ex / size, y: ey / size };
}

/** Follows the field line leaving `from` at `angle`, until another pole takes it or it is far off screen. */
export function traceLine(
    poles: Pole[],
    from: Pole,
    angle: number,
    width: number,
    height: number
): { points: Point[]; end: Pole | null } {
    const sign = Math.sign(from.charge);
    const margin = 500;
    let x = from.x + Math.cos(angle) * CAPTURE;
    let y = from.y + Math.sin(angle) * CAPTURE;
    const points = [{ x, y }];
    for (let i = 0; i < MAX_STEPS; i++) {
        const a = direction(poles, x, y);
        const b = direction(poles, x + (a.x * sign * STEP) / 2, y + (a.y * sign * STEP) / 2);
        x += b.x * sign * STEP;
        y += b.y * sign * STEP;
        points.push({ x, y });
        if (x < -margin || y < -margin || x > width + margin || y > height + margin) break;
        for (const pole of poles) {
            if (pole.charge * sign < 0 && Math.hypot(pole.x - x, pole.y - y) < CAPTURE) {
                return { points, end: pole };
            }
        }
    }
    return { points, end: null };
}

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
