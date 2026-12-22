<script lang="ts">
    import type { Snippet } from "svelte";
    import { litEdge } from "$lib/charged";

    const { children } = $props<{ children: Snippet }>();
</script>

<div class="card" use:litEdge>
    {@render children()}
</div>

<style>
    .card {
        position: relative;
        padding: clamp(1.25rem, 2.4vw, 2rem);
        background: var(--panel);
        border-radius: 16px;
        box-shadow: inset 0 0 0 1px var(--line);
    }

    /* The edge lights up in the cursor's colour where the cursor is close. */
    .card::before {
        content: "";
        position: absolute;
        inset: 0;
        padding: 1.5px;
        border-radius: inherit;
        pointer-events: none;
        background: radial-gradient(320px at var(--mx, -999px) var(--my, -999px), var(--cursor), transparent);
        mask:
            linear-gradient(#000 0 0) content-box exclude,
            linear-gradient(#000 0 0);
    }

    .card::after {
        content: "";
        position: absolute;
        inset: 0;
        border-radius: inherit;
        pointer-events: none;
        opacity: 0.09;
        background: radial-gradient(420px at var(--mx, -999px) var(--my, -999px), var(--cursor), transparent);
    }
</style>
