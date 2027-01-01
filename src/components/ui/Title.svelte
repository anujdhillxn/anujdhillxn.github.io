<script lang="ts">
    import LetterText from "./LetterText.svelte";

    const { title, small = false } = $props<{ title: string; small?: boolean }>();
    // Half the word is negative and half positive, so the cursor always moves it.
    const charge = (i: number) => (i < title.length / 2 ? -1 : 1);
</script>

<h1 class:small>
    <LetterText text={title} {charge} layers={6} />
</h1>

<style>
    h1 {
        margin: 0 0 clamp(1.25rem, 4vh, 2.75rem);
        font-size: clamp(2.25rem, 7.5vw, 6rem);
        font-weight: 700;
        letter-spacing: -0.035em;
        line-height: 1;
        transform-style: preserve-3d;
        transform: translateZ(50px);
        /* A section's name is only a label: what's in it stands out. */
        --ink: light-dark(hsl(0, 0%, 64%), hsl(0, 0%, 56%));
    }

    .small {
        font-size: clamp(1.75rem, 4.5vw, 3.75rem);
        margin-bottom: 1.1rem;
        /* In the light of the black hole it's near. */
        --ink: var(--lit);
    }

    @media (max-width: 768px) {
        h1 {
            transform: none;
        }
    }
</style>
