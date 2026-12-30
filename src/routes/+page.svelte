<script lang="ts">
    import { onMount } from "svelte";
    import { API_URL, LOADED, LOADING, type Comment } from "$lib/api";
    import AboutSection from "../components/sections/AboutSection.svelte";
    import ContactSection from "../components/sections/ContactSection.svelte";
    import ExperienceSection from "../components/sections/ExperienceSection.svelte";
    import ProjectsSection from "../components/sections/ProjectsSection.svelte";
    import TechnologiesSection from "../components/sections/TechnologiesSection.svelte";
    import Page from "../components/ui/Page.svelte";
    import TechnologyPlanets from "../components/TechnologyPlanets.svelte";
    import { info } from "$lib/info";
    import { firstStop, sections, stops } from "$lib/space/world";
    import { steps } from "$lib/steps";
    import SectionRail from "../components/SectionRail.svelte";
    import ThemeSwitch from "../components/ThemeSwitch.svelte";
    import Space from "../components/Space.svelte";
    import LandingPageSection from "../components/sections/LandingPageSection.svelte";
    import CustomCursor from "../components/cursor/CustomCursor.svelte";
    import ChargeSwitch from "../components/cursor/ChargeSwitch.svelte";
    import CursorTooltip from "../components/cursor/CursorTooltip.svelte";

    let apiCallStatus = $state(LOADING);
    let commentList: Comment[] = $state([]);
    /** The stop the camera is at, or on its way to. */
    let current = $state(0);

    const [jobsAt, projectsAt] = ["Experience", "Projects"].map(firstStop);
    /** The rail's dot moves through a section as its stops pass. */
    const railPlaces = stops.map(({ section }, i) => {
        const first = firstStop(section);
        const count = stops.filter((each) => each.section === section).length;
        return sections.indexOf(section) + (i - first) / count;
    });
    /** The words go on the side the black hole isn't. */
    const side = (stop: number) => -Math.sign(stops[stop].seenAt[0]);

    const fetchData = async () => {
        try {
            apiCallStatus = LOADING;
            const resp = await fetch(API_URL);
            const json = await resp.json();
            commentList = json.commentList;
            apiCallStatus = LOADED;
        } catch (e) {
            // @ts-ignore
            apiCallStatus = e.message;
        }
    };

    const goTo = (stop: number) => {
        if (stops[stop]) current = stop;
    };
    const goBy = (step: number) => goTo(current + step);

    // The arrow and page keys move between stops, except while typing.
    const handleKey = (e: KeyboardEvent) => {
        const target = e.target as HTMLElement;
        if (target.closest("input, textarea, [contenteditable]")) return;
        const down = ["ArrowDown", "PageDown"].includes(e.key);
        if (!down && !["ArrowUp", "PageUp"].includes(e.key)) return;
        e.preventDefault();
        goBy(down ? 1 : -1);
    };

    onMount(() => {
        fetchData();
    });
</script>

<svelte:head>
    <title>Anuj Dhillon - Software Engineer</title>
    <meta name="description" content="Full-stack software engineer in Bengaluru, building risk tools and AI agents at Millennium. Projects include Saambha, a tiny AI agent for the Linux desktop." />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="https://anujdhillxn.in/" />
    <meta property="og:title" content="Anuj Dhillon - Software Engineer" />
    <meta property="og:description" content="Full-stack software engineer in Bengaluru, building risk tools and AI agents at Millennium." />
    <meta name="twitter:card" content="summary" />
</svelte:head>

<svelte:window onkeydown={handleKey} />

<CustomCursor />
<CursorTooltip />
<ChargeSwitch />
<ThemeSwitch />
<SectionRail
    names={sections}
    current={sections.indexOf(stops[current].section)}
    position={railPlaces[current]}
    onselect={(i) => goTo(firstStop(sections[i]))}
/>
<div class="screen" use:steps={goBy}>
    <Space stop={current}>
        <Page stop={0} {current}>
            <LandingPageSection />
        </Page>
        <Page title="About" stop={firstStop("About")} {current}>
            <AboutSection />
        </Page>
        <Page title="Technologies" stop={firstStop("Technologies")} until={jobsAt - 1} {current}>
            <TechnologiesSection />
        </Page>
        <TechnologyPlanets />
        {#each info.experiences as job, i}
            <Page stop={jobsAt + i} {current}>
                <ExperienceSection {job} side={side(jobsAt + i)} />
            </Page>
        {/each}
        <Page title="Projects" stop={projectsAt} until={projectsAt + info.projects.length - 1} {current}>
            <div class="projects-space" aria-hidden="true"></div>
        </Page>
        {#each info.projects as project, i}
            {@const stop = projectsAt + i}
            <Page {stop} {current}>
                <ProjectsSection {project} side={side(stop)} />
            </Page>
        {/each}
        <Page title="Contact" stop={firstStop("Contact")} {current}>
            <ContactSection {commentList} {apiCallStatus} />
        </Page>
    </Space>
</div>

<style>
    .screen {
        position: relative;
        height: 100vh;
        height: 100dvh;
        overflow: hidden;
        /* Swiping and holding are the site's own: neither pans the page nor selects its text. */
        touch-action: pinch-zoom;
    }

    @media (pointer: coarse) {
        .screen :global(:not(input, textarea)) {
            user-select: none;
            -webkit-user-select: none;
            -webkit-touch-callout: none;
            -webkit-user-drag: none;
        }
    }

    /* Swiping down goes a stop back rather than reloading the page. */
    :global(html, body) {
        overscroll-behavior: none;
    }

    /* Keeps the shared Projects title pinned at the top, matching Technologies. */
    .projects-space {
        height: max(360px, 64vh);
    }

    @media (max-width: 768px) {
        .projects-space {
            height: calc(100dvh - 190px);
        }
    }
</style>
