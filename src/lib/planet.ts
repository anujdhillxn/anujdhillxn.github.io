import { chargeColor, type Palette } from "./palette";
import type { Pole } from "./field";
import type { Outline } from "./outline";

const TAU = Math.PI * 2;
/** How much of its canvas a planet fills, which leaves room for it to stretch. */
export const FILL = 0.31;
/** How far the planet leans towards you, in radians: about as much as you look down on it. */
const TIP = 0.62;
/** Where one band of cloud ends and the next begins, from the north, and how far its charge is from the planet's. */
const BANDS = [
    [1.02, -0.4],
    [0.74, 0.2],
    [0.5, -0.25],
    [0.22, 0.4],
    [0.02, 0],
    [-0.2, 0.3],
    [-0.4, -0.3],
    [-0.68, 0.4],
] as const;

/** Draws a planet that turns, striped in shades of its charge, and lit from where the two poles are on screen. */
export function drawPlanet(
    ctx: CanvasRenderingContext2D,
    size: number,
    charge: number,
    outline: Outline,
    seconds: number,
    palette: Palette,
    lights: (Pole & { near: number })[]
) {
    const middle = size / 2;
    const radius = size * FILL;
    const [cos, sin] = [Math.cos(TIP), Math.sin(TIP)];
    const at = (latitude: number, longitude: number) => {
        const ring = Math.cos(latitude);
        const [across, y, z] = [ring * Math.sin(longitude), Math.sin(latitude), ring * Math.cos(longitude)];
        const down = z * sin - y * cos;
        // What is on the surface stretches along with it.
        const stretch = radius * outline.at(Math.atan2(down, across));
        return { x: middle + across * stretch, y: middle + down * stretch, z: z * cos + y * sin };
    };
    const turn = seconds * 0.12;
    const shade = (offset: number) => chargeColor(palette, Math.max(-1, Math.min(1, charge + offset)));

    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < 128; i++) {
        const angle = (i / 128) * TAU;
        const reach = radius * outline.at(angle);
        ctx.lineTo(middle + Math.cos(angle) * reach, middle + Math.sin(angle) * reach);
    }
    ctx.clip();
    ctx.fillStyle = shade(0.1);
    ctx.fillRect(0, 0, size, size);
    for (const [latitude, offset] of BANDS) {
        // How far round the band's edge shows: all the way near the north pole, not at all near the south.
        const limit = -Math.tan(latitude) * Math.tan(TIP);
        if (limit >= 1) continue;
        const reach = Math.acos(Math.max(-1, limit));
        // Everything south of the wavy edge; the next band covers what is further south still.
        ctx.beginPath();
        for (let i = 0; i <= 80; i++) {
            const longitude = (i / 40 - 1) * reach;
            const place = longitude - turn;
            const wave = Math.sin(place * 5 + latitude * 9) * 0.028 + Math.sin(place * 11 + latitude * 31) * 0.014;
            const p = at(latitude + wave, longitude);
            if (!i && limit > -1) ctx.lineTo(0, p.y);
            ctx.lineTo(p.x, p.y);
            if (i === 80 && limit > -1) ctx.lineTo(size, p.y);
        }
        if (limit > -1) {
            ctx.lineTo(size, size);
            ctx.lineTo(0, size);
        } else {
            ctx.closePath();
            ctx.rect(0, 0, size, size);
        }
        ctx.fillStyle = shade(offset);
        ctx.fill("evenodd");
    }

    // One storm, which shows how fast the planet turns.
    const storm = at(-0.12, turn);
    if (storm.z > 0) {
        ctx.fillStyle = shade(charge > 0 ? -0.6 : 0.6);
        ctx.beginPath();
        ctx.ellipse(storm.x, storm.y, radius * 0.17 * storm.z + 1, radius * 0.075, 0, 0, TAU);
        ctx.fill();
    }

    // Muted, so the moons stand out.
    ctx.fillStyle = "rgb(12 12 18 / 0.42)";
    ctx.fillRect(0, 0, size, size);
    const night = ctx.createRadialGradient(
        middle - radius * 0.35, middle - radius * 0.45, radius * 0.2,
        middle, middle, radius * 1.25
    );
    night.addColorStop(0, "rgb(255 255 255 / 0.14)");
    night.addColorStop(0.45, "rgb(0 0 0 / 0.1)");
    night.addColorStop(1, "rgb(0 0 0 / 0.82)");
    ctx.fillStyle = night;
    ctx.fillRect(0, 0, size, size);

    for (const light of lights) {
        const angle = Math.atan2(light.y, light.x);
        const [x, y] = [middle + Math.cos(angle) * radius, middle + Math.sin(angle) * radius];
        const rim = ctx.createRadialGradient(x, y, 0, x, y, radius * 0.95);
        const color = (light.charge > 0 ? palette.positive : palette.negative).replaceAll(",", "");
        rim.addColorStop(0, color.replace(")", ` / ${0.55 * light.near})`));
        rim.addColorStop(1, color.replace(")", " / 0)"));
        ctx.fillStyle = rim;
        ctx.fillRect(0, 0, size, size);
    }
    ctx.restore();
}
