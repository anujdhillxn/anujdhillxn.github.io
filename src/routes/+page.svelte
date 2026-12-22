<script lang="ts">
    import { API_URL, LOADED, LOADING, type Comment } from "$lib/api";
    import AboutSection from "../components/sections/AboutSection.svelte";
    import ContactSection from "../components/sections/ContactSection.svelte";
    import ExperienceSection from "../components/sections/ExperienceSection.svelte";
    import ProjectsSection from "../components/sections/ProjectsSection.svelte";
    import SkillsSection from "../components/sections/SkillsSection.svelte";
    import Section from "../components/ui/Section.svelte";
    import SectionRail from "../components/SectionRail.svelte";
    import ThemeSwitch from "../components/ThemeSwitch.svelte";
    import FieldLines from "../components/FieldLines.svelte";
    import LandingPageSection from "../components/sections/LandingPageSection.svelte";
    import CustomCursor from "../components/cursor/CustomCursor.svelte";
    import ChargeSwitch from "../components/cursor/ChargeSwitch.svelte";
    import CursorTooltip from "../components/cursor/CursorTooltip.svelte";

    let apiCallStatus = $state(LOADING);
    let commentList: Comment[] = $state([]);
    let currentSection = $state(0);
    let isNavigating = $state(false);
    let direction = $state(1);
    let scrollAccumulator = 0;
    let scrollTimeout: ReturnType<typeof setTimeout> | null = null;

    const sectionNames = ["Home", "About", "Skills", "Experience", "Projects", "Contact"];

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

    const goTo = (index: number) => {
        if (isNavigating || index === currentSection || !sectionNames[index]) return;
        isNavigating = true;
        direction = Math.sign(index - currentSection);
        currentSection = index;
        setTimeout(() => { isNavigating = false; }, 600);
    };
    const goDown = () => goTo(currentSection + 1);
    const goUp = () => goTo(currentSection - 1);

    /** Whether something under the target can still scroll that way, so it should before the section changes. */
    const canScroll = (target: EventTarget | null, down: boolean) => {
        for (let el = target as Element | null; el; el = el.parentElement) {
            const room = el.scrollHeight - el.clientHeight;
            if (room <= 1 || !/auto|scroll/.test(getComputedStyle(el).overflowY)) continue;
            if (down ? el.scrollTop < room - 1 : el.scrollTop > 1) return true;
        }
        return false;
    };

    const handleWheel = (e: WheelEvent) => {
        if (canScroll(e.target, e.deltaY > 0)) return;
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

    // The arrow and page keys move between sections, except while typing.
    const handleKey = (e: KeyboardEvent) => {
        const target = e.target as HTMLElement;
        if (target.closest("input, textarea, [contenteditable]")) return;
        const down = ["ArrowDown", "PageDown"].includes(e.key);
        if (!down && !["ArrowUp", "PageUp"].includes(e.key)) return;
        const section = document.querySelector(".content section");
        e.preventDefault();
        if (canScroll(section, down)) {
            section?.scrollBy({ top: (down ? 1 : -1) * innerHeight * 0.6, behavior: "smooth" });
        } else if (down) {
            goDown();
        } else {
            goUp();
        }
    };

    let touchStartY = 0;
    let swipeDistance = 0;
    let isScrolling = false;

    const handleTouchStart = (e: TouchEvent) => {
        swipeDistance = 0;
        isScrolling = false;
        touchStartY = e.touches[0].clientY;
    };

    const handleTouchMove = (e: TouchEvent) => {
        if (isNavigating) return;
        const distance = touchStartY - e.touches[0].clientY;
        // Once a touch scrolls the section, it does only that.
        isScrolling ||= canScroll(e.target, distance > 0);
        if (isScrolling) return;
        swipeDistance = distance;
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
<ChargeSwitch />
<ThemeSwitch />
<SectionRail names={sectionNames} current={currentSection} onselect={goTo} />
<div class="content">
    {#key currentSection}
        {#if currentSection === 0}
            <Section title="" {direction}>
                <LandingPageSection onstart={goDown} />
            </Section>
        {:else if currentSection === 1}
            <Section title="About" {direction}>
                <AboutSection />
            </Section>
        {:else if currentSection === 2}
            <Section title="Skills" {direction}>
                <SkillsSection />
            </Section>
        {:else if currentSection === 3}
            <Section title="Experience" {direction}>
                <ExperienceSection />
            </Section>
        {:else if currentSection === 4}
            <Section title="Projects" {direction}>
                <ProjectsSection />
            </Section>
        {:else if currentSection === 5}
            <Section title="Contact" {direction}>
                <ContactSection {commentList} {apiCallStatus} />
            </Section>
        {/if}
    {/key}
</div>
<FieldLines section={currentSection} />

<style>
    .content {
        height: 100vh;
        height: 100dvh;
        overflow: hidden;
    }
</style>
