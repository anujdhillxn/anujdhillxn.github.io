<script lang="ts">
    import type { Experience } from "$lib/info";
    import { IconLinkedin } from "$lib/icons";
    import Card from "../ui/Card.svelte";
    import Tags from "../ui/Tags.svelte";
    import Title from "../ui/Title.svelte";

    const { job, side } = $props<{
        job: Experience;
        /** -1 on the left of the page, 1 on the right. */
        side: number;
    }>();
</script>

<div class="job" class:right={side > 0} style:--side={side}>
    <p class="dates">{job.startMonth} – {job.endMonth}</p>
    <Title title={job.employer} />
    <Card>
        <h2>{job.role}</h2>
        <p>{job.description}</p>
        <div class="bottom">
            <Tags names={job.technologies} />
            {#if job.linkedinUrl}
                <a href={job.linkedinUrl} target="_blank" rel="noreferrer" aria-label="{job.employer} on LinkedIn">
                    {@html IconLinkedin}
                </a>
            {/if}
        </div>
    </Card>
</div>

<style>
    .job {
        max-width: 660px;
        transform-style: preserve-3d;
        transform: rotateY(calc(var(--side) * -13deg));
    }

    .right {
        margin-left: auto;
    }

    .dates {
        margin: 0 0 0.5rem;
        font-size: clamp(1.1rem, 2vw, 1.4rem);
        color: var(--text2);
    }

    h2 {
        margin: 0 0 0.6rem;
        font-size: 1.2rem;
        font-weight: 500;
    }

    p {
        margin: 0 0 1.4rem;
        color: var(--text2);
    }

    .bottom {
        display: flex;
        align-items: end;
        justify-content: space-between;
        gap: 1.5rem;
    }

    a {
        display: grid;
        color: var(--text3);
        transition: color 0.3s;
    }

    a:hover {
        color: var(--lit);
    }

    a :global(svg) {
        width: 1.6rem;
        height: 1.6rem;
        fill: currentColor;
    }

    @media (max-width: 768px) {
        .job {
            transform: rotateY(calc(var(--side) * -5deg));
        }
    }
</style>
