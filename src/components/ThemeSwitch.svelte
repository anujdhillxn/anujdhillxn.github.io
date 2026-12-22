<script lang="ts">
    import { isDarkTheme, setDarkTheme } from "$lib/theme";
</script>

<button
    aria-label={$isDarkTheme ? "Switch to light theme" : "Switch to dark theme"}
    onclick={() => setDarkTheme(!$isDarkTheme)}
>
    <i class:dark={$isDarkTheme} aria-hidden="true"></i>
</button>

<style>
    button {
        position: fixed;
        right: 1.75rem;
        bottom: 1.75rem;
        z-index: 10;
        display: grid;
        place-items: center;
        width: 44px;
        height: 44px;
        padding: 0;
        border: 1px solid var(--line);
        border-radius: 50%;
        background: var(--panel);
        transition: border-color 0.3s;
    }

    button:hover {
        border-color: var(--cursor);
    }

    /* A sun, or a moon once the mask bites into it. */
    i {
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background: var(--text1);
        mask: radial-gradient(circle 8px at var(--bite) 5px, transparent 97%, #000);
        --bite: 34px;
        transition: --bite 0.5s var(--ease);
    }

    i.dark {
        --bite: 13px;
    }

    @media (max-width: 768px) {
        button {
            right: 1.25rem;
            bottom: 1rem;
        }
    }
</style>
