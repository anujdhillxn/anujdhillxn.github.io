<script lang="ts">
    import { onMount } from "svelte";
    import { get } from "svelte/store";
    import { onSchemeChange, readPalette } from "$lib/palette";
    import { charged } from "$lib/charged";
    import { pointer } from "$lib/pointer";
    import { cursorCharge } from "$lib/cursorCharge";
    import { Outline } from "$lib/outline";
    import { drawPlanet, FILL } from "$lib/planet";
    import { negativePole, positivePole } from "$lib/poles";
    import { ball } from "$lib/space/stage";
    import { waveFront, waves } from "$lib/waves";
    import { PLANET_RADIUS, type Planet } from "$lib/space/world";

    const { planet, name } = $props<{ planet: Planet; name: string }>();

    const SIZE = 300;
    /** How far away the cursor is felt, in pixels. */
    const REACH = 420;
    let el: HTMLElement;
    let canvas: HTMLCanvasElement;

    onMount(() => {
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        const isStill = matchMedia("(prefers-reduced-motion: reduce)").matches;
        let palette = readPalette();
        let frame = 0;
        let last = 0;
        const outline = new Outline(planet.charge * 7);

        const draw = (now: number) => {
            frame = requestAnimationFrame(draw);
            // Costs nothing while the camera is elsewhere.
            if (el.style.visibility !== "visible") return;
            const seconds = Math.min((now - last) / 1000, 0.03);
            last = now;
            const box = canvas.getBoundingClientRect();
            // No more pixels than it takes up on screen, in steps so it isn't resized all the time.
            const pixels = Math.min(SIZE * 2, Math.ceil((box.width * devicePixelRatio) / 100) * 100);
            if (canvas.width !== pixels) canvas.width = canvas.height = pixels;
            ctx.setTransform(pixels / SIZE, 0, 0, pixels / SIZE, 0, 0);
            const toHere = (at: { x: number; y: number }) => {
                const [x, y] = [at.x - box.left - box.width / 2, at.y - box.top - box.height / 2];
                return { x, y, distance: Math.hypot(x, y) };
            };
            if (!isStill) {
                const cursor = toHere(pointer);
                const near = Math.max(0, 1 - cursor.distance / REACH);
                // Opposites attract, likes repel.
                const force = -get(cursorCharge) * planet.charge * Math.sqrt(near);
                const ripples = waves.map((wave) => {
                    const from = toHere(wave);
                    return { ...from, force: -110 * waveFront(wave, from.distance, performance.now()) };
                });
                outline.update(now / 1000, seconds, { ...cursor, force }, ripples);
            }
            const lights = [negativePole, positivePole].map((pole) => {
                const { x, y, distance } = toHere(pole);
                return { ...pole, x, y, near: Math.min(1, 700 / distance) };
            });
            drawPlanet(ctx, SIZE, planet.charge, outline, isStill ? 0 : now / 1000, palette, lights);
        };
        frame = requestAnimationFrame(draw);
        const stopWatching = onSchemeChange(() => (palette = readPalette()));
        return () => {
            cancelAnimationFrame(frame);
            stopWatching();
        };
    });
</script>

<div class="planet" bind:this={el} use:ball={{ planet, size: PLANET_RADIUS / FILL }} style:width="{SIZE}px">
    <div class="body" use:charged={{ charge: planet.charge }}>
        <canvas bind:this={canvas} aria-hidden="true"></canvas>
        <h2>{name}</h2>
    </div>
</div>

<style>
    .planet {
        position: absolute;
        left: 50%;
        top: 50%;
        visibility: hidden;
        will-change: transform;
    }

    canvas {
        display: block;
        width: 100%;
    }

    h2 {
        position: absolute;
        top: 86%;
        left: 50%;
        translate: -50% 0;
        margin: 0;
        font-size: 3.6rem;
        font-weight: 700;
        line-height: 1.1;
        letter-spacing: -0.02em;
        color: var(--text1);
    }

    /* The planets are further away there. */
    @media (max-width: 768px) {
        h2 {
            font-size: 4.3rem;
        }
    }
</style>
