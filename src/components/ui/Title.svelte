<script lang="ts">
    import LetterText from "./LetterText.svelte";

    const { title } = $props<{ title: string }>();
    // Half the word is negative and half positive, so the cursor always moves it.
    const charge = (i: number) => (i < title.length / 2 ? -1 : 1);
</script>

<h1>
    <LetterText text={title} {charge} />
</h1>

<style>
    h1 {
        margin: 0 0 clamp(1.25rem, 4vh, 2.75rem);
        font-size: clamp(2.75rem, 7.5vw, 6rem);
        font-weight: 700;
        letter-spacing: -0.035em;
        line-height: 1;
    }
</style>
