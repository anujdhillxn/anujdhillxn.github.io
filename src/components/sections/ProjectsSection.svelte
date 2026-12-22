<script lang="ts">
    import { info } from "$lib/info";
    import ChargeWrapper from "../cursor/ChargeWrapper.svelte";
    import CustomRenderer from "../CustomRenderer.svelte";
    import Card from "../ui/Card.svelte";
    import Emblem from "../ui/Emblem.svelte";

    let selected = $state(info.projects[0]);

    const linkName = (url: string) => {
        if (url.includes("github.com")) return "GitHub";
        if (url.includes("npmjs.com")) return "npm";
        if (url.includes("codeforces.com")) return "Codeforces";
        return "Website";
    };
</script>

<div class="projects">
    <div class="names" role="group" aria-label="Projects">
        {#each info.projects as project, i}
            <div class="reveal" style:--i={2 + i}>
                <ChargeWrapper charge={i % 2 ? 1 : -1}>
                    <button
                        aria-pressed={selected.id === project.id}
                        onclick={() => (selected = project)}
                        onpointerenter={(e) => e.pointerType === "mouse" && (selected = project)}
                    >
                        {project.title}
                    </button>
                </ChargeWrapper>
            </div>
        {/each}
    </div>
    <div class="reveal" style:--i={4}>
        <Card>
            {#key selected.id}
                <div class="detail">
                    <div class="emblem"><Emblem id={selected.id} /></div>
                    <p>{selected.description}</p>
                    <ul>
                        {#each selected.skills.split(",") as skill}
                            <li>{skill.trim()}</li>
                        {/each}
                    </ul>
                    <div class="links">
                        {#each selected.links as link}
                            <a href={link.url} target="_blank" rel="noreferrer">
                                <CustomRenderer htmlString={link.icon} />
                                {linkName(link.url)}
                            </a>
                        {/each}
                    </div>
                </div>
            {/key}
        </Card>
    </div>
</div>

<style>
    .projects {
        display: grid;
        grid-template-columns: 1fr 1.15fr;
        gap: clamp(1.5rem, 5vw, 4rem);
        align-items: center;
    }

    .names button {
        padding: 0.5rem 0;
        border: 0;
        background: none;
        font: 600 clamp(1.6rem, 3.3vw, 2.75rem) / 1.15 "Sora", sans-serif;
        letter-spacing: -0.035em;
        text-align: left;
        color: var(--text3);
        transition:
            color 0.3s,
            translate 0.5s var(--ease);
    }

    .names button[aria-pressed="true"] {
        color: var(--tint);
        translate: 18px 0;
        text-shadow: 0 0 34px color-mix(in srgb, var(--tint) 55%, transparent);
    }

    .detail {
        display: flex;
        flex-direction: column;
        gap: 1.1rem;
        min-height: 440px;
        animation: swap 0.6s var(--ease);
    }

    @keyframes swap {
        from {
            opacity: 0;
            transform: translateY(16px);
        }
    }

    .emblem {
        height: 210px;
    }

    p {
        margin: 0;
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

    li {
        padding: 0.2rem 0.7rem;
        border: 1px solid var(--line);
        border-radius: 99px;
        font-size: 0.8rem;
        color: var(--text2);
    }

    .links {
        display: flex;
        gap: 1.75rem;
        margin-top: auto;
    }

    .links a {
        display: flex;
        align-items: center;
        gap: 0.6rem;
        padding: 0.4rem 0;
        font-weight: 500;
        color: var(--text1);
        text-decoration: none;
        transition: color 0.3s;
    }

    .links a:hover {
        color: var(--cursor);
    }

    .links :global(svg) {
        width: 1.4rem;
        height: 1.4rem;
        fill: currentColor;
    }

    @media (max-width: 768px) {
        .projects {
            grid-template-columns: 1fr;
        }

        .names button {
            padding: 0.25rem 0;
        }

        .emblem {
            height: 160px;
        }

        .detail {
            min-height: 0;
        }
    }
</style>
