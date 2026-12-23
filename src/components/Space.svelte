<script lang="ts">
    import { onMount, type Snippet } from "svelte";
    import { get } from "svelte/store";
    import { pointer } from "$lib/charged";
    import { cursorCharge } from "$lib/cursorCharge";
    import { onSchemeChange, readPalette } from "$lib/palette";
    import { negativePole, positivePole } from "$lib/poles";
    import { Camera } from "$lib/space/camera";
    import { drawSky, towards } from "$lib/space/sky";
    import { arrange } from "$lib/space/stage";
    import { focalLength, holes, lingering, viewBetween } from "$lib/space/world";

    const { progress, children } = $props<{
        /** Where the camera is on its route: 2.5 is halfway between two stops. */
        progress: number;
        children: Snippet;
    }>();

    let canvas: HTMLCanvasElement;
    let world: HTMLElement;
    let redraw = () => {};

    onMount(() => {
        const ctx = canvas.getContext("2d");
        const isStill = matchMedia("(prefers-reduced-motion: reduce)").matches;
        const camera = new Camera();
        const lean: [number, number] = [0, 0];
        let palette = readPalette();
        let charge = 0;
        let frame = 0;
        let last = 0;
        let lastProgress = progress;

        const resize = () => {
            // As sharp as the screen, up to where the eye stops noticing.
            const ratio = Math.min(devicePixelRatio, 2);
            canvas.width = innerWidth * ratio;
            canvas.height = innerHeight * ratio;
            ctx?.setTransform(ratio, 0, 0, ratio, 0, 0);
            redraw();
        };

        const draw = (now: number) => {
            const seconds = Math.min((now - last) / 1000, 0.05);
            last = now;
            const aspect = innerWidth / innerHeight;
            const focal = focalLength(aspect);
            const isPresent = pointer.x > -1000;
            const [x, y] = isPresent ? [pointer.x, pointer.y] : [innerWidth / 2, innerHeight / 2];
            const ease = Math.min(seconds * 3, 1);
            lean[0] += ((x / innerWidth) * 2 - 1 - lean[0]) * ease;
            lean[1] += (1 - (y / innerHeight) * 2 - lean[1]) * ease;
            // Eased, so the lines bend over rather than jump when the charge changes.
            charge += ((isPresent && !isStill ? get(cursorCharge) : 0) - charge) * Math.min(seconds * 8, 1);
            if (Math.abs(charge) < 0.005) charge = 0;

            // Scrolling moves a little at a time; anything more is a jump to another stop.
            if (Math.abs(progress - lastProgress) > 0.45) camera.fly();
            lastProgress = progress;
            const place = isStill ? Math.round(progress) : lingering(progress);
            const view = viewBetween(place, aspect);
            if (isStill) camera.jumpTo(view);
            else camera.update(view, seconds, lean);
            world.style.perspective = `${arrange(camera, place, isStill ? null : seconds)}px`;

            [negativePole, positivePole].forEach((pole, i) => {
                const at = camera.project(holes[i].at, focal);
                pole.x = at ? ((at[0] / aspect + 1) / 2) * innerWidth : -9999;
                pole.y = at ? ((1 - at[1]) / 2) * innerHeight : -9999;
            });

            if (ctx) {
                const ray = { toward: towards(camera, focal, x, y), charge };
                drawSky(ctx, { camera, focal, ray, palette, now: performance.now(), isStill, isSparse: innerWidth <= 768 });
            }
            if (!isStill) frame = requestAnimationFrame(draw);
        };

        redraw = () => isStill && requestAnimationFrame(draw);
        resize();
        if (!isStill) frame = requestAnimationFrame(draw);
        const stopWatching = onSchemeChange(() => {
            palette = readPalette();
            redraw();
        });
        window.addEventListener("resize", resize);
        return () => {
            cancelAnimationFrame(frame);
            stopWatching();
            window.removeEventListener("resize", resize);
        };
    });

    // With reduced motion nothing runs between sections, so each one is drawn once.
    $effect(() => {
        progress;
        redraw();
    });
</script>

<canvas bind:this={canvas} aria-hidden="true"></canvas>
<div class="world" bind:this={world}>
    {@render children()}
</div>

<style>
    canvas {
        position: fixed;
        inset: 0;
        width: 100%;
        height: 100%;
        z-index: -1;
        pointer-events: none;
    }

    .world {
        position: absolute;
        inset: 0;
        transform-style: preserve-3d;
        /* Layers hang in front of each other, so only what can be used catches the pointer. */
        pointer-events: none;
    }

    .world :global(:is(a, button, input, textarea, .scrolls)) {
        pointer-events: auto;
    }
</style>
