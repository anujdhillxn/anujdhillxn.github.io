import type { Camera } from "./camera";
import { add, cross, dot, length, normalize, subtract, type Vec3 } from "./vector";
import { HOLE_RADIUS, holes, PLANET_RADIUS } from "./world";

const LINES = 18;
const MAX_STEPS = 340;
/** A planet's charge next to a hole's, and how many lines it has of its own. */
const PLANET_CHARGE = 0.16;
const PLANET_LINES = 4;
/** Where the lines end: well inside, so they still meet the planet when it is dented. */
const PLANET_CORE = PLANET_RADIUS * 0.45;
/** How strongly the cursor bends the lines, and how far from it, in the units of the world. */
const CURSOR_PULL = 0.075;
const CURSOR_REACH = 8;
const CURSOR_DEPTH = 20;

/** The cursor as a charge on everything behind it: the way it points, and its charge. */
export type CursorRay = { toward: Vec3; charge: number };
/** A planet, and how much of it shows, from 0 to 1. */
export type ChargedBody = { at: Vec3; charge: number; shown: number };
/** From the positive end to the negative one. */
export type FieldLine = {
    id: number;
    points: Vec3[];
    /** Which of its ends is lost in space, if one is. */
    openEnd: "start" | "end" | null;
    /** How much of it shows, from 0 to 1. */
    shown: number;
};

const [negative, positive] = holes;
const axis = normalize(subtract(negative.at, positive.at));
const side = normalize(cross(axis, [0, 1, 0]));
const top = cross(side, axis);

/** Which way each line leaves the positive hole, and reaches the negative one: they mirror each other. */
const headings = Array.from({ length: LINES }, (_, i) => {
    const around = i * 2.39996;
    const open = 0.3 + 2 * (i / LINES);
    const out = add(add([0, 0, 0], side, Math.cos(around)), top, Math.sin(around));
    const along = (sign: number) => add(add([0, 0, 0], axis, Math.cos(open) * sign), out, Math.sin(open));
    return { leaving: along(1), arriving: along(-1) };
});

/** From the ray under the cursor to a point, sized as if everything were equally far away. */
const fromCursor = (camera: Camera, ray: CursorRay, at: Vec3): Vec3 | null => {
    const gap = subtract(at, camera.position);
    const depth = dot(gap, ray.toward);
    if (depth < 1) return null;
    const off = add(gap, ray.toward, -depth);
    return add([0, 0, 0], off, CURSOR_DEPTH / depth);
};

function trace(camera: Camera, ray: CursorRay, bodies: ChargedBody[], start: Vec3, sign: number) {
    const points = [start];
    let at = start;
    let heading: Vec3 | null = null;
    for (let i = 0; i < MAX_STEPS; i++) {
        let field: Vec3 = [0, 0, 0];
        // Long strides in the open, short ones where the line turns.
        let stride = 1.4;
        for (const hole of holes) {
            const gap = subtract(at, hole.at);
            const distance = length(gap);
            if (hole.charge * sign < 0 && distance < HOLE_RADIUS) return { points, end: "hole" };
            field = add(field, gap, hole.charge / distance ** 3);
            stride = Math.min(stride, distance * 0.1);
        }
        for (const { at: center, charge, shown } of bodies) {
            const gap = subtract(at, center);
            const distance = length(gap);
            if (charge * sign < 0 && distance < PLANET_CORE) return { points, end: "planet" };
            field = add(field, gap, (charge * PLANET_CHARGE * shown) / distance ** 3);
            stride = Math.min(stride, distance * 0.2);
        }
        const off = ray.charge ? fromCursor(camera, ray, at) : null;
        if (off) {
            const distance = length(off);
            // A cursor of the opposite charge catches the line.
            if (ray.charge * sign < -0.3 && distance < 0.35) return { points, end: "cursor" };
            const depth = dot(subtract(at, camera.position), ray.toward);
            stride = Math.min(stride, Math.max(0.12, distance * 0.2) * Math.max(0.3, depth / CURSOR_DEPTH));
            const pull = (ray.charge * CURSOR_PULL * Math.exp(-((distance / CURSOR_REACH) ** 2))) / (distance + 0.2);
            field = add(field, off, pull / (distance + 0.01));
        }
        const next = normalize(field);
        if (heading && dot(heading, next) < 0.985) stride *= 0.35;
        heading = next;
        at = add(at, next, stride * sign);
        points.push(at);
    }
    return { points, end: "space" };
}

/** Every line of the field between the holes and the planets, as the cursor bends it right now. */
export function fieldLines(camera: Camera, ray: CursorRay, bodies: ChargedBody[]): FieldLine[] {
    const lines = headings.flatMap(({ leaving, arriving }, id) => {
        const out = trace(camera, ray, bodies, add(positive.at, leaving, HOLE_RADIUS), 1);
        const lines: FieldLine[] = [{ id, points: out.points, openEnd: out.end === "space" ? "end" : null, shown: 1 }];
        // Where the cursor or a planet breaks a line, the negative hole's half of it is drawn as well.
        const back = trace(camera, ray, bodies, add(negative.at, arriving, HOLE_RADIUS), -1);
        if (back.end !== "hole") {
            const openEnd = back.end === "space" ? "start" : null;
            lines.push({ id: id + LINES, points: back.points.reverse(), openEnd, shown: 1 });
        }
        return lines;
    });
    const own = bodies.flatMap(({ at, charge, shown }, i) =>
        Array.from({ length: PLANET_LINES }, (_, j): FieldLine => {
            const around = (j / PLANET_LINES) * Math.PI * 2 + i;
            const out: Vec3 = normalize([Math.cos(around), 0.5 * Math.sin(j * 2.4), Math.sin(around)]);
            const { points, end } = trace(camera, ray, bodies, add(at, out, PLANET_CORE), Math.sign(charge));
            const id = LINES * 2 + i * PLANET_LINES + j;
            if (charge > 0) return { id, points, openEnd: end === "space" ? "end" : null, shown };
            return { id, points: points.reverse(), openEnd: end === "space" ? "start" : null, shown };
        })
    );
    return [...lines, ...own];
}
