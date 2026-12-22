import type { Palette } from "./palette";

type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number, t: number, palette: Palette) => void;

const TAU = Math.PI * 2;
const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** The dot at rest, speaking: waves of both charges run around it. */
const saambha: Draw = (ctx, w, h, t, { positive, negative, text }) => {
    const size = Math.min(w, h);
    const loud = 0.55 + 0.45 * Math.sin(t * 1.7) * Math.sin(t * 0.6);
    ctx.lineWidth = 2;
    for (let ring = 0; ring < 5; ring++) {
        ctx.strokeStyle = ring % 2 ? positive : negative;
        ctx.globalAlpha = 0.95 - ring * 0.16;
        ctx.beginPath();
        for (let i = 0; i <= 140; i++) {
            const a = (i / 140) * TAU;
            const wobble =
                Math.sin(a * 5 + t * 2.4 + ring) * 0.6 + Math.sin(a * 9 - t * 3.1 + ring * 2) * 0.4;
            const r = size * (0.2 + ring * 0.045 + wobble * 0.035 * loud * (1 + ring * 0.35));
            ctx.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = text;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, size * (0.07 + loud * 0.025), 0, TAU);
    ctx.fill();
};

/** Charged particles, joined where they pass close. */
const ions: Draw = (ctx, w, h, t, { positive, negative, text }) => {
    const at = (i: number, time: number) => ({
        x: w * (0.5 + 0.46 * Math.sin(time * (0.21 + (i % 5) * 0.05) + i * 2.1)),
        y: h * (0.5 + 0.42 * Math.cos(time * (0.27 + (i % 4) * 0.06) + i * 1.3)),
    });
    const now = Array.from({ length: 24 }, (_, i) => at(i, t));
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
            ctx.beginPath();
            ctx.arc(p.x, p.y, k ? 3.5 * (1 - k / 14) : 4.5, 0, TAU);
            ctx.fill();
        }
    });
};

/** A day of screen time by the hour, turning red past the limit. */
const lucive: Draw = (ctx, w, h, t, { positive, negative, text }) => {
    const bars = 24;
    const slot = (w * 0.84) / bars;
    const base = h * 0.86;
    const limit = base - h * 0.44;
    for (let i = 0; i < bars; i++) {
        const day = Math.exp(-((i - 13) ** 2) / 22) * 0.45 + Math.exp(-((i - 21) ** 2) / 7) * 0.75;
        const value = clamp(day + 0.07 * Math.sin(t * 1.4 + i * 1.7) + 0.05);
        const top = base - value * h * 0.72;
        const x = w * 0.08 + i * slot;
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = negative;
        ctx.fillRect(x, Math.max(top, limit), slot * 0.62, base - Math.max(top, limit));
        if (top < limit) {
            ctx.fillStyle = positive;
            ctx.fillRect(x, top, slot * 0.62, limit - top - 2);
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

/** Sample tests running one after another, one of them failing. */
const agnocpeed: Draw = (ctx, w, h, t, { positive, negative, text }) => {
    const rows = 5;
    const gap = (h * 0.8) / rows;
    const run = (t * 0.9) % (rows + 2.5);
    ctx.lineCap = "round";
    for (let i = 0; i < rows; i++) {
        const y = h * 0.1 + gap * (i + 0.5);
        const done = clamp(run - i);
        const color = i === 3 ? positive : negative;
        const left = w * 0.2;
        const length = w * (0.42 + 0.2 * Math.abs(Math.sin(i * 2.3)));
        ctx.lineWidth = 6;
        ctx.globalAlpha = 0.16;
        ctx.strokeStyle = text;
        ctx.beginPath();
        ctx.moveTo(left, y);
        ctx.lineTo(left + length, y);
        ctx.stroke();
        if (!done) continue;
        ctx.globalAlpha = 0.95;
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.moveTo(left, y);
        ctx.lineTo(left + length * done, y);
        ctx.stroke();
        if (done < 1) continue;
        ctx.lineWidth = 3;
        ctx.beginPath();
        const x = w * 0.11;
        if (i === 3) {
            ctx.moveTo(x - 6, y - 6);
            ctx.lineTo(x + 6, y + 6);
            ctx.moveTo(x + 6, y - 6);
            ctx.lineTo(x - 6, y + 6);
        } else {
            ctx.moveTo(x - 7, y);
            ctx.lineTo(x - 2, y + 6);
            ctx.lineTo(x + 8, y - 6);
        }
        ctx.stroke();
    }
};

/** A feed scrolling past, liked as it goes. */
const igbot: Draw = (ctx, w, h, t, { positive, negative, text }) => {
    const columns = 5;
    const gap = 10;
    const size = (w * 0.9 - gap * (columns - 1)) / columns;
    const rows = Math.ceil(h / (size + gap)) + 2;
    for (let c = 0; c < columns; c++) {
        const scroll = t * (16 + (c % 2) * 12);
        const shift = Math.floor(scroll / (size + gap));
        for (let r = 0; r < rows; r++) {
            const id = r + shift;
            const x = w * 0.05 + c * (size + gap);
            const y = r * (size + gap) - (scroll % (size + gap)) - size * 0.5;
            const seed = Math.abs(Math.sin(id * 12.9 + c * 78.2) * 43758) % 1;
            const liked = seed > 0.62;
            ctx.globalAlpha = liked ? 0.32 : 0.1 + seed * 0.12;
            ctx.fillStyle = liked ? positive : seed > 0.3 ? negative : text;
            ctx.beginPath();
            ctx.roundRect(x, y, size, size, 8);
            ctx.fill();
            if (!liked) continue;
            const s = size * (0.2 + 0.035 * Math.sin(t * 5 + seed * 20));
            const cx = x + size / 2;
            const cy = y + size / 2;
            ctx.globalAlpha = 1;
            ctx.beginPath();
            ctx.moveTo(cx, cy + s);
            ctx.bezierCurveTo(cx - s * 2, cy - s * 0.3, cx - s * 0.9, cy - s * 1.5, cx, cy - s * 0.5);
            ctx.bezierCurveTo(cx + s * 0.9, cy - s * 1.5, cx + s * 2, cy - s * 0.3, cx, cy + s);
            ctx.fill();
        }
    }
};

/** What each project looks like in motion, by its id. */
export const emblems: Record<string, Draw> = { saambha, ions, lucive, agnocpeed, igbot };
