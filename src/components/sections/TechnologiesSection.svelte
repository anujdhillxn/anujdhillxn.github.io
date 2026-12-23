<p>I can still do all of this by hand.</p>

<style>
    /* Its height keeps the title at the top, clear of the planets. */
    p {
        height: max(320px, 60vh);
        margin: 0;
        font-size: clamp(1.1rem, 2vw, 1.4rem);
        color: var(--text2);
    }

    @media (max-width: 768px) {
        p {
            height: calc(100dvh - 240px);
        }
    }
</style>
