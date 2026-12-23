<script lang="ts">
    import type { Snippet } from "svelte";
    import { lightOn, page } from "$lib/space/stage";
    import Title from "./Title.svelte";

    const { title, stop, until = stop, current, children } = $props<{
        title?: string;
        /** Which of the camera's stops it floats at. */
        stop: number;
        /** The last stop it stays on screen for, when there are more. */
        until?: number;
        current: number;
        children: Snippet;
    }>();

    const isCurrent = $derived(stop <= current && current <= until);
    const light = $derived(lightOn(stop));
</script>

<section
    use:page={{ stop, until }}
    class:current={isCurrent}
    inert={!isCurrent}
    data-lit={light.charge}
    style:--light-x="{light.x * 100}%"
    style:--light-y="{light.y * 100}%"
>
    {#if title}
        <Title {title} />
    {/if}
    {@render children()}
</section>

<style>
    section {
        --lit: var(--positive2);
        position: absolute;
        left: 50%;
        top: 50%;
        box-sizing: border-box;
        width: min(1140px, 100vw - 13rem);
        transform: translate(-50%, -50%);
        transform-style: preserve-3d;
        will-change: transform;
    }

    section[data-lit="-1"] {
        --lit: var(--negative2);
    }

    /* Until the camera places them, only the first page shows. */
    section:not(.current) {
        visibility: hidden;
    }

    @media (max-width: 768px) {
        section {
            width: calc(100vw - 5rem);
            margin-left: -0.4rem;
        }
    }
</style>
