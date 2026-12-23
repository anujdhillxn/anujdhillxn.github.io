import { Glide, type Camera } from "./camera";
import { add, length, subtract, type Vec3 } from "./vector";
import { firstStop, focalLength, holes, lookAxes, orbitPoint, planets, ROW, viewAt, type Planet } from "./world";

/** How far in front of the camera a page floats, when the camera is at its stop. */
const PAGE_DISTANCE = 9;
const PLANETS_STOP = firstStop("Technologies");
/** Room kept free around a page, for the controls. */
const MARGIN = 150;

/** "panes" are the flat parts a page is made of, and "until" is the last stop it is at. */
type Page = { el: HTMLElement; panes: HTMLElement[]; height: number; stop: number; until: number; shown: number; glide: Glide };
/** Something round that always faces the camera: a planet, or a moon of it when it has a turn. */
type Ball = { el: HTMLElement; width: number; size: number; planet: Planet; turn?: number };

/** Reading sizes while drawing would lay the page out again every frame. */
const watchSize = (el: HTMLElement, onResize: () => void) => {
    const observer = new ResizeObserver(onResize);
    observer.observe(el);
    return () => observer.disconnect();
};

/** The outermost flat elements: fading anything around them would flatten its depth, and shift what is in it. */
const panesOf = (el: HTMLElement): HTMLElement[] =>
    getComputedStyle(el).transformStyle === "preserve-3d"
        ? [...el.children].flatMap((child) => panesOf(child as HTMLElement))
        : [el];

const pages = new Set<Page>();
const balls = new Set<Ball>();
/** The clock the moons go by, and how much of each planet and its moons shows, from 0 to 1. */
export const system = { seconds: 0, shown: planets.map(() => 0) };

/** Floats the element in space, in front of the camera's place at that stop. With "until", it stays put on screen up to that stop. */
export function page(el: HTMLElement, { stop, until = stop }: { stop: number; until?: number }) {
    const entry = { el, panes: panesOf(el), height: el.offsetHeight, stop, until, shown: 0, glide: new Glide(viewAt(stop, innerWidth / innerHeight)) };
    pages.add(entry);
    const unwatch = watchSize(el, () => {
        entry.height = el.offsetHeight;
        entry.panes = panesOf(el);
    });
    return {
        destroy() {
            unwatch();
            pages.delete(entry);
        },
    };
}

/** Hangs a round element in space. "size" is how wide it is there. */
export function ball(el: HTMLElement, options: Omit<Ball, "el" | "width">) {
    const entry = { el, width: el.offsetWidth, ...options };
    balls.add(entry);
    const unwatch = watchSize(el, () => (entry.width = el.offsetWidth));
    return {
        destroy() {
            unwatch();
            balls.delete(entry);
        },
    };
}

const smooth = (from: number, to: number, value: number) => {
    const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
    return t * t * (3 - 2 * t);
};

/**
 * Puts every element where the camera sees it. "current" is the stop it is at or flying to, and
 * "seconds" the time since the last frame, or null to skip all fading. Returns the CSS perspective.
 */
export function arrange(camera: Camera, current: number, seconds: number | null) {
    const aspect = innerWidth / innerHeight;
    const perspective = (focalLength(aspect) * innerHeight) / 2;
    const pixels = perspective / PAGE_DISTANCE;
    // Only what is at that stop shows, and what the camera leaves behind fades.
    const wanted = (stop: number) => (stop === current ? 1 : 0);
    const fade = seconds === null ? 1 : Math.min(1, seconds * 5);

    const put = (el: HTMLElement, at: Vec3, axes: [Vec3, Vec3, Vec3], scale: number, opacity: number, near = 0.8, panes = [el]) => {
        const [x, y, z] = camera.toView(subtract(at, camera.position));
        const shown = opacity * smooth(near, near * 3, z);
        el.style.visibility = shown > 0.01 ? "visible" : "hidden";
        if (shown <= 0.01) return false;
        const [right, up, forward] = axes.map((axis) => camera.toView(axis));
        const columns = [
            [right[0], -right[1], -right[2], 0],
            [-up[0], up[1], up[2], 0],
            [-forward[0], forward[1], forward[2], 0],
        ].map((column) => column.map((part) => (part * scale).toFixed(5)));
        const spot = [x * pixels, -y * pixels, perspective - z * pixels, 1].map((part) => part.toFixed(2));
        el.style.transform = `translate(-50%, -50%) matrix3d(${[...columns.flat(), ...spot].join()})`;
        for (const pane of panes) {
            // What is stacked behind goes first, or it would show through the front as that fades.
            const part = pane.dataset.behind === undefined ? shown : shown ** 6;
            pane.style.opacity = shown > 0.99 ? "" : part.toFixed(3);
        }
        return true;
    };

    for (const entry of pages) {
        const { el, stop, until, glide } = entry;
        const nearest = Math.min(until, Math.max(stop, current));
        // It glides just as the camera does, so between its own stops the two move as one.
        if (seconds === null) glide.jumpTo(viewAt(nearest, aspect));
        else glide.update(viewAt(nearest, aspect), seconds, camera.pace);
        const view = glide.view;
        const at = add(view.from, view.forward, PAGE_DISTANCE);
        const far = length(subtract(at, camera.position));
        const fit = Math.min(1, (innerHeight - MARGIN) / entry.height);
        entry.shown += (wanted(nearest) - entry.shown) * fade;
        const isSeen = put(el, at, lookAxes(view.forward, view.roll * 0.85), fit, entry.shown * smooth(70, 35, far), 0.8, entry.panes);
        // Once the camera has flown past, what was left of it doesn't flash up again.
        if (!isSeen && entry.shown > 0.1) entry.shown = 0;
    }

    system.seconds += seconds ?? 0;
    system.shown = system.shown.map((shown, i) => shown + (wanted(PLANETS_STOP + Math.floor(i / ROW)) - shown) * fade);
    for (const { el, width, size, planet, turn } of balls) {
        const isMoon = turn !== undefined;
        const at = isMoon ? orbitPoint(planet, turn + (system.seconds / planet.seconds) * Math.PI * 2) : planet.at;
        // Seen from further away on upright phones, the moons are bigger there.
        const wide = size * (isMoon && aspect < 1 ? 1.8 : 1);
        put(el, at, camera.axes, (wide * pixels) / width, system.shown[planets.indexOf(planet)], 5);
    }
    return perspective;
}

/** The hole that lights a page, and from which side, as fractions of the page's size. */
export function lightOn(stop: number) {
    const aspect = 1.6;
    const view = viewAt(stop, aspect);
    const [right, up, forward] = lookAxes(view.forward, view.roll);
    const seen = holes.map((hole) => {
        const gap = subtract(hole.at, view.from);
        const [x, y, z] = [right, up, forward].map((axis) => axis[0] * gap[0] + axis[1] * gap[1] + axis[2] * gap[2]);
        return { charge: hole.charge, x: 0.5 + x / Math.abs(z), y: 0.5 - y / Math.abs(z), far: length(gap) };
    });
    return seen.sort((a, b) => a.far - b.far)[0];
}
