import { HOLD_MS, HOLD_SLACK } from "./pointer";

/** How far to scroll or swipe for a step, in pixels. */
const WHEEL_STEP = 100;
const SWIPE_STEP = 50;
/** After a step the wheel rests, so one flick never takes two. */
const REST_MS = 600;
/** Scrolling this long after the last is a new gesture. */
const PAUSE_MS = 150;

/** Whether something under the target can still scroll that way, so it should instead. */
function canScroll(target: EventTarget | null, isDown: boolean): boolean {
    for (let el = target as Element | null; el; el = el.parentElement) {
        const room = el.scrollHeight - el.clientHeight;
        if (room <= 1 || !/auto|scroll/.test(getComputedStyle(el).overflowY)) continue;
        if (isDown ? el.scrollTop < room - 1 : el.scrollTop > 1) return true;
    }
    return false;
}

/** Turns scrolling and swiping over the element into whole steps: 1 is down and -1 up. */
export function steps(el: HTMLElement, onStep: (direction: 1 | -1) => void) {
    let scrolled = 0;
    let lastDelta = 0;
    let lastWheel = 0;
    let restUntil = 0;

    const handleWheel = (e: WheelEvent) => {
        if (e.ctrlKey || canScroll(e.target, e.deltaY > 0)) return;
        e.preventDefault();
        // Some browsers count lines rather than pixels.
        const delta = e.deltaMode === WheelEvent.DOM_DELTA_LINE ? e.deltaY * 40 : e.deltaY;
        const isNew = e.timeStamp - lastWheel > PAUSE_MS || delta * lastDelta < 0;
        // A touchpad keeps scrolling for a while after the fingers lift, ever more slowly.
        const isFading = !isNew && Math.abs(delta) < Math.abs(lastDelta);
        lastWheel = e.timeStamp;
        lastDelta = delta;
        if (isNew) scrolled = 0;
        if (isFading || e.timeStamp < restUntil) return;
        scrolled += delta;
        if (Math.abs(scrolled) < WHEEL_STEP) return;
        onStep(scrolled > 0 ? 1 : -1);
        scrolled = 0;
        restUntil = e.timeStamp + REST_MS;
    };

    /** Where the finger went down, until it has made its step or scrolled something else. */
    let startY: number | null = null;
    let startTime = 0;
    let isSwiping = false;

    const handleTouchStart = (e: TouchEvent) => {
        startY = e.touches.length === 1 ? e.touches[0].clientY : null;
        startTime = e.timeStamp;
        isSwiping = false;
    };
    const handleTouchMove = (e: TouchEvent) => {
        if (startY === null) return;
        const distance = startY - e.touches[0].clientY;
        isSwiping ||= Math.abs(distance) > HOLD_SLACK;
        // A finger that rested first is holding the cursor.
        const isHeld = !isSwiping && e.timeStamp - startTime >= HOLD_MS;
        if (isHeld || canScroll(e.target, distance > 0)) startY = null;
        else if (Math.abs(distance) >= SWIPE_STEP) {
            startY = null;
            onStep(distance > 0 ? 1 : -1);
        }
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    el.addEventListener("touchstart", handleTouchStart, { passive: true });
    el.addEventListener("touchmove", handleTouchMove, { passive: true });
    return {
        destroy() {
            el.removeEventListener("wheel", handleWheel);
            el.removeEventListener("touchstart", handleTouchStart);
            el.removeEventListener("touchmove", handleTouchMove);
        },
    };
}
