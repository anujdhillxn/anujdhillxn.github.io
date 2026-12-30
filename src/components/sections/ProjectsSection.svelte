<script lang="ts">
    import type { Project } from "$lib/info";
    import CustomRenderer from "../CustomRenderer.svelte";
    import Emblem from "../ui/Emblem.svelte";
    import Tags from "../ui/Tags.svelte";
    import Title from "../ui/Title.svelte";

    const { project, side, place } = $props<{
        project: Project;
        /** The side of the page its words are on: -1 is left, 1 is right. */
        side: number;
        /** Such as "2 of 5". */
        place: string;
    }>();

    const linkName = (url: string) => {
        if (url.includes("github.com")) return "GitHub";
        if (url.includes("codeforces.com")) return "Codeforces";
        return "Website";
    };
</script>

<div class="project" class:right={side > 0} style:--side={side}>
    <div class="words">
        <p class="place">Project {place}</p>
        <Title title={project.title} small />
        <p class="description">{project.description}</p>
        <Tags names={project.technologies} />
        <div class="links">
            {#each project.links as link}
                <a href={link.url} target="_blank" rel="noreferrer">
                    <CustomRenderer htmlString={link.icon} />
                    {linkName(link.url)}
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
        transform-style: preserve-3d;
    }

    .words {
        transform-style: preserve-3d;
        transform: rotateY(calc(var(--side) * -12deg));
    }

    .right .words {
        order: 1;
    }

    .right {
        grid-template-columns: 1fr 1.1fr;
    }

    .emblem {
        height: min(520px, 58vh);
        transform: translateZ(70px);
    }

    .description {
        margin: 0 0 1.4rem;
        max-width: 54ch;
        color: var(--text2);
    }

    .place {
        margin: 0 0 0.5rem;
        font-size: 1.1rem;
        color: var(--text2);
        transform: translateZ(50px);
    }

    .links {
        display: flex;
        gap: 1.75rem;
        margin-top: 1.4rem;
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
        .project,
        .right {
            grid-template-columns: 1fr;
        }

        .words {
            transform: none;
        }

        .place {
            transform: none;
        }

        .right .words {
            order: 0;
        }

        .emblem {
            order: -1;
            height: 250px;
        }
    }
</style>
