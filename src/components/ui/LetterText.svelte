<script lang="ts">
	import ChargeWrapper from '../cursor/ChargeWrapper.svelte';

	const { text, charge = 0, delay = 0 } = $props<{
		text: string;
		/** One charge for every letter, or one for each. */
		charge?: number | ((index: number) => number);
		/** Seconds before the first letter arrives. */
		delay?: number;
	}>();

	// Where each letter flies in from: spread around, and the same on the server and in the browser.
	const scatter = (i: number) => {
		const angle = i * 2.4 + text.length;
		return { x: Math.cos(angle) * 60, y: Math.sin(angle) * 45, turn: Math.sin(i * 5.1) * 90 };
	};
</script>

<span class="text">
	<span class="spoken">{text}</span>
	<span aria-hidden="true">
		{#each [...text] as char, i}
			{@const from = scatter(i)}
			<ChargeWrapper charge={typeof charge === 'function' ? charge(i) : charge} enableRotation={true}>
				<span
					class="letter"
					style:--x="{from.x}vw"
					style:--y="{from.y}vh"
					style:--turn="{from.turn}deg"
					style:animation-delay="{delay + i * 0.05}s"
				>{char}</span>
			</ChargeWrapper>
		{/each}
	</span>
</span>

<style>
	.text {
		display: inline-block;
		white-space: nowrap;
	}

	.spoken {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}

	.letter {
		display: inline-block;
		color: color-mix(in oklab, var(--tint) calc(var(--fill, 0%) + var(--near, 0) * 130%), var(--text1));
		text-shadow: 0 0 calc(var(--near, 0) * 0.45em) color-mix(in srgb, var(--tint) 75%, transparent);
		animation: gather 1.1s var(--ease) backwards;
	}

	@keyframes gather {
		from {
			opacity: 0;
			transform: translate(var(--x), var(--y)) rotate(var(--turn)) scale(0.3);
			filter: blur(6px);
		}
	}
</style>
