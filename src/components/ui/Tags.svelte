<script lang="ts">
    const { names } = $props<{ names: string }>();
</script>

<ul>
    {#each names.split(",") as name}
        <li>{name.trim()}</li>
    {/each}
</ul>

<style>
    ul {
        display: flex;
        flex-wrap: wrap;
        gap: 0.4rem;
        margin: 0;
        padding: 0;
        list-style: none;
    }

    li {
        padding: 0.2rem 0.7rem;
        border: 1px solid var(--line);
        border-radius: 99px;
        font-size: 0.8rem;
        color: var(--text2);
    }
</style>
