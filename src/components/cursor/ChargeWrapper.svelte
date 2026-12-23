<script lang="ts">
	import type { Snippet } from 'svelte';
	import { charged } from '$lib/charged';

	const { children, charge = 0, enableRotation = false } = $props<{
		children: Snippet;
		charge?: number; // -1, 0, 1
		enableRotation?: boolean;
	}>();
</script>

<div class="charge-wrapper" data-charge={charge} use:charged={{ charge, spin: enableRotation }}>
	{@render children()}
</div>

<style>
	.charge-wrapper {
		display: inline-block;
		transform-style: preserve-3d;
		--tint: var(--text2);
	}

	.charge-wrapper[data-charge='1'] {
		--tint: var(--positive2);
	}

	.charge-wrapper[data-charge='-1'] {
		--tint: var(--negative2);
	}
</style>
