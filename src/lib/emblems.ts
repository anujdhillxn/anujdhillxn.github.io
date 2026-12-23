import type { Point } from "./field";
import type { Palette } from "./palette";

/** What the visitor does to an emblem, in its canvas's own coordinates. */
export type Touch = {
    /** The cursor, with its charge: 0 has no pull. */
    cursor: Point & { charge: number };
    /** The last click on the emblem and the seconds since it, if there was one. */
    click: (Point & { age: number }) | null;
    /** The colour at a point: of the nearest pole, or opposite to the cursor where that is nearer. */
    tint: (x: number, y: number) => string;
};

type Draw = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    t: number,
    palette: Palette,
    touch: Touch
) => void;

/** On the canvas, with how far away it is and how much that shrinks it. */
type Seen = Point & { depth: number; scale: number };
type Model = (x: number, y: number, z: number) => Seen;
type Face = { corners: Seen[]; color: string; shade: number; alpha: number };

const TAU = Math.PI * 2;
const CLICK_SECONDS = 1.4;
const EYE = 3.6;
const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** How close the cursor is to a point, from 0 (far) to 1 (on it). */
const near = ({ cursor }: Touch, x: number, y: number, reach: number) =>
    Math.exp(-((Math.hypot(cursor.x - x, cursor.y - y) / reach) ** 2));

/** How strongly a click's shock wave is passing something `distance` away from it. */
const shock = ({ click }: Touch, distance: number) => {
    if (!click || click.age > CLICK_SECONDS) return 0;
    return Math.exp(-(((distance - click.age * 380) / 45) ** 2)) * (1 - click.age / CLICK_SECONDS);
};

/** Where a point with a charge ends up: pushed by a like cursor, pulled by an opposite one, thrown by a click. */
const displace = (touch: Touch, x: number, y: number, charge: number, strength: number): Point => {
    const { cursor, click } = touch;
    const dx = x - cursor.x;
    const dy = y - cursor.y;
    const distance = Math.hypot(dx, dy) || 1;
    const push = Math.max(cursor.charge * charge * strength * near(touch, x, y, 130), -distance * 0.8);
    let toX = x + (dx / distance) * push;
    let toY = y + (dy / distance) * push;
    if (click) {
        const away = Math.hypot(x - click.x, y - click.y) || 1;
        const kick = shock(touch, away) * 34;
        toX += ((x - click.x) / away) * kick;
        toY += ((y - click.y) / away) * kick;
    }
    return { x: toX, y: toY };
};

/** Looks at a model about 1 in radius, turned by some angles and leaning towards the cursor. */
const look = (w: number, h: number, touch: Touch, turn: number, tip: number): Model => {
    const lean = (at: number, size: number) => (Math.abs(at) > 4000 ? 0 : Math.max(-1, Math.min(1, at / size - 0.5)));
    const yaw = turn + lean(touch.cursor.x, w) * 0.5;
    const pitch = tip + lean(touch.cursor.y, h) * 0.35;
    const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
    const size = Math.min(w, h) * 0.4;
    return (x, y, z) => {
        const acrossX = x * cy + z * sy;
        const acrossZ = z * cy - x * sy;
        const depth = acrossZ * cp + y * sp;
        const scale = EYE / (EYE - depth);
        return { x: w / 2 + acrossX * size * scale, y: h / 2 - (y * cp - acrossZ * sp) * size * scale, depth, scale };
    };
};

