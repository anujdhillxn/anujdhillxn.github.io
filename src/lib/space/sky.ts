import { chargeColor, type Palette } from "$lib/palette";
import { spreadOf, waveFront, waves } from "$lib/waves";
import type { Camera } from "./camera";
import { fieldLines, type CursorRay } from "./fieldLines";
import { add, length, subtract, type Vec3 } from "./vector";
import { system } from "./stage";
import { HOLE_RADIUS, holes, orbitPoint, planets } from "./world";

/** How many points of a line share a colour and a width. */
const PIECE = 3;
/** Sparks shoot down some of the lines: how many units a second, how long their tails are, and how often. */
const SPARK_EVERY = 6;
const SPARK_SPEED = 48;
const SPARK_TAIL = 7;
const SPARK_SECONDS = 4.5;
const SHADES = 24;

type Spot = { x: number; y: number; depth: number };

export type Sky = {
    camera: Camera;
    focal: number;
    ray: CursorRay;
    palette: Palette;
    now: number;
    isStill: boolean;
    /** Fewer lines, for small screens. */
    isSparse: boolean;
};

const faded = (color: string, alpha: number) => color.replaceAll(",", "").replace(")", ` / ${alpha})`);

/** Pushes a spot along with the waves passing it. */
const shaken = (spot: Spot, now: number): Spot => {
    let { x, y } = spot;
    for (const wave of waves) {
        const [dx, dy] = [spot.x - wave.x, spot.y - wave.y];
        const distance = Math.hypot(dx, dy) || 1;
        const kick = waveFront(wave, distance, now) * 34;
        x += (dx / distance) * kick;
        y += (dy / distance) * kick;
    }
    return { x, y, depth: spot.depth };
};

