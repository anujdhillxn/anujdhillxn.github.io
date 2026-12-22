<script lang="ts">
	import { onMount } from 'svelte';
	import { cursorCharge, nextCharge } from '$lib/cursorCharge';
	import { sendWave } from '$lib/waves';
	import { get } from 'svelte/store';

	let dot: HTMLElement;
	let ring: HTMLElement;
	let isVisible = $state(false);
	let isOverLink = $state(false);
	let isPressed = $state(false);

	const sign = $derived($cursorCharge === 1 ? '+' : $cursorCharge === -1 ? '−' : '');

	$effect(() => {
		document.documentElement.dataset.charge = String($cursorCharge);
	});

	onMount(() => {
		let x = 0;
		let y = 0;
		let ringX = 0;
		let ringY = 0;
		let frame = 0;

		// The ring trails the dot and stretches with its speed.
		const follow = () => {
			const dx = x - ringX;
			const dy = y - ringY;
			ringX += dx * 0.2;
			ringY += dy * 0.2;
			const stretch = Math.min(Math.hypot(dx, dy) / 160, 0.45);
			ring.style.transform = `translate(${ringX}px, ${ringY}px) rotate(${Math.atan2(dy, dx)}rad) scale(${1 + stretch}, ${1 - stretch})`;
			frame = Math.hypot(dx, dy) > 0.1 ? requestAnimationFrame(follow) : 0;
		};

		const handleMove = (e: PointerEvent) => {
			if (e.pointerType !== 'mouse') return;
			x = e.clientX;
			y = e.clientY;
			if (!isVisible) {
				ringX = x;
				ringY = y;
				isVisible = true;
			}
			isOverLink = !!(e.target as Element).closest?.('a, button, input, textarea');
			dot.style.transform = `translate(${x}px, ${y}px)`;
			if (!frame) frame = requestAnimationFrame(follow);
		};

		const handleDown = (e: PointerEvent) => {
			isPressed = true;
			if (e.button === 0) sendWave(e.clientX, e.clientY, get(cursorCharge));
		};
		const handleUp = () => (isPressed = false);
		const handleLeave = () => (isVisible = false);

		const handleContextMenu = (e: MouseEvent) => {
			e.preventDefault();
			nextCharge();
			sendWave(e.clientX, e.clientY, get(cursorCharge));
		};

		window.addEventListener('pointermove', handleMove);
		window.addEventListener('pointerdown', handleDown);
		window.addEventListener('pointerup', handleUp);
		window.addEventListener('pointercancel', handleUp);
		document.documentElement.addEventListener('mouseleave', handleLeave);
		document.addEventListener('contextmenu', handleContextMenu);

		return () => {
			cancelAnimationFrame(frame);
			delete document.documentElement.dataset.charge;
			window.removeEventListener('pointermove', handleMove);
			window.removeEventListener('pointerdown', handleDown);
			window.removeEventListener('pointerup', handleUp);
			window.removeEventListener('pointercancel', handleUp);
			document.documentElement.removeEventListener('mouseleave', handleLeave);
			document.removeEventListener('contextmenu', handleContextMenu);
		};
	});
</script>

<div class="cursor" class:visible={isVisible} class:over={isOverLink} class:pressed={isPressed} aria-hidden="true">
	<div class="ring" bind:this={ring}><i></i></div>
	<div class="dot" bind:this={dot}><i>{sign}</i></div>
</div>

<style>
	.cursor {
		position: fixed;
		inset: 0;
		z-index: 10000;
		pointer-events: none;
		opacity: 0;
		transition: opacity 0.2s;
	}

	.cursor.visible {
		opacity: 1;
	}

	.ring,
	.dot {
		position: absolute;
		top: 0;
		left: 0;
		width: 0;
		height: 0;
	}

	i {
		position: absolute;
		display: grid;
		place-items: center;
		border-radius: 50%;
		translate: -50% -50%;
		box-sizing: border-box;
		transition:
			width 0.35s var(--spring),
			height 0.35s var(--spring),
			background-color 0.3s,
			border-color 0.3s,
			box-shadow 0.3s;
	}

	.dot i {
		width: 16px;
		height: 16px;
		background: var(--cursor);
		color: var(--background1);
		font: 500 14px/1 var(--mono);
		box-shadow: 0 0 22px 2px color-mix(in srgb, var(--cursor) 65%, transparent);
	}

	.ring i {
		width: 40px;
		height: 40px;
		border: 1.5px solid var(--cursor);
	}

	.over .ring i {
		width: 60px;
		height: 60px;
		background: color-mix(in srgb, var(--cursor) 14%, transparent);
	}

	.pressed .ring i {
		width: 26px;
		height: 26px;
	}
</style>
