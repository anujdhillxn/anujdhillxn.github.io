import { get } from "svelte/store";
import { cursorCharge } from "./cursorCharge";

type Body = {
    el: HTMLElement;
    charge: number;
    spin: boolean;
    x: number;
    y: number;
    angle: number;
    vx: number;
    vy: number;
    va: number;
    /** Untouched by the cursor, and where it belongs. */
    isAtRest: boolean;
};

const REACH = 300;
const MAX_OFFSET = 34;
const MAX_ANGLE = 22;
/** Degrees of turn into the screen for each pixel an element is pushed. */
const LEAN = 0.6;
const STIFFNESS = 0.14;
const DAMPING = 0.76;

const bodies = new Set<Body>();
const lit = new Set<HTMLElement>();
export const pointer = { x: -9999, y: -9999 };
let frame = 0;
let listening = false;

function step() {
    const cursor = get(cursorCharge);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Every box is read before any style is written, so the page is laid out once a frame.
    const all = [...bodies].filter(({ el }) => el.checkVisibility({ visibilityProperty: true }));
    const boxes = all.map((body) => body.el.getBoundingClientRect());
    const litAll = [...lit];
    const litBoxes = litAll.map((el) => el.getBoundingClientRect());
    let moving = false;

    all.forEach((body, i) => {
        // Where the element rests, without the offset it has now.
        const restX = boxes[i].left + boxes[i].width / 2 - body.x;
        const restY = boxes[i].top + boxes[i].height / 2 - body.y;
        const dx = restX - pointer.x;
        const dy = restY - pointer.y;
        const distance = Math.hypot(dx, dy) || 1;
        const near = Math.max(0, 1 - distance / REACH);
        if (!near && body.isAtRest) return;
        const push = still ? 0 : cursor * body.charge * near;
        // An attracted element stops at the cursor rather than passing it.
        const offset = Math.max(push * MAX_OFFSET, -distance * 0.6);
        const angle = body.spin ? Math.sign(dx * dy) * -push * MAX_ANGLE : 0;

        body.vx = (body.vx + ((dx / distance) * offset - body.x) * STIFFNESS) * DAMPING;
        body.vy = (body.vy + ((dy / distance) * offset - body.y) * STIFFNESS) * DAMPING;
        body.va = (body.va + (angle - body.angle) * STIFFNESS) * DAMPING;
        body.x += body.vx;
        body.y += body.vy;
        body.angle += body.va;
        if (Math.abs(body.vx) + Math.abs(body.vy) + Math.abs(body.va) > 0.02) moving = true;
        body.isAtRest = !near && Math.abs(body.x) + Math.abs(body.y) + Math.abs(body.angle) < 0.05;

        // Turns to face the way it is pushed.
        const lean = body.spin
            ? ` rotateX(${(-body.y * LEAN).toFixed(2)}deg) rotateY(${(body.x * LEAN).toFixed(2)}deg)`
            : "";
        body.el.style.transform = `translate(${body.x.toFixed(2)}px, ${body.y.toFixed(2)}px) rotate(${body.angle.toFixed(2)}deg)${lean}`;
        body.el.style.setProperty("--near", near.toFixed(3));
    });

    litAll.forEach((el, i) => {
        el.style.setProperty("--mx", `${pointer.x - litBoxes[i].left}px`);
        el.style.setProperty("--my", `${pointer.y - litBoxes[i].top}px`);
    });

    frame = moving ? requestAnimationFrame(step) : 0;
}

function wake() {
    if (!frame) frame = requestAnimationFrame(step);
}

function listen() {
    if (listening) return;
    listening = true;
    window.addEventListener("pointermove", (e) => {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        wake();
    });
    cursorCharge.subscribe(wake);
}

/** The cursor pushes the element away or pulls it in, by both charges. Sets --near (0 to 1) on it. */
export function charged(el: HTMLElement, options: { charge: number; spin?: boolean }) {
    listen();
    const body: Body = {
        el,
        charge: options.charge,
        spin: options.spin ?? false,
        x: 0,
        y: 0,
        angle: 0,
        vx: 0,
        vy: 0,
        va: 0,
        isAtRest: true,
    };
    bodies.add(body);
    return {
        update(next: { charge: number; spin?: boolean }) {
            body.charge = next.charge;
            body.spin = next.spin ?? false;
        },
        destroy() {
            bodies.delete(body);
        },
    };
}

/** Keeps the cursor's place over the element in --mx and --my, for its lit edge. */
export function litEdge(el: HTMLElement) {
    listen();
    lit.add(el);
    return { destroy: () => void lit.delete(el) };
}
