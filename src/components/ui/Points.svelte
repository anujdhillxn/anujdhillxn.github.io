<script lang="ts">
    import { marks } from "$lib/marks";

    const { points } = $props<{ points: string[] }>();
</script>

<ul>
    {#each points as point}
        <li>
            {#each marks(point) as { text, strong }}
                {#if strong}<strong>{text}</strong>
                {:else}{text}{/if}
            {/each}
        </li>
    {/each}
</ul>

<style>
    ul {
        margin: 0 0 1rem;
        padding-left: 1.1rem;
        max-width: 58ch;
        font-size: 0.95rem;
        line-height: 1.4;
        color: var(--text2);
    }

    li::marker {
        color: var(--text3);
    }

    li + li {
        margin-top: 0.25rem;
    }

    strong {
        font-weight: 500;
        color: color-mix(in srgb, var(--text1) 60%, var(--text2));
    }

    @media (max-width: 768px) {
        ul {
            font-size: 0.85rem;
            line-height: 1.4;
        }

        li + li {
            margin-top: 0.3rem;
        }
    }
</style>