/** Draws the two black holes and the field between them. */
export function drawSky(ctx: CanvasRenderingContext2D, sky: Sky) {
    const { camera, focal, ray, palette, now, isStill, isSparse } = sky;
    const half = innerHeight / 2;
    const see = (point: Vec3): Spot | null => {
        const [x, y, depth] = camera.toView(subtract(point, camera.position));
        if (depth < 0.6) return null;
        return { x: innerWidth / 2 + (x * focal * half) / depth, y: half - (y * focal * half) / depth, depth };
    };
    const shades = Array.from({ length: SHADES + 1 }, (_, i) => chargeColor(palette, (i / SHADES) * 2 - 1));
    ctx.clearRect(0, 0, innerWidth, innerHeight);

    const seenHoles = holes
        .map((hole) => ({ ...hole, spot: see(hole.at), far: length(subtract(hole.at, camera.position)) }))
        .sort((a, b) => b.far - a.far);
    for (const { charge, spot } of seenHoles) {
        if (!spot) continue;
        const reach = innerHeight * 0.5;
        const glow = ctx.createRadialGradient(spot.x, spot.y, 0, spot.x, spot.y, reach);
        const color = charge > 0 ? palette.positive : palette.negative;
        glow.addColorStop(0, faded(color, palette.dark ? 0.16 : 0.12));
        glow.addColorStop(1, faded(color, 0));
        ctx.globalAlpha = 1;
        ctx.fillStyle = glow;
        ctx.fillRect(spot.x - reach, spot.y - reach, reach * 2, reach * 2);
    }

    // Nearer lines are thicker and clearer.
    const closeness = (depth: number) => Math.min(1.6, 15 / depth);
    // Pieces that look alike are drawn in one go, as each stroke costs.
    const strokes = new Map<number, { path: Path2D; shade: number; close: number; fade: number }>();
    const addPiece = (spots: Spot[], shade: number, fade: number) => {
        const [close, clear] = [Math.round(closeness(spots[0].depth) * 8), Math.round(fade * 8)];
        if (!clear) return;
        const key = (shade * 16 + close) * 16 + clear;
        let stroke = strokes.get(key);
        if (!stroke) strokes.set(key, (stroke = { path: new Path2D(), shade, close: close / 8, fade: clear / 8 }));
        stroke.path.moveTo(spots[0].x, spots[0].y);
        for (const { x, y } of spots) stroke.path.lineTo(x, y);
    };
    const sparks: { from: Spot; to: Spot; shade: number; heat: number }[] = [];
    const charges = planets
        .map(({ at, charge }, i) => ({ at, charge, shown: system.shown[i] }))
        .filter(({ shown }) => shown > 0.01);
    for (const { id, points, openEnd, shown } of fieldLines(camera, ray, charges, isSparse)) {
        const spots = points.map((point) => {
            const spot = see(point);
            return spot && shaken(spot, now);
        });
        const shadeAt = (i: number) => {
            const [toNegative, toPositive] = holes.map((hole) => length(subtract(points[i], hole.at)));
            return Math.round((toNegative / (toNegative + toPositive)) * SHADES);
        };
        // A line that goes off into space thins out rather than stops.
        const fadeAt = (i: number) => {
            if (!openEnd) return shown;
            const left = openEnd === "end" ? points.length - i : i;
            return Math.min(1, left / (points.length * 0.4)) * shown;
        };
        for (let i = 0; i < points.length - 1; i += PIECE) {
            const run = spots.slice(i, i + PIECE + 1);
            if (run.every((spot) => spot !== null)) {
                addPiece(run as Spot[], shadeAt(i), fadeAt(i));
            }
        }
        if (id % SPARK_EVERY || isStill) continue;
        // By distance rather than by point, as points crowd together near the holes.
        const head = ((now / 1000 + id * 1.37) % SPARK_SECONDS) * SPARK_SPEED;
        let along = 0;
        for (let i = 0; i < points.length - 1 && along < head; i++) {
            along += length(subtract(points[i + 1], points[i]));
            const heat = 1 - (head - along) / SPARK_TAIL;
            const [from, to] = [spots[i], spots[i + 1]];
            if (heat <= 0 || heat > 1 || !from || !to) continue;
            sparks.push({ from, to, shade: shadeAt(i), heat: heat * fadeAt(i) });
        }
    }

    ctx.lineJoin = "round";
    for (const { path, shade, close, fade } of strokes.values()) {
        ctx.globalAlpha = Math.min(0.6, 0.12 + close * 0.26) * fade;
        ctx.lineWidth = 0.7 + close * 0.6;
        ctx.strokeStyle = shades[shade];
        ctx.stroke(path);
    }
    ctx.lineCap = "round";
    for (const { from, to, shade, heat } of sparks) {
        ctx.globalAlpha = heat * 0.9;
        ctx.lineWidth = (0.8 + closeness(to.depth) * 1.5) * heat;
        ctx.strokeStyle = shades[shade];
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.stroke();
    }
    ctx.lineCap = "butt";

    for (const [i, planet] of planets.entries()) {
        const shown = system.shown[i];
        if (shown < 0.01) continue;
        const spots = Array.from({ length: 97 }, (_, i) => see(orbitPoint(planet, (i / 96) * Math.PI * 2)));
        ctx.strokeStyle = shades[Math.round(((planet.charge + 1) / 2) * SHADES)];
        ctx.lineWidth = 1.2;
        for (let j = 1; j < spots.length; j++) {
            const [from, to] = [spots[j - 1], spots[j]];
            if (!from || !to) continue;
            ctx.globalAlpha = Math.min(0.55, 9 / to.depth) * shown;
            ctx.beginPath();
            ctx.moveTo(from.x, from.y);
            ctx.lineTo(to.x, to.y);
            ctx.stroke();
        }
    }

    // Over the lines, so a hole's face is always clean.
    for (const { charge, spot } of seenHoles) {
        if (!spot) continue;
        const color = charge > 0 ? palette.positive : palette.negative;
        const radius = (HOLE_RADIUS * focal * half) / spot.depth;
        const beat = isStill ? 0 : Math.sin(now / 700 + charge);
        const circle = (size: number) => {
            ctx.beginPath();
            ctx.arc(spot.x, spot.y, size, 0, Math.PI * 2);
        };
        ctx.globalAlpha = 1;
        ctx.fillStyle = palette.dark ? "#000" : "#fff";
        circle(radius);
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(1.5, radius * 0.045);
        ctx.stroke();
        ctx.globalAlpha = 0.35;
        ctx.lineWidth = 1;
        circle(radius * (1.32 + beat * 0.07));
        ctx.stroke();
    }
    for (const wave of isStill ? [] : waves) {
        const spread = spreadOf(wave, now);
        if (!spread) continue;
        const { age, radius } = spread;
        ctx.strokeStyle = wave.charge > 0 ? palette.positive : wave.charge < 0 ? palette.negative : palette.text;
        ctx.globalAlpha = (1 - age) * 0.5;
        ctx.lineWidth = 2 * (1 - age);
        ctx.beginPath();
        ctx.arc(wave.x, wave.y, radius, 0, Math.PI * 2);
        ctx.stroke();
    }
    ctx.globalAlpha = 1;
}

/** The way a spot on screen points, from the camera into space. */
export function towards(camera: Camera, focal: number, x: number, y: number): Vec3 {
    const [right, up, forward] = camera.axes;
    const half = innerHeight / 2;
    const ray = add(add(add([0, 0, 0], forward, focal), right, (x - innerWidth / 2) / half), up, (half - y) / half);
    return ray.map((part) => part / length(ray)) as Vec3;
}
