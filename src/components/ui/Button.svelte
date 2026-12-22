<script lang="ts">
    import type { Snippet } from "svelte";

    const { href, onclick, target, children } = $props<{
        href?: string;
        onclick?: () => void;
        target?: string;
        children: Snippet;
    }>();
</script>

{#if href}
    <a class="btn" {href} {target} rel={target === "_blank" ? "noopener noreferrer" : undefined}>
        {@render children()}
    </a>
{:else}
    <button class="btn" {onclick}>
        {@render children()}
    </button>
{/if}

<style>
    .btn {
        position: relative;
        display: inline-block;
        overflow: hidden;
        isolation: isolate;
        padding: 0.95rem 1.9rem;
        border: 0;
        border-radius: 99px;
        background: var(--negative2);
        color: var(--background1);
        font: 600 0.95rem/1.2 "Sora", sans-serif;
        text-decoration: none;
        box-shadow: 0 8px 32px -8px var(--negative2);
        transition: box-shadow 0.5s var(--ease);
    }

    .btn::before {
        content: "";
        position: absolute;
        inset: 0;
        z-index: -1;
        background: var(--positive2);
        clip-path: circle(0% at 0% 100%);
        transition: clip-path 0.7s var(--ease);
    }

    .btn:hover {
        box-shadow: 0 8px 40px -6px var(--positive2);
    }

    .btn:hover::before {
        clip-path: circle(150% at 0% 100%);
    }
</style>
