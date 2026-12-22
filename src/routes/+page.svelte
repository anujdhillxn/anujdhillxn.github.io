<script lang="ts">
    import { API_URL, LOADED, LOADING, type Comment } from "$lib/api";
    import AboutSection from "../components/sections/AboutSection.svelte";
    import ContactSection from "../components/sections/ContactSection.svelte";
    import ExperienceSection from "../components/sections/ExperienceSection.svelte";
    import ProjectsSection from "../components/sections/ProjectsSection.svelte";
    import SkillsSection from "../components/sections/SkillsSection.svelte";
    import Section from "../components/ui/Section.svelte";
    import Navbar from "../components/Navbar.svelte";
    import LandingPageSection from "../components/sections/LandingPageSection.svelte";
    import CustomCursor from "../components/cursor/CustomCursor.svelte";
    import CursorTooltip from "../components/cursor/CursorTooltip.svelte";
    import { createIonosphere, type Ionosphere } from "ions-rs";
    import { untrack } from "svelte";
    import { cursorCharge } from "$lib/cursorCharge";
    // import ThemeSwitcher from "../components/ThemeSwitcher.svelte";

    let apiCallStatus = $state(LOADING);
    let commentList: Comment[] = $state([]);
    let currentSection = $state(0);
    let isNavigating = $state(false);
    let showNavigation = $state(false);
    let scrollAccumulator = 0;
    let scrollTimeout: ReturnType<typeof setTimeout> | null = null;

    function showNavigationButtons() {
        showNavigation = true;
    }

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

    const goDown = () => {
        if (isNavigating || currentSection >= 5) return;
        isNavigating = true;
        currentSection++;
        setTimeout(() => { isNavigating = false; }, 500);
    };

    const goUp = () => {
        if (isNavigating || currentSection <= 0) return;
        isNavigating = true;
        currentSection--;
        setTimeout(() => { isNavigating = false; }, 500);
    };

    const handleWheel = (e: WheelEvent) => {
        e.preventDefault();
        if (isNavigating) return;

        // Accumulate scroll deltas
        scrollAccumulator += e.deltaY;

        // Clear existing timeout
        if (scrollTimeout) {
            clearTimeout(scrollTimeout);
        }

        // Set a timeout to reset the accumulator if scrolling stops
        scrollTimeout = setTimeout(() => {
            scrollAccumulator = 0;
        }, 150);

        // Threshold to trigger navigation (touchpad generates small values, mouse wheel generates large values)
        const threshold = 100;

        if (Math.abs(scrollAccumulator) >= threshold) {
            if (scrollAccumulator > 0) {
                goDown();
            } else {
                goUp();
            }
            scrollAccumulator = 0;
            if (scrollTimeout) {
                clearTimeout(scrollTimeout);
                scrollTimeout = null;
            }
        }
    };

    // The keys that scroll a page move between sections, except while typing.
    const handleKey = (e: KeyboardEvent) => {
        const target = e.target as HTMLElement;
        if (target.closest("input, textarea, [contenteditable]")) return;
        if (["ArrowDown", "PageDown", " "].includes(e.key)) {
            e.preventDefault();
            goDown();
        } else if (["ArrowUp", "PageUp"].includes(e.key)) {
            e.preventDefault();
            goUp();
        }
    };

    let touchStartY = 0;
    let swipeDistance = 0;

    const handleTouchStart = (e: TouchEvent) => {
        touchStartY = e.touches[0].clientY;
    };

    const handleTouchMove = (e: TouchEvent) => {
        if (isNavigating) return;
        swipeDistance = touchStartY - e.touches[0].clientY;
        const maxPreviewDistance = 30; // Max distance to show preview

        // Calculate preview offset (limited to maxPreviewDistance)
        const previewOffset = Math.max(-maxPreviewDistance, Math.min(maxPreviewDistance, swipeDistance));

        // Calculate opacity change (fade slightly as you swipe)
        const opacityChange = Math.abs(previewOffset) / maxPreviewDistance * 0.3;

        const content = document.querySelector('.content') as HTMLElement;
        if (content) {
            content.style.transform = `translateY(${-previewOffset}px)`;
            content.style.opacity = `${1 - opacityChange}`;
            content.style.transition = 'none';
        }
    };

    const handleTouchEnd = () => {
        const content = document.querySelector('.content') as HTMLElement;

        if (isNavigating) {
            if (content) {
                content.style.transform = '';
                content.style.transition = '';
            }
            return;
        }

        const minSwipeDistance = 50; // Minimum distance for a swipe

        if (Math.abs(swipeDistance) > minSwipeDistance) {
            if (swipeDistance > 0) {
                // Swiped up - go down
                goDown();
            } else {
                // Swiped down - go up
                goUp();
            }
            swipeDistance = 0;
        }

        // Reset transform and opacity
        if (content) {
            content.style.transform = '';
            content.style.opacity = '';
            content.style.transition = 'transform 0.3s ease-out, opacity 0.3s ease-out';
        }
    };

    $effect(() => {
        fetchData();

        const content = document.querySelector('.content');
        content?.addEventListener('wheel', handleWheel as any, { passive: false });
        content?.addEventListener('touchstart', handleTouchStart as any, { passive: true });
        content?.addEventListener('touchmove', handleTouchMove as any, { passive: true });
        content?.addEventListener('touchend', handleTouchEnd as any, { passive: true });

        return () => {
            content?.removeEventListener('wheel', handleWheel as any);
            content?.removeEventListener('touchstart', handleTouchStart as any);
            content?.removeEventListener('touchmove', handleTouchMove as any);
            content?.removeEventListener('touchend', handleTouchEnd as any);
        };
    })

    let ionosphere: Ionosphere | undefined = $state();
    // Made once; the cursor's charge changes it in place below.
    $effect(() => {
        // The body's colour as the browser resolves it (light-dark() included), as rgb().
        const background = getComputedStyle(document.body).backgroundColor;
        const isMobile = window.innerWidth <= 768;
        let gone = false;

        createIonosphere('ionsCanvas', {
            background,
            trailLength: isMobile ? 5 : 30,
            connectionReach: isMobile ? 50 : 200,
            cursorCharge: untrack(() => $cursorCharge),
            cursorRadius: 20,
        }).then((ions) => {
            if (gone) return ions.destroy();
            ionosphere = ions;
            ions.start();
        });

        return () => {
            gone = true;
            ionosphere?.destroy();
            ionosphere = undefined;
        };
    });

    $effect(() => {
        ionosphere?.updateConfig({ cursorCharge: $cursorCharge });
    });

