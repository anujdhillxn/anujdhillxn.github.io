<script lang="ts">
    import { info } from "$lib/info";
    import CustomRenderer from "../CustomRenderer.svelte";
    import CommentSection from "../CommentSection.svelte";
    import ChargeWrapper from "../cursor/ChargeWrapper.svelte";

    const { apiCallStatus, commentList } = $props();

    const siteName = (url: string) => {
        const host = new URL(url).hostname.replace("www.", "").split(".")[0];
        return host[0].toUpperCase() + host.slice(1);
    };
</script>

<div>
    <ChargeWrapper charge={-1}>
        <a class="email" href="mailto:{info.email}">{info.email}</a>
    </ChargeWrapper>
</div>

<div class="sites">
    {#each info.links as link, i}
        <div>
            <ChargeWrapper charge={i % 2 ? 1 : -1} enableRotation={true}>
                <a href={link.url} target="_blank" rel="noreferrer" aria-label={siteName(link.url)}>
                    <CustomRenderer htmlString={link.icon} />
                </a>
            </ChargeWrapper>
        </div>
    {/each}
</div>

<CommentSection {apiCallStatus} {commentList} />

<style>
    .email {
        font-size: clamp(1.05rem, 3.9vw, 3.1rem);
        font-weight: 300;
        letter-spacing: -0.035em;
        color: var(--text1);
        text-decoration: none;
        background: linear-gradient(90deg, var(--negative2), var(--positive2)) 0 100% / 100% 2px no-repeat;
        padding-bottom: 0.2em;
        transition: background-size 0.6s var(--ease);
    }

    .email:hover {
        background-size: 100% 6px;
    }

    .email {
        display: block;
        width: fit-content;
    }

    .sites {
        transform-style: preserve-3d;
        display: flex;
        flex-wrap: wrap;
        gap: 0.9rem;
        margin-top: 2.5rem;
    }

    .sites a {
        display: grid;
        place-items: center;
        width: 68px;
        height: 68px;
        border: 1px solid color-mix(in srgb, var(--tint) 50%, transparent);
        border-radius: 50%;
        background: color-mix(in srgb, var(--tint) calc(8% + var(--near, 0) * 25%), var(--background1));
        box-shadow: 0 0 calc(var(--near, 0) * 40px) color-mix(in srgb, var(--tint) 50%, transparent);
        color: var(--text1);
        transition:
            background-color 0.3s,
            color 0.3s;
    }

    .sites a:hover {
        background: var(--tint);
        color: var(--background1);
    }

    .sites :global(svg) {
        width: 1.7rem;
        height: 1.7rem;
        fill: currentColor;
    }

    @media (max-width: 768px) {
        .sites a {
            width: 56px;
            height: 56px;
        }
    }
</style>
