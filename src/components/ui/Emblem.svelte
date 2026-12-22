<script lang="ts">
    import { onMount } from "svelte";
    import { emblems } from "$lib/emblems";
    import { onSchemeChange, readPalette } from "$lib/palette";

    const { id } = $props<{ id: string }>();
    let canvas: HTMLCanvasElement;

    onMount(() => {
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
        let palette = readPalette();
        let frame = 0;

        const draw = (now: number) => {
            const ratio = Math.min(devicePixelRatio, 2);
            const { clientWidth: w, clientHeight: h } = canvas;
            if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
                canvas.width = Math.round(w * ratio);
                canvas.height = Math.round(h * ratio);
            }
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            ctx.clearRect(0, 0, w, h);
            emblems[id]?.(ctx, w, h, still ? 4 : now / 1000, palette);
            if (!still) frame = requestAnimationFrame(draw);
        };

        frame = requestAnimationFrame(draw);
        const stopWatching = onSchemeChange(() => {
            palette = readPalette();
            if (still) frame = requestAnimationFrame(draw);
        });
        return () => {
            cancelAnimationFrame(frame);
            stopWatching();
        };
    });
</script>

<canvas bind:this={canvas} aria-hidden="true"></canvas>

<style>
    canvas {
        display: block;
        width: 100%;
        height: 100%;
    }
</style>
