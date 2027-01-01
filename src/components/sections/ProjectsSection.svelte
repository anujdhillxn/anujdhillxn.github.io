<script lang="ts">
    import type { Project } from "$lib/info";
    import { IconCodeforces, IconGithub, IconLink } from "$lib/icons";
    import CustomRenderer from "../CustomRenderer.svelte";
    import Emblem from "../ui/Emblem.svelte";
    import Points from "../ui/Points.svelte";
    import Tags from "../ui/Tags.svelte";
    import Title from "../ui/Title.svelte";

    const { project, side } = $props<{
        project: Project;
        /** The side of the page its words are on: -1 is left, 1 is right. */
        side: number;
    }>();

    const site = (url: string) => {
        if (url.includes("github.com")) return { name: "GitHub", icon: IconGithub };
        if (url.includes("codeforces.com")) return { name: "Codeforces", icon: IconCodeforces };
        return { name: "Website", icon: IconLink };
    };
</script>

<div class="project" class:right={side > 0} style:--side={side}>
    <div class="words">
        <Title title={project.title} small />
        <h2>{project.tagline}</h2>
        <Points points={project.points} />
        <Tags names={project.technologies} />
        <div class="links">
            {#each project.links as url}
                {@const { name, icon } = site(url)}
                <a href={url} target="_blank" rel="noreferrer">
                    <CustomRenderer htmlString={icon} />
                    {name}
                </a>
            {/each}
        </div>
    </div>
    <div class="emblem">
        <Emblem id={project.id} />
    </div>
</div>

<style>
    .project {
        display: grid;
        grid-template-columns: 1.1fr 1fr;
        gap: clamp(1rem, 4vw, 3.5rem);
        align-items: center;
        padding-top: clamp(4.5rem, 11vh, 7.5rem);
        transform-style: preserve-3d;
    }

    .words {
        transform-style: preserve-3d;
        transform: rotateY(calc(var(--side) * -12deg));
    }

    /* Turned about its outer edge, which would otherwise come forward and under the rail. */
    .right .words {
        order: 1;
        transform-origin: right;
    }

    .right {
        grid-template-columns: 1fr 1.1fr;
    }

    .emblem {
        height: min(460px, 52vh);
        transform: translateZ(70px);
    }

    h2 {
        margin: 0 0 0.7rem;
        font-size: clamp(1.1rem, 1.8vw, 1.3rem);
        font-weight: 500;
        color: var(--text1);
    }

    .links {
        display: flex;
        gap: 1.75rem;
        margin-top: 0.8rem;
    }

    .links a {
        display: flex;
        align-items: center;
        gap: 0.6rem;
        padding: 0.4rem 0;
        font-weight: 500;
        color: var(--text2);
        text-decoration: none;
        transition: color 0.3s;
    }

    .links a:hover {
        color: var(--lit);
    }

    .links :global(svg) {
        width: 1.4rem;
        height: 1.4rem;
        fill: var(--lit);
    }

    /* A short laptop window: keeps the title clear of the Projects header. */
    @media (min-width: 769px) and (max-height: 740px) {
        .project {
            padding-top: 7rem;
        }

        .words {
            zoom: 0.82;
        }
    }

    @media (max-width: 768px) {
        .project,
        .right {
            grid-template-columns: 1fr;
            gap: 0.75rem;
            padding-top: 3.75rem;
        }

        .words {
            transform: none;
        }

        .right .words {
            order: 0;
        }

        .emblem {
            order: -1;
            height: 190px;
        }
    }
</style>
