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

const TAU = Math.PI * 2;
const CLICK_SECONDS = 1.4;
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

/** The dot, speaking: near the cursor it grows louder, and its waves turn the opposite charge and are pulled in. */
const saambha: Draw = (ctx, w, h, t, { text }, touch) => {
    const { cursor, click, tint } = touch;
    const size = Math.min(w, h);
    const cx = w / 2;
    const cy = h / 2;
    const heard = near(touch, cx, cy, 170);
    const loud = 0.55 + 0.45 * Math.sin(t * 1.7) * Math.sin(t * 0.6) + heard * 0.7;
    // The waves take the charge opposite to the cursor's, as their colour does, so it always pulls them.
    const opposite = cursor.charge > 0 ? -1 : 1;
    ctx.lineWidth = 2;
    for (let ring = 0; ring < 5; ring++) {
        const reach = size * (0.18 + ring * 0.04);
        const around = ctx.createConicGradient(0, cx, cy);
        for (let i = 0; i <= 16; i++) {
            const a = (i / 16) * TAU;
            around.addColorStop(i / 16, tint(cx + Math.cos(a) * reach, cy + Math.sin(a) * reach));
        }
        ctx.strokeStyle = around;
        ctx.shadowColor = tint(cx, cy);
        ctx.shadowBlur = 10 + heard * 16;
        ctx.globalAlpha = 0.95 - ring * 0.15;
        ctx.beginPath();
        for (let i = 0; i <= 140; i++) {
            const a = (i / 140) * TAU;
            const wobble = Math.sin(a * 5 + t * 2.4 + ring) * 0.6 + Math.sin(a * 9 - t * 3.1 + ring * 2) * 0.4;
            const r = reach + size * wobble * 0.035 * loud * (1 + ring * 0.35);
            const p = displace(touch, cx + Math.cos(a) * r, cy + Math.sin(a) * r, opposite, 22 + ring * 9);
            ctx.lineTo(p.x, p.y);
        }
        ctx.closePath();
        ctx.stroke();
    }

    if (click && click.age < CLICK_SECONDS) {
        for (const lag of [0, 0.14, 0.28]) {
            const age = click.age - lag;
            if (age <= 0) continue;
            ctx.globalAlpha = (1 - click.age / CLICK_SECONDS) * 0.7;
            ctx.strokeStyle = tint(cx, cy);
            ctx.beginPath();
            ctx.arc(cx, cy, size * 0.1 + age * 260, 0, TAU);
            ctx.stroke();
        }
    }

    const away = Math.hypot(cursor.x - cx, cursor.y - cy) || 1;
    const lean = Math.min(away * 0.1, 9) * heard;
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
    ctx.fillStyle = text;
    disc(ctx, cx + ((cursor.x - cx) / away) * lean, cy + ((cursor.y - cy) / away) * lean, size * (0.07 + loud * 0.022));
};

/** Charged particles, joined where they pass close: the cursor scatters its own kind and gathers the other. */
const ions: Draw = (ctx, w, h, t, { positive, negative, text }, touch) => {
    const at = (i: number, time: number) =>
        displace(
            touch,
            w * (0.5 + 0.46 * Math.sin(time * (0.21 + (i % 5) * 0.05) + i * 2.1)),
            h * (0.5 + 0.42 * Math.cos(time * (0.27 + (i % 4) * 0.06) + i * 1.3)),
            i % 2 ? 1 : -1,
            95
        );
    const now = Array.from({ length: 30 }, (_, i) => at(i, t));
    ctx.strokeStyle = text;
    ctx.lineWidth = 1;
    now.forEach((a, i) => {
        for (const b of now.slice(i + 1)) {
            const distance = Math.hypot(a.x - b.x, a.y - b.y);
            if (distance > 95) continue;
            ctx.globalAlpha = (1 - distance / 95) * 0.45;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
        }
    });
    now.forEach((_, i) => {
        ctx.fillStyle = i % 2 ? positive : negative;
        for (let k = 12; k >= 0; k--) {
            const p = at(i, t - k * 0.07);
            ctx.globalAlpha = k ? 0.3 * (1 - k / 13) : 1;
            disc(ctx, p.x, p.y, k ? 3.5 * (1 - k / 14) : 4.5);
        }
    });
};