/** The faces of a box, from its corner with the lowest numbers and its size. */
const box = (model: Model, [x, y, z]: number[], [a, b, c]: number[], turn: number, color: string, alpha = 1): Face[] => {
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
    // Turned around the model's upright axis.
    const at = (i: number, j: number, k: number) => {
        const [px, pz] = [x + a * i, z + c * k];
        return model(px * cos + pz * sin, y + b * j, pz * cos - px * sin);
    };
    const face = (points: number[][], shade: number) => ({
        corners: points.map(([i, j, k]) => at(i, j, k)),
        color,
        shade,
        alpha,
    });
    return [
        face([[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]], 0),
        face([[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], 0.22),
        face([[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], 0.4),
        face([[1, 0, 0], [1, 0, 1], [1, 1, 1], [1, 1, 0]], 0.5),
        face([[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], 0.5),
    ];
};

/** Fills faces from the furthest to the nearest, darker the more they turn from the light. */
const fillFaces = (ctx: CanvasRenderingContext2D, faces: Face[]) => {
    const depth = ({ corners }: Face) => corners.reduce((sum, corner) => sum + corner.depth, 0) / corners.length;
    for (const { corners, color, shade, alpha } of faces.sort((a, b) => depth(a) - depth(b))) {
        ctx.beginPath();
        for (const corner of corners) ctx.lineTo(corner.x, corner.y);
        ctx.closePath();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        ctx.fill();
        ctx.globalAlpha = alpha * shade;
        ctx.fillStyle = "#000";
        ctx.fill();
    }
};

const disc = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
};

const heart = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number) => {
    ctx.beginPath();
    ctx.moveTo(x, y + s);
    ctx.bezierCurveTo(x - s * 2, y - s * 0.3, x - s * 0.9, y - s * 1.5, x, y - s * 0.5);
    ctx.bezierCurveTo(x + s * 0.9, y - s * 1.5, x + s * 2, y - s * 0.3, x, y + s);
    ctx.fill();
};

/** A comment: a speech bubble with three dots cut out of it. */
const bubble = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number) => {
    ctx.beginPath();
    ctx.roundRect(x - s * 1.25, y - s * 1.05, s * 2.5, s * 1.75, s * 0.55);
    for (const dot of [-0.62, 0, 0.62]) {
        ctx.moveTo(x + (dot + 0.19) * s, y - s * 0.18);
        ctx.arc(x + dot * s, y - s * 0.18, s * 0.19, 0, TAU);
    }
    ctx.fill("evenodd");
    ctx.beginPath();
    ctx.moveTo(x - s * 0.75, y + s * 0.68);
    ctx.lineTo(x - s * 0.8, y + s * 1.25);
    ctx.lineTo(x - s * 0.05, y + s * 0.68);
    ctx.fill();
};

/** The dot as a small sun, speaking in rings that turn around it: they take the charge the cursor pulls in. */
const saambha: Draw = (ctx, w, h, t, _, touch) => {
    const { cursor, tint } = touch;
    const [cx, cy] = [w / 2, h / 2];
    const model = look(w, h, touch, t * 0.16, 0.35);
    const heard = near(touch, cx, cy, 190);
    const loud = 0.55 + 0.45 * Math.sin(t * 1.7) * Math.sin(t * 0.6) + heard * 0.7;
    const opposite = cursor.charge > 0 ? -1 : 1;
    const pieces: { a: Point; b: Point; depth: number }[] = [];
    const STEPS = 90;
    for (let ring = 0; ring < 5; ring++) {
        const [slope, swing] = [ring * 0.63 + t * 0.12, ring * 1.26];
        const points = Array.from({ length: STEPS + 1 }, (_, i) => {
            const a = (i / STEPS) * TAU;
            const wobble = Math.sin(a * 5 + t * 2.4 + ring) * 0.6 + Math.sin(a * 9 - t * 3.1 + ring * 2) * 0.4;
            const r = 0.56 + ring * 0.115 + wobble * 0.055 * loud;
            const [x, y, z] = [Math.cos(a) * r, Math.sin(a) * r * Math.sin(slope), Math.sin(a) * r * Math.cos(slope)];
            const seen = model(x * Math.cos(swing) + z * Math.sin(swing), y, z * Math.cos(swing) - x * Math.sin(swing));
            return { ...displace(touch, seen.x, seen.y, opposite, 22 + ring * 9), depth: seen.depth };
        });
        for (let i = 0; i < STEPS; i++) pieces.push({ a: points[i], b: points[i + 1], depth: points[i].depth });
    }
    const drawRings = (isFront: boolean) => {
        ctx.lineCap = "round";
        for (const { a, b, depth } of pieces) {
            if (depth > 0 !== isFront) continue;
            const close = clamp((depth + 1) / 2);
            ctx.strokeStyle = tint(a.x, a.y);
            ctx.globalAlpha = 0.18 + close * 0.72;
            ctx.lineWidth = 1 + close * 2.4;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
        }
    };

    drawRings(false);
    const away = Math.hypot(cursor.x - cx, cursor.y - cy) || 1;
    const lean = Math.min(away * 0.1, 9) * heard;
    const [x, y] = [cx + ((cursor.x - cx) / away) * lean, cy + ((cursor.y - cy) / away) * lean];
    const radius = Math.min(w, h) * (0.085 + loud * 0.022);
    const round = ctx.createRadialGradient(x - radius * 0.35, y - radius * 0.4, radius * 0.1, x, y, radius);
    round.addColorStop(0, "#fff");
    round.addColorStop(0.55, "#c9c9d2");
    round.addColorStop(1, "#5a5a68");
    ctx.globalAlpha = 1;
    ctx.fillStyle = round;
    disc(ctx, x, y, radius);
    drawRings(true);
};

