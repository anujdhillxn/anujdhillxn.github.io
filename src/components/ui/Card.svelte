<script lang="ts">
    import type { Snippet } from "svelte";
    import { litEdge } from "$lib/charged";

    const { children } = $props<{ children: Snippet }>();
</script>

<div class="card">
    <div class="back" data-behind aria-hidden="true"></div>
    <div class="front" use:litEdge>
        {@render children()}
    </div>
</div>

<style>
    /* A slab of dark glass, lit from the side of the nearest black hole. */
    .card {
        position: relative;
        transform-style: preserve-3d;
    }

    .front {
        position: relative;
        padding: clamp(1.25rem, 2.4vw, 2rem);
        background:
            radial-gradient(
                120% 160% at var(--light-x) var(--light-y),
                color-mix(in srgb, var(--lit) 16%, transparent),
                transparent
            ),
            color-mix(in srgb, var(--background1) 86%, transparent);
        border-radius: 16px;
    }

    .front::before {
        content: "";
        position: absolute;
        inset: 0;
        padding: 1.5px;
        border-radius: inherit;
        pointer-events: none;
        background:
            radial-gradient(320px at var(--mx, -999px) var(--my, -999px), var(--cursor), transparent),
            radial-gradient(
                120% 160% at var(--light-x) var(--light-y),
                color-mix(in srgb, var(--lit) 75%, transparent),
                var(--line) 60%
            );
        mask:
            linear-gradient(#000 0 0) content-box exclude,
            linear-gradient(#000 0 0);
    }

    .back {
        position: absolute;
        inset: 0;
        border-radius: 16px;
        background: color-mix(in srgb, var(--lit) 12%, var(--background1));
        box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--lit) 35%, transparent);
        transform: translateZ(-34px);
    }
</style>