/** A day of screen time by the hour, red past the limit: a positive cursor raises the hours near it, a negative one cuts them. */
const lucive: Draw = (ctx, w, h, t, { positive, negative, text }, touch) => {
    const { cursor, click } = touch;
    const bars = 24;
    const slot = (w * 0.84) / bars;
    const base = h * 0.86;
    const limit = base - h * 0.44;
    for (let i = 0; i < bars; i++) {
        const x = w * 0.08 + i * slot;
        const day = Math.exp(-((i - 13) ** 2) / 22) * 0.45 + Math.exp(-((i - 21) ** 2) / 7) * 0.75;
        // Only how far along the day the cursor is counts, while it's level with the chart.
        const level = clamp(1.6 - Math.abs(cursor.y - h / 2) / (h * 0.5));
        const pull = cursor.charge * level * Math.exp(-(((cursor.x - x) / 60) ** 2));
        const wave = click ? shock(touch, Math.abs(click.x - x)) * 0.4 : 0;
        const value = clamp(day + 0.07 * Math.sin(t * 1.4 + i * 1.7) + 0.05 + pull * 0.45 + wave);
        const top = base - value * h * 0.72;
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = negative;
        ctx.fillRect(x, Math.max(top, limit), slot * 0.62, base - Math.max(top, limit));
        if (top < limit) {
            ctx.fillStyle = ctx.shadowColor = positive;
            ctx.shadowBlur = 16;
            ctx.fillRect(x, top, slot * 0.62, limit - top - 2);
            ctx.shadowBlur = 0;
        }
    }
    ctx.strokeStyle = text;
    ctx.globalAlpha = 0.7;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.lineDashOffset = -t * 14;
    ctx.beginPath();
    ctx.moveTo(w * 0.05, limit);
    ctx.lineTo(w * 0.95, limit);
    ctx.stroke();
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

/** A feed scrolling past, liked as it goes: posts swell under the cursor, and a click sends hearts up. */
const igbot: Draw = (ctx, w, h, t, { positive, negative, text }, touch) => {
    const columns = 5;
    const gap = 10;
    const size = (w * 0.9 - gap * (columns - 1)) / columns;
    const rows = Math.ceil(h / (size + gap)) + 2;
    for (let c = 0; c < columns; c++) {
        const scroll = t * (16 + (c % 2) * 12);
        const shift = Math.floor(scroll / (size + gap));
        for (let r = 0; r < rows; r++) {
            const id = r + shift;
            const restX = w * 0.05 + c * (size + gap) + size / 2;
            const restY = r * (size + gap) - (scroll % (size + gap));
            const close = near(touch, restX, restY, 85);
            const seed = Math.abs(Math.sin(id * 12.9 + c * 78.2) * 43758) % 1;
            const liked = seed > 0.62 || close > 0.6;
            const { x, y } = displace(touch, restX, restY, liked ? 1 : -1, 16);
            const side = size * (1 + close * 0.14);
            ctx.globalAlpha = (liked ? 0.32 : 0.1 + seed * 0.12) + close * 0.25;
            ctx.fillStyle = liked ? positive : seed > 0.3 ? negative : text;
            ctx.beginPath();
            ctx.roundRect(x - side / 2, y - side / 2, side, side, 8);
            ctx.fill();
            if (!liked) continue;
            ctx.globalAlpha = 1;
            heart(ctx, x, y, side * (0.2 + close * 0.08 + 0.035 * Math.sin(t * 5 + seed * 20)));
        }
    }
    const { click } = touch;
    if (!click || click.age > CLICK_SECONDS) return;
    const age = click.age / CLICK_SECONDS;
    ctx.fillStyle = positive;
    for (let i = 0; i < 14; i++) {
        const spread = Math.sin(i * 2.7) * 90 * age + Math.sin(age * 7 + i) * 8;
        ctx.globalAlpha = 1 - age;
        heart(ctx, click.x + spread, click.y - age * (70 + ((i * 37) % 80)), 5 + (i % 4) * 2.5);
    }
};

/** What each project looks like in motion, by its id. */
export const emblems: Record<string, Draw> = { saambha, ions, lucive, agnocpeed, igbot };
