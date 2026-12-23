/** How long a finger rests to put the cursor under it, and how far it may slip meanwhile, in pixels. */
export const HOLD_MS = 300;
export const HOLD_SLACK = 10;

/** The cursor: where the mouse is, or where a finger last tapped or was held. It stays there once the finger lifts. */
export const pointer = { x: -9999, y: -9999, isTouch: false };

const moveListeners = new Set<(target: Element) => void>();
const holdListeners = new Set<() => void>();
let isListening = false;
let holdTimer: ReturnType<typeof setTimeout>;
/** The finger down now, and whether it has been held long enough to drag the cursor along. */
let finger: { id: number; x: number; y: number; isHolding: boolean } | null = null;

export const isPresent = () => pointer.x > -1000;

function moveTo(x: number, y: number, target: EventTarget | null) {
    pointer.x = x;
    pointer.y = y;
    for (const listener of moveListeners) listener(target as Element);
}

const handleDown = (e: PointerEvent) => {
    pointer.isTouch = e.pointerType !== "mouse";
    clearTimeout(holdTimer);
    finger = null;
    if (!pointer.isTouch || !e.isPrimary || (e.target as Element).closest("input, textarea")) return;
    const held = { id: e.pointerId, x: e.clientX, y: e.clientY, isHolding: false };
    finger = held;
    holdTimer = setTimeout(() => {
        held.isHolding = true;
        moveTo(held.x, held.y, e.target);
        for (const listener of holdListeners) listener();
    }, HOLD_MS);
};

const handleMove = (e: PointerEvent) => {
    if (e.pointerType === "mouse") {
        pointer.isTouch = false;
        moveTo(e.clientX, e.clientY, e.target);
    } else if (finger?.id === e.pointerId) {
        if (finger.isHolding) moveTo(e.clientX, e.clientY, e.target);
        // A swipe.
        else if (Math.hypot(e.clientX - finger.x, e.clientY - finger.y) > HOLD_SLACK) handleEnd();
    }
};

const handleEnd = () => {
    clearTimeout(holdTimer);
    // What was held isn't tapped as well: the click comes right after this.
    if (finger?.isHolding) {
        const swallow = (e: MouseEvent) => {
            e.preventDefault();
            e.stopPropagation();
        };
        window.addEventListener("click", swallow, { capture: true, once: true });
        setTimeout(() => window.removeEventListener("click", swallow, { capture: true }), 100);
    }
    finger = null;
};

const handleUp = (e: PointerEvent) => {
    // A tap brings the cursor over, unless it was meant for what is there.
    const isTap = finger?.id === e.pointerId && !finger.isHolding;
    if (isTap && !(e.target as Element).closest("a, button")) moveTo(e.clientX, e.clientY, e.target);
    handleEnd();
};

function listen() {
    if (isListening) return;
    isListening = true;
    window.addEventListener("pointerdown", handleDown);
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleEnd);
}

/** Calls back whenever the cursor moves, with what is under it. Returns how to stop. */
export function onPointerMove(callback: (target: Element) => void): () => void {
    listen();
    moveListeners.add(callback);
    return () => void moveListeners.delete(callback);
}

/** Calls back when a finger has been held down, which is a phone's right-click. Returns how to stop. */
export function onHold(callback: () => void): () => void {
    listen();
    holdListeners.add(callback);
    return () => void holdListeners.delete(callback);
}