/** A day of screen time as a ring of hours, red past the limit: a positive cursor raises the hours near it, a negative one cuts them. */
const lucive: Draw = (ctx, w, h, t, { positive, negative, text }, touch) => {
    const { cursor, click } = touch;
    const model = look(w, h, touch, t * 0.13, 0.62);
    const HOURS = 24;
    const FLOOR = -0.4;
    const LIMIT = 0.5;
    const faces: Face[] = [];
    for (let i = 0; i < HOURS; i++) {
        const turn = (i / HOURS) * TAU;
        const foot = model(Math.sin(turn) * 0.85, 0, Math.cos(turn) * 0.85);
        const day = Math.exp(-((i - 13) ** 2) / 22) * 0.45 + Math.exp(-((i - 21) ** 2) / 7) * 0.75;
        const pull = cursor.charge * near(touch, foot.x, foot.y, 90);
        const wave = click ? shock(touch, Math.hypot(click.x - foot.x, click.y - foot.y)) * 0.4 : 0;
        const value = clamp(day + 0.05 * Math.sin(t * 1.4 + i * 1.7) + 0.08 + pull * 0.45 + wave);
        const size = [0.15, Math.min(value, LIMIT), 0.17];
        faces.push(...box(model, [-0.075, FLOOR, 0.76], size, turn, negative));
        if (value <= LIMIT) continue;
        const over = [0.15, value - LIMIT, 0.17];
        faces.push(...box(model, [-0.075, FLOOR + LIMIT + 0.02, 0.76], over, turn, positive));
    }
    const ring = (radius: number, y: number, alpha: number) => {
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        for (let i = 0; i <= 72; i++) {
            const a = (i / 72) * TAU;
            const p = model(Math.sin(a) * radius, y, Math.cos(a) * radius);
            ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
    };
    ctx.strokeStyle = text;
    ctx.lineWidth = 1;
    ring(1.05, FLOOR, 0.3);
    ring(0.62, FLOOR, 0.2);
    fillFaces(ctx, faces);
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.lineDashOffset = -t * 14;
    ring(0.98, FLOOR + LIMIT, 0.55);
    ctx.setLineDash([]);
};

/** Sample tests running one after another, one of them failing: a click runs them again, and the cursor bends them. */
const agnocpeed: Draw = (ctx, w, h, t, { positive, negative, text }, touch) => {
    const rows = 5;
    const gap = (h * 0.8) / rows;
    const run = ((touch.click?.age ?? t) * 1.3) % (rows + 3);
    const bent = (left: number, right: number, y: number, charge: number) => {
        ctx.beginPath();
        for (let i = 0; i <= 40; i++) {
            const p = displace(touch, left + ((right - left) * i) / 40, y, charge, 30);
            ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
    };
    ctx.lineCap = ctx.lineJoin = "round";
    for (let i = 0; i < rows; i++) {
        const failed = i === 3;
        const charge = failed ? 1 : -1;
        const y = h * 0.1 + gap * (i + 0.5);
        const done = clamp(run - i);
        const left = w * 0.2;
        const length = w * (0.42 + 0.2 * Math.abs(Math.sin(i * 2.3)));
        ctx.lineWidth = 6;
        ctx.globalAlpha = 0.16;
        ctx.strokeStyle = text;
        bent(left, left + length, y, charge);
        if (!done) continue;
        ctx.globalAlpha = 0.95;
        ctx.strokeStyle = ctx.fillStyle = ctx.shadowColor = failed ? positive : negative;
        ctx.shadowBlur = done < 1 ? 16 : 0;
        bent(left, left + length * done, y, charge);
        ctx.shadowBlur = 0;
        if (done < 1) continue;

        // The verdict lands with a burst.
        const since = run - i - 1;
        const mark = displace(touch, w * 0.11, y, charge, 24);
        const pop = 1 + 0.9 * Math.exp(-since * 6);
        if (since < 0.7) {
            for (let k = 0; k < 9; k++) {
                const a = (k / 9) * TAU;
                const r = 12 + since * 48;
                ctx.globalAlpha = 1 - since / 0.7;
                disc(ctx, mark.x + Math.cos(a) * r, mark.y + Math.sin(a) * r, 2.6 * (1 - since));
            }
        }
        ctx.globalAlpha = 0.95;
        ctx.lineWidth = 3;
        ctx.beginPath();
        const points = failed ? [[-6, -6], [6, 6], null, [6, -6], [-6, 6]] : [[-7, 0], [-2, 6], [8, -6]];
        points.forEach((point, k) => {
            if (!point) return;
            const [x, dy] = [mark.x + point[0] * pop, mark.y + point[1] * pop];
            if (!k || !points[k - 1]) ctx.moveTo(x, dy);
            else ctx.lineTo(x, dy);
        });
        ctx.stroke();
    }
};

/** A feed wrapped around a drum: likes are positive and comments negative, so the cursor draws one kind out and presses the other in. */
const igbot: Draw = (ctx, w, h, t, { positive, negative }, touch) => {
    const model = look(w, h, touch, 0, 0.28);
    const COLUMNS = 12;
    const ROWS = 4;
    const posts: { face: Face; isLike: boolean; icon: (Point & { size: number; facing: number }) | null }[] = [];
    for (let c = 0; c < COLUMNS; c++) {
        for (let r = 0; r < ROWS; r++) {
            const turn = (c / COLUMNS) * TAU + t * (r % 2 ? 0.16 : 0.24);
            const y = 0.69 - r * 0.38;
            const rest = model(Math.sin(turn) * 0.92, y, Math.cos(turn) * 0.92);
            const facing = clamp(Math.cos(turn));
            const isLike = (c + r) % 2 === 0;
            const charge = isLike ? 1 : -1;
            // Only the side towards you feels the cursor: an opposite charge comes out to it, the same one sinks in.
            const pull = -touch.cursor.charge * charge * near(touch, rest.x, rest.y, 120) * facing;
            const radius = 0.92 + pull * 0.3;
            const moved = facing ? displace(touch, rest.x, rest.y, charge, 34 * facing) : rest;
            const [dx, dy] = [moved.x - rest.x, moved.y - rest.y];
            const size = 1 + pull * 0.2;
            const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => {
                const a = turn + i * 0.225 * size;
                const p = model(Math.sin(a) * radius, y + j * 0.16 * size, Math.cos(a) * radius);
                return { ...p, x: p.x + dx, y: p.y + dy };
            });
            const middle = model(Math.sin(turn) * radius, y, Math.cos(turn) * radius);
            posts.push({
                face: {
                    corners,
                    color: isLike ? positive : negative,
                    shade: 0.45 * (1 - facing),
                    alpha: rest.depth > 0 ? 0.62 + pull * 0.3 : 0.16,
                },
                isLike,
                icon:
                    facing > 0.15
                        ? { x: middle.x + dx, y: middle.y + dy, size: 0.028 * Math.min(w, h) * middle.scale * size, facing }
                        : null,
            });
        }
    }
    posts.sort((a, b) => a.face.corners[0].depth - b.face.corners[0].depth);
    for (const { face, isLike, icon } of posts) {
        fillFaces(ctx, [face]);
        if (!icon) continue;
        ctx.save();
        ctx.translate(icon.x, icon.y);
        // Narrower as the post turns away.
        ctx.scale(icon.facing, 1);
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#fff";
        (isLike ? heart : bubble)(ctx, 0, 0, icon.size);
        ctx.restore();
    }

    // A click sends up what the cursor's own charge stands for.
    const { click, cursor } = touch;
    if (!click || click.age > CLICK_SECONDS) return;
    const age = click.age / CLICK_SECONDS;
    const isNegative = cursor.charge < -0.3;
    ctx.fillStyle = isNegative ? negative : positive;
    for (let i = 0; i < 14; i++) {
        const spread = Math.sin(i * 2.7) * 90 * age + Math.sin(age * 7 + i) * 8;
        ctx.globalAlpha = 1 - age;
        const send = isNegative ? bubble : heart;
        send(ctx, click.x + spread, click.y - age * (70 + ((i * 37) % 80)), 5 + (i % 4) * 2.5);
    }
};

/** What each project looks like in motion, by its id. */
export const emblems: Record<string, Draw> = { saambha, lucive, agnocpeed, igbot };
