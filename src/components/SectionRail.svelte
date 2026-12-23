<script lang="ts">
    const { names, current, position, onselect } = $props<{
        names: string[];
        current: number;
        /** Where the dot is: partway to the next section when this one has more stops. */
        position: number;
        onselect: (index: number) => void;
    }>();
</script>

<nav aria-label="Sections" style:--at={position}>
    {#each names as name, i}
        <button aria-current={i === current ? "true" : undefined} aria-label={name} onclick={() => onselect(i)}>
            <span>{name}</span>
        </button>
    {/each}
</nav>

<style>
    nav {
        --gap: 44px;
        position: fixed;
        right: 1.75rem;
        top: 50%;
        z-index: 10;
        display: flex;
        flex-direction: column;
        transform: translateY(-50%);
    }

    /* The track, from blue to red. */
    nav::before {
        content: "";
        position: absolute;
        right: 21px;
        top: calc(var(--gap) / 2);
        bottom: calc(var(--gap) / 2);
        width: 2px;
        background: linear-gradient(var(--negative2), var(--positive2));
        opacity: 0.35;
    }

    /* The charge that rides it. */
    nav::after {
        content: "";
        position: absolute;
        right: 14px;
        top: calc(var(--gap) / 2 - 8px);
        width: 16px;
        height: 16px;
        border-radius: 50%;
        pointer-events: none;
        background: var(--cursor);
        box-shadow: 0 0 24px 3px color-mix(in srgb, var(--cursor) 60%, transparent);
        transform: translateY(calc(var(--at) * var(--gap)));
        transition:
            transform 0.25s var(--ease),
            background-color 0.3s;
    }

    button {
        position: relative;
        width: 44px;
        height: var(--gap);
        padding: 0;
        border: 0;
        background: none;
        color: var(--text2);
        font: 500 0.85rem/1 "Sora", sans-serif;
    }

    button::before {
        content: "";
        position: absolute;
        inset: 0;
        margin: auto;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--background1);
        box-shadow: 0 0 0 1.5px var(--text3);
        transition: transform 0.3s var(--spring);
    }

    button:hover::before {
        transform: scale(1.6);
    }

    span {
        position: absolute;
        right: 100%;
        top: 50%;
        padding: 0.45rem 0.75rem;
        border-radius: 8px;
        background: var(--background2);
        opacity: 0;
        transform: translate(10px, -50%);
        transition:
            opacity 0.25s,
            transform 0.4s var(--ease);
        pointer-events: none;
    }

    button:hover span,
    button:focus-visible span {
        opacity: 1;
        transform: translate(0, -50%);
    }

    @media (max-width: 768px) {
        nav {
            right: -4px;
            --gap: 36px;
        }
    }
</style>
