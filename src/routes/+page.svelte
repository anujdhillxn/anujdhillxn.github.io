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
    import SectionRail from "../components/SectionRail.svelte";
    import ThemeSwitch from "../components/ThemeSwitch.svelte";
    import Space from "../components/Space.svelte";
    import LandingPageSection from "../components/sections/LandingPageSection.svelte";
    import CustomCursor from "../components/cursor/CustomCursor.svelte";
    import ChargeSwitch from "../components/cursor/ChargeSwitch.svelte";
    import CursorTooltip from "../components/cursor/CursorTooltip.svelte";

    let apiCallStatus = $state(LOADING);
    let commentList: Comment[] = $state([]);
    let scroller: HTMLElement;
    /** Where the camera is on its route: 2.5 is halfway between the third stop and the fourth. */
    let progress = $state(0);
    const current = $derived(Math.round(progress));

    /** How far to scroll from one stop to the next, as a part of the screen's height. */
    const STEP = 0.8;
    const [jobsAt, projectsAt] = ["Experience", "Projects"].map(firstStop);
    /** The rail's dot glides through a section as its stops pass. */
    const railPlaces = stops.map(({ section }, i) => {
        const first = firstStop(section);
        const count = stops.filter((each) => each.section === section).length;
        return sections.indexOf(section) + (i - first) / count;
    });
    const railPosition = (at: number) => {
        const from = Math.floor(at);
        return railPlaces[from] + ((railPlaces[from + 1] ?? railPlaces[from]) - railPlaces[from]) * (at - from);
    };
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

    const stepSize = () => scroller.clientHeight * STEP;
    const follow = () => (progress = Math.min(stops.length - 1, Math.max(0, scroller.scrollTop / stepSize())));
    /** Straight to a stop: the camera flies there by itself. */
    const goTo = (stop: number) => {
        if (stops[stop]) scroller.scrollTo({ top: stop * stepSize(), behavior: "instant" });
    };
    const goDown = () => goTo(current + 1);
    const goUp = () => goTo(current - 1);
    const handleResize = () => scroller.scrollTo({ top: progress * stepSize(), behavior: "instant" });

    // The arrow and page keys move between stops, except while typing.
    const handleKey = (e: KeyboardEvent) => {
        const target = e.target as HTMLElement;
        if (target.closest("input, textarea, [contenteditable]")) return;
        // Space would scroll the page: here it only presses buttons.
        if (e.key === " " && !target.closest("button")) e.preventDefault();
        const down = ["ArrowDown", "PageDown"].includes(e.key);
        if (!down && !["ArrowUp", "PageUp"].includes(e.key)) return;
        e.preventDefault();
        if (down) goDown();
        else goUp();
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

<svelte:window onkeydown={handleKey} onresize={handleResize} />

<CustomCursor />
<CursorTooltip />
<ChargeSwitch />
<ThemeSwitch />
<SectionRail
    names={sections}
    current={sections.indexOf(stops[current].section)}
    position={railPosition(progress)}
    onselect={(i) => goTo(firstStop(sections[i]))}
/>
<div class="scroller" bind:this={scroller} onscroll={follow}>
    <div class="screen">
        <Space {progress}>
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
            {#each info.projects as project, i}
                {@const stop = projectsAt + i}
                <Page {stop} {current}>
                    <ProjectsSection
                        {project}
                        side={side(stop)}
                        place="{i + 1} of {info.projects.length}"
                    />
                </Page>
            {/each}
            <Page title="Contact" stop={firstStop("Contact")} {current}>
                <ContactSection {commentList} {apiCallStatus} />
            </Page>
        </Space>
    </div>
    <div aria-hidden="true" style:height="{(stops.length - 1) * STEP * 100}%"></div>
</div>

<style>
    /* The page scrolls for real, while the screen stays put and shows where the camera has got to. */
    .scroller {
        height: 100vh;
        height: 100dvh;
        overflow: hidden auto;
        overscroll-behavior: none;
        scrollbar-width: none;
    }

    .screen {
        position: sticky;
        top: 0;
        height: 100%;
        overflow: hidden;
    }
</style>
