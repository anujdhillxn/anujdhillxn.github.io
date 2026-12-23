import type { Camera } from "./camera";
import { add, cross, normalize, subtract, type Vec3 } from "./vector";
import { HOLE_RADIUS, holes, PLANET_RADIUS } from "./world";

const LINES = 18;
const MAX_STEPS = 340;
/** A planet's charge next to a hole's, and how many lines it has of its own. */
const PLANET_CHARGE = 0.16;
const PLANET_LINES = 4;
/** On small screens only one line in this many is drawn, and the planets have none of their own. */
const SPARSE = 3;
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

/** Follows the field from a point. Runs thousands of steps a frame, so it works on plain numbers. */
function trace(camera: Camera, ray: CursorRay, bodies: ChargedBody[], start: Vec3, sign: number) {
    const points = [start];
    let [x, y, z] = start;
    let [headingX, headingY, headingZ] = [0, 0, 0];
    const [eyeX, eyeY, eyeZ] = camera.position;
    const [towardX, towardY, towardZ] = ray.toward;
    for (let i = 0; i < MAX_STEPS; i++) {
        let [fieldX, fieldY, fieldZ] = [0, 0, 0];
        // Long strides in the open, short ones where the line turns.
        let stride = 1.4;
        for (const { at, charge } of holes) {
            const [dx, dy, dz] = [x - at[0], y - at[1], z - at[2]];
            const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
            if (charge * sign < 0 && distance < HOLE_RADIUS) return { points, end: "hole" };
            const pull = charge / distance ** 3;
            fieldX += dx * pull;
            fieldY += dy * pull;
            fieldZ += dz * pull;
            stride = Math.min(stride, distance * 0.1);
        }
        for (const { at, charge, shown } of bodies) {
            const [dx, dy, dz] = [x - at[0], y - at[1], z - at[2]];
            const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
            if (charge * sign < 0 && distance < PLANET_CORE) return { points, end: "planet" };
            const pull = (charge * PLANET_CHARGE * shown) / distance ** 3;
            fieldX += dx * pull;
            fieldY += dy * pull;
            fieldZ += dz * pull;
            stride = Math.min(stride, distance * 0.2);
        }
        const depth = (x - eyeX) * towardX + (y - eyeY) * towardY + (z - eyeZ) * towardZ;
        if (ray.charge && depth > 1) {
            // How far the ray under the cursor passes, sized as if everything were equally far away.
            const scale = CURSOR_DEPTH / depth;
            const dx = (x - eyeX - towardX * depth) * scale;
            const dy = (y - eyeY - towardY * depth) * scale;
            const dz = (z - eyeZ - towardZ * depth) * scale;
            const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
            // A cursor of the opposite charge catches the line.
            if (ray.charge * sign < -0.3 && distance < 0.35) return { points, end: "cursor" };
            stride = Math.min(stride, Math.max(0.12, distance * 0.2) * Math.max(0.3, depth / CURSOR_DEPTH));
            const pull = (ray.charge * CURSOR_PULL * Math.exp(-((distance / CURSOR_REACH) ** 2))) / (distance + 0.2);
            fieldX += (dx * pull) / (distance + 0.01);
            fieldY += (dy * pull) / (distance + 0.01);
            fieldZ += (dz * pull) / (distance + 0.01);
        }
        const size = Math.sqrt(fieldX * fieldX + fieldY * fieldY + fieldZ * fieldZ) || 1;
        const [nextX, nextY, nextZ] = [fieldX / size, fieldY / size, fieldZ / size];
        if (i && headingX * nextX + headingY * nextY + headingZ * nextZ < 0.985) stride *= 0.35;
        [headingX, headingY, headingZ] = [nextX, nextY, nextZ];
        x += nextX * stride * sign;
        y += nextY * stride * sign;
        z += nextZ * stride * sign;
        points.push([x, y, z]);
    }
    return { points, end: "space" };
}

let traced: { from: number[]; lines: FieldLine[] } | null = null;

/** Every line of the field between the holes and the planets, as the cursor bends it right now. */
export function fieldLines(camera: Camera, ray: CursorRay, bodies: ChargedBody[], isSparse: boolean): FieldLine[] {
    // The camera only matters for where the cursor is, so without a charge the lines keep while it flies.
    const cursor = ray.charge ? [ray.charge, ...ray.toward, ...camera.position] : [];
    const from = [Number(isSparse), ...bodies.flatMap(({ at, shown }) => [at[0], shown]), ...cursor];
    const isSame = traced?.from.length === from.length && from.every((part, i) => Math.abs(part - traced!.from[i]) < 5e-4);
    if (!isSame) traced = { from, lines: traceAll(camera, ray, bodies, isSparse) };
    return traced!.lines;
}

function traceAll(camera: Camera, ray: CursorRay, bodies: ChargedBody[], isSparse: boolean): FieldLine[] {
    const lines = headings.flatMap(({ leaving, arriving }, id) => {
        if (isSparse && id % SPARSE) return [];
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
    if (isSparse) return lines;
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
