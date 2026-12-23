const POINTS = 64;
const TAU = Math.PI * 2;
/** How firmly the skin springs back, how soon it settles, and how much each point drags its neighbours along. */
const SPRING = 60;
const DAMPING = 5;
const TENSION = 400;

/** Something that acts on a planet: how far away, in the planet's radii, which way, and how hard it pulls or pushes. */
export type Pull = { x: number; y: number; force: number };

/** The skin of a planet of charged liquid: it never sits quite still, and stretches, dents and ripples. */
export class Outline {
    private offsets = new Float32Array(POINTS);
    private speeds = new Float32Array(POINTS);

    /** "seed" sets it apart from other planets. */
    constructor(private seed: number) {
        this.settle();
    }

    /** At rest, at some moment. */
    settle(time = 0) {
        this.offsets.forEach((_, i) => (this.offsets[i] = this.rest((i / POINTS) * TAU, time)));
    }

    update(time: number, seconds: number, pull: Pull, ripples: Pull[]) {
        const toward = Math.atan2(pull.y, pull.x);
        const before = this.offsets.slice();
        for (let i = 0; i < POINTS; i++) {
            const angle = (i / POINTS) * TAU;
            const facing = Math.cos(angle - toward);
            // Drawn out to a tip when pulled, and pressed flat when pushed, while what it holds stays the same.
            const reach =
                pull.force > 0
                    ? pull.force * (0.8 * Math.exp(5 * (facing - 1)) - 0.13)
                    : pull.force * (0.62 * Math.exp(1.8 * (facing - 1)) - 0.22);
            const beside = before[(i + 1) % POINTS] + before[(i + POINTS - 1) % POINTS] - 2 * before[i];
            const force = SPRING * (this.rest(angle, time) + reach - before[i]) + TENSION * beside;
            this.speeds[i] += (force - DAMPING * this.speeds[i]) * seconds;
            for (const { x, y, force } of ripples) {
                this.speeds[i] += force * Math.max(0, Math.cos(angle - Math.atan2(y, x))) * seconds;
            }
            this.offsets[i] = Math.min(0.58, Math.max(-0.5, before[i] + this.speeds[i] * seconds));
        }
    }

    /** How far out the skin is at an angle, where 1 is a perfect ball. */
    at(angle: number) {
        const place = ((angle / TAU + 1) % 1) * POINTS;
        const from = Math.floor(place);
        const [a, b] = [this.offsets[from % POINTS], this.offsets[(from + 1) % POINTS]];
        return 1 + a + (b - a) * (place - from);
    }

    private rest(angle: number, time: number) {
        const { seed } = this;
        return (
            0.06 * Math.sin(angle * 2 + time * 0.4 + seed) +
            0.045 * Math.sin(angle * 3 - time * 0.55 + seed * 2) +
            0.02 * Math.sin(angle * 5 + time * 0.9 + seed * 3)
        );
    }
}