</script>

<svelte:head>
    <title>Anuj Dhillon - Software Engineer</title>
    <meta name="description" content="Full-stack software engineer in Bengaluru, building risk tools and AI agents at Millennium. Projects include Saambha, a voice assistant for the Linux desktop, and Ions.rs." />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="https://anujdhillxn.in/" />
    <meta property="og:title" content="Anuj Dhillon - Software Engineer" />
    <meta property="og:description" content="Full-stack software engineer in Bengaluru, building risk tools and AI agents at Millennium." />
    <meta name="twitter:card" content="summary" />
</svelte:head>

<svelte:window onkeydown={handleKey} />

<CustomCursor />
<CursorTooltip />
<!-- <div class="navbar-container" style:opacity={showNavigation ? 1 : 0} style:transition="opacity 0.5s ease-out">
    {#if showNavigation}
        <Navbar {currentSection} {goUp} {goDown} />
    {/if}
</div> -->
<div class="content">
    {#key currentSection}
        {#if currentSection === 0}
            <Section title="">
                <LandingPageSection {showNavigationButtons} />
            </Section>
        {:else if currentSection === 1}
            <Section title="About">
                <AboutSection />
            </Section>
        {:else if currentSection === 2}
            <Section title="Skills">
                <SkillsSection />
            </Section>
        {:else if currentSection === 3}
            <Section title="Experience">
                <ExperienceSection />
            </Section>
        {:else if currentSection === 4}
            <Section title="Projects">
                <ProjectsSection />
            </Section>
        {:else if currentSection === 5}
            <Section title="Contact">
                <ContactSection {commentList} {apiCallStatus} />
            </Section>
        {/if}
    {/key}
</div>
<canvas id='ionsCanvas'></canvas>
<style>
    #ionsCanvas {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        z-index: -1;
    }
    .navbar-container {
        height: 10vh;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0 1rem;
    }

    @media screen and (max-width: 768px) {
        .navbar-container {
            padding: 0;
        }
    }

    .content {
        height: 100vh;
        overflow: hidden;
    }
    :global(p, li) {
        color: var(--text3);
    }
</style>