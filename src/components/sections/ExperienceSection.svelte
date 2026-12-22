<script lang="ts">
    import { info } from "$lib/info";
    import { IconLinkedin } from "$lib/icons";
    import Card from "../ui/Card.svelte";
    import ChargeWrapper from "../cursor/ChargeWrapper.svelte";
</script>

<ol>
    {#each info.experiences as item, i}
        <li class="reveal" style:--i={2 + i * 3} data-charge={i % 2 ? 1 : -1}>
            <Card>
                <div class="top">
                    <ChargeWrapper charge={i % 2 ? 1 : -1} enableRotation={true}>
                        <h2>{item.employer}</h2>
                    </ChargeWrapper>
                    <span class="dates">{item.startMonth} – {item.endMonth}</span>
                </div>
                <h3>{item.role}</h3>
                <p>{item.description}</p>
                <div class="bottom">
                    <ul>
                        {#each item.skills.split(",") as skill}
                            <li>{skill.trim()}</li>
                        {/each}
                    </ul>
                    {#if item.linkedinUrl}
                        <a href={item.linkedinUrl} target="_blank" rel="noreferrer" aria-label="{item.employer} on LinkedIn">
                            {@html IconLinkedin}
                        </a>
                    {/if}
                </div>
            </Card>
        </li>
    {/each}
</ol>

<style>
    ol {
        position: relative;
        display: grid;
        gap: 1.5rem;
        margin: 0;
        padding: 0 0 0 3.5rem;
        list-style: none;
    }

    /* The beam the jobs hang from, with a pulse running up to the present one. */
    ol::before,
    ol::after {
        content: "";
        position: absolute;
        left: 11px;
        width: 2px;
    }

    ol::before {
        inset-block: 0;
        background: linear-gradient(var(--negative2), var(--positive2));
        opacity: 0.6;
    }

    ol::after {
        height: 70px;
        top: 0;
        background: linear-gradient(var(--text1), transparent);
        animation: climb 3.2s ease-in infinite;
    }

    @keyframes climb {
        from {
            top: calc(100% - 70px);
            opacity: 0;
        }
        30% {
            opacity: 1;
        }
        to {
            top: 0;
            opacity: 0;
        }
    }

    ol > li {
        --tint: var(--negative2);
        position: relative;
    }

    ol > li[data-charge="1"] {
        --tint: var(--positive2);
    }

    ol > li::before {
        content: "";
        position: absolute;
        z-index: 1;
        left: calc(-3.5rem + 2px);
        top: 2.4rem;
        width: 20px;
        height: 20px;
        box-sizing: border-box;
        border: 5px solid var(--background1);
        border-radius: 50%;
        background: var(--tint);
        box-shadow:
            0 0 0 2px var(--tint),
            0 0 26px 4px color-mix(in srgb, var(--tint) 60%, transparent);
    }

    .top,
    .bottom {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 0.5rem 1.5rem;
    }

    h2 {
        margin: 0;
        font-size: clamp(1.75rem, 3.4vw, 2.75rem);
        font-weight: 700;
        letter-spacing: -0.035em;
        color: var(--tint);
        text-shadow: 0 0 calc(var(--near, 0) * 32px) var(--tint);
    }

    .dates {
        color: var(--text2);
        font-variant-numeric: tabular-nums;
    }

    h3 {
        margin: 0.35rem 0 0.6rem;
        font-size: 1.1rem;
        font-weight: 500;
        color: var(--text1);
    }

    p {
        margin: 0 0 1.1rem;
        color: var(--text2);
    }

    ul {
        display: flex;
        flex-wrap: wrap;
        gap: 0.4rem;
        margin: 0;
        padding: 0;
        list-style: none;
    }

    ul li {
        padding: 0.2rem 0.7rem;
        border: 1px solid var(--line);
        border-radius: 99px;
        font-size: 0.8rem;
        color: var(--text2);
    }

    a {
        display: grid;
        color: var(--text3);
        transition: color 0.3s;
    }

    a:hover {
        color: var(--tint);
    }

    a :global(svg) {
        width: 1.6rem;
        height: 1.6rem;
        fill: currentColor;
    }

    @media (max-width: 768px) {
        ol {
            padding-left: 2.25rem;
        }

        ol > li::before {
            left: calc(-2.25rem + 2px);
        }
    }
</style>
