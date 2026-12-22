<script lang="ts">
    import { onMount } from "svelte";
    import { get } from "svelte/store";
    import { cursorCharge } from "$lib/cursorCharge";
    import { pointer } from "$lib/charged";
    import { traceLine, type Point, type Pole } from "$lib/field";
    import { onSchemeChange, readPalette } from "$lib/palette";
    import { waves } from "$lib/waves";

    const { section } = $props<{ section: number }>();

    // Where the two poles sit in each section, as fractions of the screen, and how strong the lines are.
    const layouts = [
        { negative: [0.16, 0.24], positive: [0.9, 0.9], strength: 1 },
        { negative: [0.06, 0.88], positive: [0.9, 0.12], strength: 0.55 },
        { negative: [0.03, 0.3], positive: [0.88, 0.94], strength: 0.5 },
        { negative: [0.05, 0.1], positive: [0.6, 0.95], strength: 0.6 },
        { negative: [0.95, 0.08], positive: [0.6, 0.96], strength: 0.5 },
        { negative: [0.5, 0.97], positive: [0.5, 0.05], strength: 0.6 },
    ];
    const LINES = 14;
    const CURSOR_PULL = 0.3;
    const PULSE_EVERY = 4;
    const WAVE_MS = 1100;

    let canvas: HTMLCanvasElement;

    onMount(() => {
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
        let palette = readPalette();
        let width = 0;
        let height = 0;
        let frame = 0;
        let strength = 0;
        let cursorPull = 0;
        const negative: Pole = { x: 0, y: 0, charge: -1 };
        const positive: Pole = { x: 0, y: 0, charge: 1 };
        const cursor: Pole = { x: 0, y: 0, charge: 0 };

        const place = (pole: Pole, [fx, fy]: number[], ease: number) => {
            pole.x += (fx * width - pole.x) * ease;
            pole.y += (fy * height - pole.y) * ease;
        };

        const resize = () => {
            const ratio = Math.min(devicePixelRatio, 2);
            width = innerWidth;
            height = innerHeight;
            canvas.width = width * ratio;
            canvas.height = height * ratio;
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            place(negative, layouts[section].negative, 1);
            place(positive, layouts[section].positive, 1);
            if (still) requestAnimationFrame(draw);
        };

        const drawGlow = (pole: Pole, color: string) => {
            const radius = Math.min(width, height) * 0.55;
            const glow = ctx.createRadialGradient(pole.x, pole.y, 0, pole.x, pole.y, radius);
            glow.addColorStop(0, color);
            // The same colour at no opacity: plain "transparent" is black, and greys the light theme.
            glow.addColorStop(1, color.replaceAll(",", "").replace(")", " / 0)"));
            ctx.globalAlpha = (palette.dark ? 0.13 : 0.09) * (0.5 + strength / 2);
            ctx.fillStyle = glow;
            ctx.fillRect(pole.x - radius, pole.y - radius, radius * 2, radius * 2);
        };

        const drawCore = (pole: Pole, color: string, now: number) => {
            const beat = still ? 0 : Math.sin(now / 700 + pole.charge);
            ctx.strokeStyle = ctx.fillStyle = color;
            ctx.globalAlpha = 0.9;
            ctx.beginPath();
            ctx.arc(pole.x, pole.y, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 0.35;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(pole.x, pole.y, 14 + beat * 3, 0, Math.PI * 2);
            ctx.stroke();
        };

        const drawWaves = (now: number) => {
            for (const wave of waves) {
                const age = (now - wave.start) / WAVE_MS;
                if (age < 0 || age >= 1) continue;
                const eased = 1 - (1 - age) ** 3;
                ctx.strokeStyle =
                    wave.charge > 0 ? palette.positive : wave.charge < 0 ? palette.negative : palette.text;
                for (const lag of [0, 0.12, 0.24]) {
                    const radius = (eased - lag) * 420;
                    if (radius <= 0) continue;
                    ctx.globalAlpha = (1 - age) * 0.6 * (1 - lag * 2.5);
                    ctx.lineWidth = 2.5 * (1 - age);
                    ctx.beginPath();
                    ctx.arc(wave.x, wave.y, radius, 0, Math.PI * 2);
                    ctx.stroke();
                }
            }
        };

        const draw = (now: number) => {
            const layout = layouts[section];
            const ease = still ? 1 : 0.055;
            place(negative, layout.negative, ease);
            place(positive, layout.positive, ease);
            strength += (layout.strength - strength) * ease;
            const wanted = pointer.x > -1000 ? get(cursorCharge) * CURSOR_PULL : 0;
            cursorPull += (wanted - cursorPull) * (still ? 1 : 0.1);
            cursor.x = pointer.x;
            cursor.y = pointer.y;
            cursor.charge = cursorPull;

            const charged = Math.abs(cursorPull) > 0.02;
            const poles = charged ? [negative, positive, cursor] : [negative, positive];
            const lines: Point[][] = [];
            // Evenly spread from the axis between the poles, so lines from both ends match up.
            const axis = Math.atan2(negative.y - positive.y, negative.x - positive.x);
            for (let i = 0; i < LINES; i++) {
                const angle = axis + ((i + 0.5) / LINES) * Math.PI * 2;
                lines.push(traceLine(poles, positive, angle, width, height).points);
                // A line that began at the positive pole is drawn already.
                const back = traceLine(poles, negative, angle, width, height);
                if (back.end !== positive) lines.push(back.points.reverse());
            }

            ctx.clearRect(0, 0, width, height);
            drawGlow(negative, palette.negative);
            drawGlow(positive, palette.positive);

            const blend = ctx.createLinearGradient(negative.x, negative.y, positive.x, positive.y);
            blend.addColorStop(0, palette.negative);
            blend.addColorStop(1, palette.positive);
            ctx.strokeStyle = ctx.fillStyle = blend;
            ctx.lineWidth = 1;
            ctx.globalAlpha = (palette.dark ? 0.2 : 0.18) * strength;
            ctx.beginPath();
            for (const points of lines) {
                ctx.moveTo(points[0].x, points[0].y);
                for (const point of points) ctx.lineTo(point.x, point.y);
            }
            ctx.stroke();

            if (!still) {
                // A pulse runs down a few of the lines, from positive to negative.
                ctx.lineCap = "round";
                lines.forEach((points, i) => {
                    if (i % PULSE_EVERY) return;
                    const at = ((now / 9000 + i * 0.618) % 1) * points.length;
                    for (let k = 0; k < 7; k++) {
                        const from = points[Math.floor(at) - k - 1];
                        const to = points[Math.floor(at) - k];
                        if (!from || !to) continue;
                        ctx.globalAlpha = (1 - k / 7) * 0.55 * strength;
                        ctx.lineWidth = 1.8 * (1 - k / 7);
                        ctx.beginPath();
                        ctx.moveTo(from.x, from.y);
                        ctx.lineTo(to.x, to.y);
                        ctx.stroke();
                    }
                });
            }

            drawCore(negative, palette.negative, now);
            drawCore(positive, palette.positive, now);
            drawWaves(now);
            ctx.globalAlpha = 1;
            if (!still) frame = requestAnimationFrame(draw);
        };

        resize();
        if (!still) frame = requestAnimationFrame(draw);
        const stopWatching = onSchemeChange(() => {
            palette = readPalette();
            if (still) requestAnimationFrame(draw);
        });
        redraw = () => still && requestAnimationFrame(draw);
        window.addEventListener("resize", resize);
        return () => {
            cancelAnimationFrame(frame);
            stopWatching();
            window.removeEventListener("resize", resize);
        };
    });

    let redraw = () => {};
    // With reduced motion nothing runs between sections, so each one is drawn once.
    $effect(() => {
        section;
        redraw();
    });
</script>

<canvas bind:this={canvas} aria-hidden="true"></canvas>

<style>
    canvas {
        position: fixed;
        inset: 0;
        width: 100%;
        height: 100%;
        z-index: -1;
        pointer-events: none;
    }
</style>
