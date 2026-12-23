import { add, cross, normalize, subtract, type Vec3 } from "./vector";

const radians = (degrees: number) => (degrees * Math.PI) / 180;

type Hole = { at: Vec3; charge: number };

/** How big a black hole is. */
export const HOLE_RADIUS = 0.45;

/** The two black holes. */
const negative: Hole = { at: [-15, 6, -14], charge: -1 };
const positive: Hole = { at: [13, -5, 0], charge: 1 };
export const holes = [negative, positive];

export type Planet = { at: Vec3; charge: number; seconds: number; up: Vec3 };
export const PLANET_RADIUS = 1.4;
const ORBIT_RADIUS = 5;
/** The planets hang in rows, each row with a stop of its own. */
export const ROW = 3;
const ROW_GAP = 13.5;
const rows: { at: Vec3; around: number }[] = [
    { at: [-10, 12, 6], around: 12 },
    { at: [2, 12, 20], around: -14 },
];
/** Each has one orbit for all its moons. "charge" is its colour, and "up" what the moons turn around. */
export const planets: Planet[] = [
    { charge: -1, seconds: 80, up: normalize([0.1, 1, 0.05]) },
    { charge: -0.75, seconds: 65, up: normalize([-0.12, 1, 0.04]) },
    { charge: -0.5, seconds: 70, up: normalize([0.08, 1, -0.05]) },
    { charge: 0.5, seconds: 50, up: normalize([-0.08, 1, -0.05]) },
    { charge: 0.75, seconds: 70, up: normalize([0.03, 1, 0.05]) },
    { charge: 1, seconds: 60, up: normalize([-0.05, 1, 0.08]) },
].map((planet, i) => {
    const { at, around } = rows[Math.floor(i / ROW)];
    const along: Vec3 = [Math.cos(radians(around)), 0, -Math.sin(radians(around))];
    return { ...planet, at: add(at, along, ((i % ROW) - 1) * ROW_GAP) };
});

/** How strongly the lens magnifies: what is this far away is as tall as half the screen. */
export const focalLength = (aspect: number) => (aspect < 1 ? 1.15 : 1.6);

export type View = {
    from: Vec3;
    forward: Vec3;
    /** Tilt of the horizon, in radians. */
    roll: number;
};

type Stop = {
    section: string;
    /** What the camera hangs near, how far from it, and the angles around and above it. */
    near: { at: Vec3 };
    distance: number;
    around: number;
    above: number;
    /** Where that is on screen: 1 is the top, and as far to the right. */
    seenAt: [number, number];
    roll: number;
};

const stop = (
    section: string,
    near: { at: Vec3 },
    [distance, around, above]: Vec3,
    seenAt: [number, number],
    roll: number
): Stop => ({ section, near, distance, around, above, seenAt, roll });

/** Every place the camera stops at, in the order it flies to them. */
export const stops: Stop[] = [
    stop("Home", positive, [26, -66, -27], [0.3, -0.74], 0.15),
    stop("About", negative, [17, -20, 12], [0.05, -0.8], 0.1),
    // Both rows are seen at the same place, under a title that stays.
    ...rows.map((row) => stop("Technologies", row, [26, row.around, 43], [0.02, -0.24], 0)),
    stop("Experience", positive, [15, 32, 5], [1.35, 0.1], 0.08),
    stop("Experience", positive, [15, 88, -9], [-1.35, 0.2], -0.08),
    stop("Projects", positive, [19, 132, 10], [1.45, 0.6], 0.1),
    stop("Projects", negative, [23, 104, 8], [-1.45, -0.6], -0.08),
    stop("Projects", negative, [17, 62, -12], [1.45, 0.6], 0.06),
    stop("Projects", negative, [16, 18, 20], [-1.45, 0.6], -0.1),
    stop("Contact", positive, [45, -100, -7], [1.15, -0.5], 0.15),
];

export const sections = [...new Set(stops.map((each) => each.section))];
export const firstStop = (section: string) => stops.findIndex((each) => each.section === section);

/** Where the camera is and looks at a stop. */
export function viewAt(index: number, aspect: number): View {
    const { section, near, distance, around, above, seenAt, roll } = stops[index];
    // On narrow screens the camera looks at a row of planets from its end and higher up, so they are one above the other.
    const isSqueezed = section === "Technologies" && aspect < 1;
    const [turn, rise] = [radians(isSqueezed ? around + 90 : around), radians(isSqueezed ? 76 : above)];
    const out: Vec3 = [Math.cos(rise) * Math.sin(turn), Math.sin(rise), Math.cos(rise) * Math.cos(turn)];
    const toHole = add([0, 0, 0], out, -1);
    const right = normalize(cross(toHole, [0, 1, 0]));
    const up = cross(right, toHole);
    const focal = focalLength(aspect);
    // What is off to a side comes in as well.
    const [x, y] = isSqueezed ? [-0.03, -0.15] : [seenAt[0] * Math.min(1, aspect / 1.5), seenAt[1]];
    const forward = normalize(add(add(toHole, right, -x / focal), up, -y / focal));
    return { from: add(near.at, out, isSqueezed ? 40 : distance), forward, roll };
}

/** Slows the route down around each stop, so there is time to read, and hurries in between. */
export function lingering(progress: number): number {
    const from = Math.floor(progress);
    const t = progress - from;
    return from + t * t * t * (t * (t * 6 - 15) + 10);
}

/** Where the camera is anywhere on its route. */
export function viewBetween(place: number, aspect: number): View {
    const from = Math.floor(place);
    const t = place - from;
    const a = viewAt(from, aspect);
    if (!t) return a;
    const b = viewAt(from + 1, aspect);
    const mix = (x: Vec3, y: Vec3) => add(x, subtract(y, x), t);
    return {
        from: mix(a.from, b.from),
        forward: normalize(mix(a.forward, b.forward)),
        roll: a.roll + (b.roll - a.roll) * t,
    };
}

/** Where the camera comes from when the page opens. */
export const arrival: View = { from: [-48, -30, 35], forward: [0.82, 0.33, -0.47], roll: 0.6 };

/** The camera's right, up and forward for a direction and a tilt. */
export function lookAxes(forward: Vec3, roll: number): [Vec3, Vec3, Vec3] {
    const level = normalize(cross(forward, [0, 1, 0]));
    const above = cross(level, forward);
    const right = add(add([0, 0, 0], level, Math.cos(roll)), above, Math.sin(roll));
    return [right, cross(right, forward), forward];
}

/** A place on the orbit around a planet. */
export function orbitPoint({ at, up }: Planet, turn: number): Vec3 {
    const x = normalize(cross(up, [0, 0, 1]));
    return add(add(at, x, Math.cos(turn) * ORBIT_RADIUS), cross(x, up), Math.sin(turn) * ORBIT_RADIUS);
}
