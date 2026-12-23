<script lang="ts">
    import { charged } from "$lib/charged";
    import { ball } from "$lib/space/stage";
    import { technologies } from "$lib/technologies";
    import Planet from "./Planet.svelte";

    const SIZE = 1.3;
</script>

{#each technologies as { kind, names, planet }}
    <Planet {planet} name={kind} />
    {#each names as name, i}
        <div class="moon" use:ball={{ planet, turn: (i / names.length) * Math.PI * 2, size: SIZE }}>
            <div use:charged={{ charge: planet.charge }} style:--positive="{(planet.charge + 1) * 50}%">
                <div class="rock">
                    <span>{name}</span>
                </div>
            </div>
        </div>
    {/each}
{/each}

<style>
    .moon {
        position: absolute;
        left: 50%;
        top: 50%;
        visibility: hidden;
        will-change: transform;
    }

    .rock {
        --tint: color-mix(in oklab, var(--positive2) var(--positive), var(--negative2));
        --rock: color-mix(in oklab, var(--tint) 80%, #6d6d78);
        position: relative;
        width: 120px;
        height: 120px;
        border-radius: 50%;
        background: radial-gradient(
            circle at 35% 30%,
            var(--rock),
            color-mix(in oklab, var(--rock), #000 55%)
        );
        box-shadow: 0 0 calc(var(--near, 0) * 40px) color-mix(in srgb, var(--tint) 55%, transparent);
    }

    span {
        position: absolute;
        top: calc(100% + 6px);
        left: 50%;
        translate: -50% 0;
        /* Large for the moon, so it can still be read when the moon is small. */
        font-size: 2.8rem;
        font-weight: 500;
        line-height: 1.1;
        white-space: nowrap;
        color: var(--text1);
    }
</style>
