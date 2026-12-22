<script lang="ts">
    import { skills, type Skill } from "$lib/skills";
    import ChargeWrapper from "../cursor/ChargeWrapper.svelte";

    let active: Skill | null = $state.raw(null);

    const legend = [
        { charge: -1, sign: "−", label: "At work" },
        { charge: 1, sign: "+", label: "In my projects" },
        { charge: 0, sign: "±", label: "Both" },
    ];
</script>

<div class="table">
    {#each skills as skill, i}
        <div class="reveal" style:--i={2 + (i % 7) + Math.floor(i / 7) * 2}>
            <ChargeWrapper charge={skill.charge} enableRotation={true}>
                <button
                    class="element"
                    class:dim={active && active !== skill}
                    onpointerenter={() => (active = skill)}
                    onpointerleave={() => (active = null)}
                    onfocus={() => (active = skill)}
                    onblur={() => (active = null)}
                >
                    <strong aria-hidden="true">{skill.symbol}</strong>
                    <span>{skill.name}</span>
                </button>
            </ChargeWrapper>
        </div>
    {/each}
    <p class="reveal" style:--i={12} aria-live="polite">
        {#if active}
            <b>{active.name}</b> {active.usedIn.join(", ")}
        {:else}
            Pick an element to see where I used it
        {/if}
    </p>
</div>

<div class="reveal" style:--i={13}>
    <ul>
        {#each legend as { charge, sign, label }}
            <li data-charge={charge}><i aria-hidden="true">{sign}</i>{label}</li>
        {/each}
    </ul>
</div>

<style>
    .table {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        gap: 10px;
    }

    .table :global(.charge-wrapper) {
        display: block;
    }

    .element {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        width: 100%;
        height: clamp(74px, 12.5vh, 112px);
        padding: 0.6rem 0.75rem;
        border: 1px solid color-mix(in srgb, var(--tint) 45%, transparent);
        border-radius: 10px;
        background: color-mix(in srgb, var(--tint) calc(7% + var(--near, 0) * 26%), var(--background1));
        color: var(--text1);
        font-family: inherit;
        text-align: left;
        box-shadow: 0 0 calc(var(--near, 0) * 34px) color-mix(in srgb, var(--tint) 45%, transparent);
        transition:
            opacity 0.3s,
            scale 0.4s var(--spring);
    }

    .element:hover,
    .element:focus-visible {
        scale: 1.1;
        border-color: var(--tint);
    }

    .element.dim {
        opacity: 0.45;
    }

    strong {
        font-size: clamp(1.5rem, 2.6vw, 2.1rem);
        font-weight: 600;
        line-height: 1;
        letter-spacing: -0.04em;
        color: var(--tint);
    }

    .element span {
        font-size: 0.78rem;
        line-height: 1.2;
        color: var(--text2);
    }

    /* Fills what the last row leaves free. */
    p {
        grid-column-end: span 3;
        align-self: center;
        margin: 0 0 0 1rem;
        color: var(--text2);
    }

    b {
        display: block;
        font-size: 1.35rem;
        letter-spacing: -0.02em;
        font-weight: 600;
        color: var(--text1);
    }

    ul {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem 1.5rem;
        margin: 1.5rem 0 0;
        padding: 0;
        list-style: none;
        font-size: 0.875rem;
        color: var(--text2);
    }

    li {
        --tint: var(--text2);
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }

    li[data-charge="1"] {
        --tint: var(--positive2);
    }

    li[data-charge="-1"] {
        --tint: var(--negative2);
    }

    i {
        display: grid;
        place-items: center;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background: var(--tint);
        color: var(--background1);
        font: 500 13px/1 var(--mono);
    }

    @media (max-width: 768px) {
        .table {
            grid-template-columns: repeat(3, 1fr);
        }

        p {
            grid-column-end: span 2;
        }
    }
</style>
