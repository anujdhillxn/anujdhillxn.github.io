import { add, dot, length, normalize, subtract, type Vec3 } from "./vector";
import { arrival, holes, lookAxes, type View } from "./world";

/** How quickly the camera flies: gently as it sets off, then ever faster. */
const SET_OFF = 3.5;
const CRUISE = 13;
const KEEP_AWAY = 3;

/** Goes after whichever view it is given, without ever starting or stopping suddenly. */
export class Glide {
    private state: number[];
    private speeds: number[];

    constructor(view: View) {
        this.state = flatten(view);
        this.speeds = this.state.map(() => 0);
    }

    get view(): View {
        const s = this.state;
        return { from: [s[0], s[1], s[2]], forward: normalize([s[3], s[4], s[5]]), roll: s[6] };
    }

    get isMoving(): boolean {
        return this.speeds.some((speed) => Math.abs(speed) > 0.02);
    }

    jumpTo(view: View) {
        this.state = flatten(view);
        this.speeds.fill(0);
    }

    update(view: View, seconds: number, pace: number) {
        const goal = flatten(view);
        this.state = this.state.map((value, i) => {
            const force = pace ** 2 * (goal[i] - value) - 2 * pace * this.speeds[i];
            this.speeds[i] += force * seconds;
            return value + this.speeds[i] * seconds;
        });
    }
}

/** Flies to whichever view it is given, and can be sent elsewhere halfway. */
export class Camera {
    private glide = new Glide(arrival);
    pace = SET_OFF;
    position: Vec3 = arrival.from;
    /** Right, up and forward. */
    axes = lookAxes(normalize(arrival.forward), arrival.roll);

    jumpTo(view: View) {
        this.glide.jumpTo(view);
        this.aim([0, 0]);
    }

    get isMoving(): boolean {
        return this.glide.isMoving;
    }

    /** Sets off for another view. */
    fly() {
        this.pace = SET_OFF;
    }

    /** Moves on by some seconds. "lean" is how far the cursor pulls the view to its side, from -1 to 1. */
    update(view: View, seconds: number, lean: [number, number]) {
        this.pace += (CRUISE - this.pace) * Math.min(1, seconds * 1.5);
        this.glide.update(view, seconds, this.pace);
        this.aim(lean);
    }

    private aim(lean: [number, number]) {
        const { from, forward, roll } = this.glide.view;
        let at = from;
        for (const hole of holes) {
            const gap = subtract(at, hole.at);
            const distance = length(gap);
            // Skims past a hole on its way rather than through it.
            if (distance < KEEP_AWAY) at = add(hole.at, normalize(gap), (KEEP_AWAY + distance) / 2);
        }
        const [right, up] = lookAxes(forward, roll);
        // Leaning moves the head to a side while the eyes stay on the page.
        this.position = add(add(at, right, lean[0]), up, lean[1] * 0.7);
        this.axes = lookAxes(normalize(add(add(forward, right, lean[0] * -0.09), up, lean[1] * -0.063)), roll);
    }

    /** A direction or offset as the camera sees it: to its right, up and forward. */
    toView(gap: Vec3): Vec3 {
        return this.axes.map((axis) => dot(gap, axis)) as Vec3;
    }

    /** Where a point is on screen, from -1 to 1 up and by the aspect across. Null when it's behind. */
    project(point: Vec3, focal: number): [number, number] | null {
        const [x, y, z] = this.toView(subtract(point, this.position));
        return z > 0.1 ? [(x * focal) / z, (y * focal) / z] : null;
    }
}

const flatten = (view: View) => [...view.from, ...view.forward, view.roll];
