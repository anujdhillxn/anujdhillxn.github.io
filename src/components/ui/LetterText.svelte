<script lang="ts">
	import ChargeWrapper from '../cursor/ChargeWrapper.svelte';

	const { text, charge = 0, delay = 0, layers = 0 } = $props<{
		text: string;
		/** One charge for every letter, or one for each. */
		charge?: number | ((index: number) => number);
		/** Seconds before the first letter arrives. */
		delay?: number;
		/** Copies stacked behind each letter, which make it solid. */
		layers?: number;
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
					class:solid={layers}
					style:--x="{from.x}vw"
					style:--y="{from.y}vh"
					style:--turn="{from.turn}deg"
					style:animation-delay="{delay + i * 0.05}s"
				>{char}{#if layers}<i class="face">{char}</i>{/if}{#each { length: layers }, layer}<i data-behind style:--deep={layer + 1}>{char}</i>{/each}</span>
			</ChargeWrapper>
		{/each}
	</span>
</span>

<style>
	.text,
	.text > span {
		transform-style: preserve-3d;
	}

	.text {
		display: inline-block;
		white-space: pre;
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
		--front: color-mix(in oklab, var(--tint) calc(var(--fill, 0%) + var(--near, 0) * 100%), var(--ink, var(--text1)));
		color: var(--front);
		--glow: 0 0 calc(var(--near, 0) * 0.25em) color-mix(in srgb, var(--tint) 40%, transparent);
		text-shadow: var(--glow);
		animation: gather 1.1s var(--ease) backwards;
	}

	/* No fading or blur here: either would flatten the letter. */
	.solid {
		position: relative;
		/* Its face and layers are drawn on their own, and fade on their own: anything drawn here would stay. */
		color: transparent;
		text-shadow: none;
		transform-style: preserve-3d;
		animation: fly-in 1.5s var(--ease) backwards;
	}

	.solid i {
		position: absolute;
		inset: 0;
		font-style: normal;
		text-align: left;
		color: color-mix(in oklab, var(--tint) calc(52% - var(--deep) * 4%), #000);
		text-shadow: none;
		transform: translateZ(calc(var(--deep) * -0.055em));
	}

	.solid .face + i {
		text-shadow: var(--glow);
	}

	/* The front, lit from above. */
	.solid .face {
		/* Tight spacing leaves the letter bigger than its box, which would cut the light off. */
		right: -0.12em;
		bottom: -0.2em;
		color: transparent;
		background: linear-gradient(
			color-mix(in oklab, var(--front), #fff 10%) 12%,
			color-mix(in oklab, var(--front), #000 32%) 80%
		);
		background-clip: text;
		transform: translateZ(1px);
	}

	/* Every layer is a surface of its own, which phones struggle with. */
	@media (max-width: 768px) {
		.solid i:not(.face):nth-of-type(odd) {
			display: none;
		}
	}

	@keyframes fly-in {
		from {
			transform: translate3d(var(--x), var(--y), 1250px) rotate3d(1, 1, 0.4, calc(var(--turn) * 3));
		}
	}

	@keyframes gather {
		from {
			opacity: 0;
			transform: translate(var(--x), var(--y)) rotate(var(--turn)) scale(0.3);
			filter: blur(6px);
		}
	}
</style>
