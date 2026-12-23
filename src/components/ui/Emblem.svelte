<script lang="ts">
    import { onMount } from "svelte";
    import { emblems } from "$lib/emblems";
    import { get } from "svelte/store";
    import { pointer } from "$lib/pointer";
    import { cursorCharge } from "$lib/cursorCharge";
    import { chargeAt, type Pole } from "$lib/field";
    import { chargeColor, onSchemeChange, readPalette } from "$lib/palette";
    import { negativePole, positivePole } from "$lib/poles";

    const { id } = $props<{ id: string }>();
    let canvas: HTMLCanvasElement;

    onMount(() => {
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
        let palette = readPalette();
        let frame = 0;
        const cursor: Pole = { x: 0, y: 0, charge: get(cursorCharge) };

        const page = canvas.closest("section");
        let clicked: { x: number; y: number; at: number } | null = null;

        /** From the screen to the canvas, which the camera may show larger or smaller than it is. */
        const toCanvas = (x: number, y: number) => {
            const box = canvas.getBoundingClientRect();
            return {
                x: ((x - box.left) / box.width) * canvas.clientWidth,
                y: ((y - box.top) / box.height) * canvas.clientHeight,
            };
        };

        const handleDown = (e: PointerEvent) => {
            const { x, y } = toCanvas(e.clientX, e.clientY);
            if (x < 0 || y < 0 || x > canvas.clientWidth || y > canvas.clientHeight) return;
            clicked = { x, y, at: performance.now() };
        };

        const draw = (now: number) => {
            frame = requestAnimationFrame(draw);
            // Those the camera is away from cost nothing.
            if (page?.style.visibility !== "visible") return;
            const ratio = Math.min(devicePixelRatio, 2);
            const { clientWidth: w, clientHeight: h } = canvas;
            if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
                canvas.width = Math.round(w * ratio);
                canvas.height = Math.round(h * ratio);
            }
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            ctx.clearRect(0, 0, w, h);
            const box = canvas.getBoundingClientRect();
            cursor.x = pointer.x;
            cursor.y = pointer.y;
            // Eased, so a change of charge washes over rather than snaps.
            cursor.charge += (get(cursorCharge) - cursor.charge) * 0.12;
            const poles = [negativePole, positivePole, { ...cursor, charge: -cursor.charge }];
            const tint = (x: number, y: number) =>
                chargeColor(palette, chargeAt(poles, box.left + (x / w) * box.width, box.top + (y / h) * box.height));
            // With reduced motion the shapes hold still and only their colours follow.
            const touch = {
                cursor: { ...toCanvas(cursor.x, cursor.y), charge: still ? 0 : cursor.charge },
                click: clicked && !still ? { ...clicked, age: (now - clicked.at) / 1000 } : null,
                tint,
            };
            emblems[id]?.(ctx, w, h, still ? 4 : now / 1000, palette, touch);
        };

        frame = requestAnimationFrame(draw);
        const stopWatching = onSchemeChange(() => (palette = readPalette()));
        window.addEventListener("pointerdown", handleDown);
        return () => {
            window.removeEventListener("pointerdown", handleDown);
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
