<script lang="ts">
    import type { Snippet } from "svelte";
    import Title from "./Title.svelte";

    const { title, direction, children } = $props<{
        title: string;
        /** 1 when it comes from below, -1 from above. */
        direction: number;
        children: Snippet;
    }>();
</script>

<section style:--from="{direction * 12}vh">
    <div class="inner">
        {#if title}
            <Title {title} />
        {/if}
        {@render children()}
    </div>
</section>

<style>
    section {
        height: 100%;
        box-sizing: border-box;
        overflow: hidden auto;
        display: flex;
        padding: 3rem 7rem 6.5rem;
        /* What scrolls fades out above the charge switch. */
        mask: linear-gradient(#000 calc(100% - 100px), transparent calc(100% - 72px));
        animation: arrive 0.8s var(--ease);
    }

    /* Auto margins centre it, and still let a tall section scroll from its top. */
    .inner {
        width: 100%;
        max-width: 1140px;
        margin: auto;
    }

    @media screen and (max-width: 768px) {
        section {
            padding: 2.5rem 2.75rem 6.5rem 1.25rem;
        }
    }

    @keyframes arrive {
        from {
            opacity: 0;
            transform: translateY(var(--from)) scale(0.96);
        }
    }
</style>
