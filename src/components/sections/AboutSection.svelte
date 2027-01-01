<script lang="ts">
    import Button from "../ui/Button.svelte";
    import ChargeWrapper from "../cursor/ChargeWrapper.svelte";
    import { info } from "$lib/info";

    const links = [
        {
            label: "Watch this",
            detail: "Attack on Titan",
            url: "https://www.imdb.com/title/tt2560140/",
        },
        {
            label: "Come here",
            detail: "Cult, Indiranagar",
            url: "https://www.google.com/maps/place/cult+indiranagar+6th+main/data=!4m2!3m1!1s0x3bae1792bc4dcc21:0x4a05ef69eabd2b18?sa=X&ved=1t:242&ictx=111",
        },
        {
            label: "Blend?",
            detail: "Spotify",
            url: "https://open.spotify.com/blend/taste-match/fd74444c446e314f?si=3IfrrGXtQeqGSwvBBKIfWg&fallback=getapp&blendDecoration=5f9c38d2",
        },
        { label: "Contribute", detail: "Lucive", url: "https://github.com/anujdhillxn/lucive" },
        {
            label: "2s?",
            detail: "Brawlhalla",
            url: "https://store.steampowered.com/app/291550/Brawlhalla/",
        },
    ];
</script>

<div class="about">
    <div class="left">
        <p class="lead">I care about good code.</p>
        <p>Most of it is knowing what to leave out.</p>
        <div class="cv">
            <ChargeWrapper charge={-1}>
                <Button href={info.cvLink} target="_blank">Download CV</Button>
            </ChargeWrapper>
        </div>
    </div>
    <div class="right">
        <h2>Know me better</h2>
        <ul>
            {#each links as link, i}
                <li>
                    <ChargeWrapper charge={i % 2 ? 1 : -1}>
                        <a href={link.url} target="_blank" rel="noreferrer">
                            <strong>{link.label}</strong>
                            <span>{link.detail}</span>
                        </a>
                    </ChargeWrapper>
                </li>
            {/each}
        </ul>
    </div>
</div>

<style>
    .about {
        display: grid;
        grid-template-columns: 1.15fr 1fr;
        gap: clamp(2rem, 7vw, 6rem);
        transform-style: preserve-3d;
    }

    /* Two panes turned towards you, the right one further out. */
    @media (min-width: 769px) {
        .left {
            transform: rotateY(11deg);
        }

        .right {
            /* Turned about its outer edge, which would otherwise come forward and under the rail. */
            transform-origin: right;
            transform: rotateY(-15deg);
        }
    }

    p {
        max-width: 46ch;
        margin: 0 0 1rem;
        font-size: 1.1rem;
        color: var(--text2);
    }

    .lead {
        font-size: clamp(1.6rem, 3vw, 2.5rem);
        font-weight: 300;
        line-height: 1.25;
        letter-spacing: -0.02em;
        color: var(--text1);
        text-wrap: balance;
    }

    .cv {
        margin-top: 2rem;
    }

    h2 {
        margin: 0 0 0.75rem;
        font-size: 1.1rem;
        font-weight: 500;
        color: var(--text3);
    }

    ul {
        margin: 0;
        padding: 0;
        list-style: none;
    }

    li {
        border-bottom: 1px solid var(--line);
    }

    li :global(.charge-wrapper) {
        display: block;
    }

    a {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 1rem;
        padding: 0.7rem 0;
        color: var(--text1);
        text-decoration: none;
    }

    strong {
        font-size: clamp(1.25rem, 2.2vw, 1.75rem);
        font-weight: 600;
        letter-spacing: -0.02em;
        color: color-mix(in oklab, var(--tint) calc(35% + var(--near, 0) * 80%), var(--text1));
        transition: translate 0.4s var(--ease);
    }

    a:hover strong {
        translate: 12px 0;
        color: var(--tint);
    }

    a span {
        font-size: 0.9rem;
        color: var(--text3);
    }

    @media (max-width: 768px) {
        .about {
            grid-template-columns: 1fr;
        }
    }
</style>
