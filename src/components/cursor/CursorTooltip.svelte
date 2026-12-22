<script lang="ts">
	import { onMount } from 'svelte';

	const SHOWN_MS = 7000;
	let timer: ReturnType<typeof setTimeout>;
	let tip: HTMLElement | undefined = $state();
	let hasMoved = $state(false);
	let isDone = $state(false);

	onMount(() => {
		const handleMove = (e: PointerEvent) => {
			if (e.pointerType !== 'mouse') return;
			if (!hasMoved) timer = setTimeout(() => (isDone = true), SHOWN_MS);
			hasMoved = true;
			// Kept clear of the right and bottom edges.
			const x = Math.min(e.clientX, innerWidth - 260);
			const y = Math.min(e.clientY, innerHeight - 110);
			if (tip) tip.style.translate = `${x}px ${y}px`;
		};
		const handleContextMenu = () => (isDone = true);

		window.addEventListener('pointermove', handleMove);
		document.addEventListener('contextmenu', handleContextMenu);
		return () => {
			clearTimeout(timer);
			window.removeEventListener('pointermove', handleMove);
			document.removeEventListener('contextmenu', handleContextMenu);
		};
	});
</script>

{#if !isDone}
	<div class="tip" class:shown={hasMoved} bind:this={tip}>
		<strong>Right-click to switch charge</strong>
		Opposites attract, likes repel
	</div>
{/if}

<style>
	.tip {
		position: fixed;
		top: 0;
		left: 0;
		margin: 26px;
		padding: 0.7rem 1rem;
		z-index: 9999;
		pointer-events: none;
		font-size: 0.8rem;
		line-height: 1.5;
		color: var(--text3);
		background: var(--background1);
		border: 1px solid var(--line);
		border-radius: 10px;
		opacity: 0;
		transition: opacity 0.5s 1.4s;
	}

	.tip.shown {
		opacity: 1;
	}

	strong {
		display: block;
		font-weight: 500;
		color: var(--text1);
	}

	@media (pointer: coarse) {
		.tip {
			display: none;
		}
	}
</style>
