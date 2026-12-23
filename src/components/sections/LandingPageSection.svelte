<script lang="ts">
	import LetterText from '../ui/LetterText.svelte';
</script>

<div class="landing">
	<p class="hello reveal">Hi, I am</p>
	<h1>
		<span class="first"><LetterText text="Anuj" charge={-1} delay={0.2} layers={8} /></span>
		<span class="last"><LetterText text="Dhillon" charge={1} delay={0.4} layers={8} /></span>
	</h1>
	<p class="role reveal" style:--i={14}>Full-stack software engineer</p>
</div>

<style>
	/* One space in depth, from the page down to each letter. */
	.landing,
	.landing h1,
	.landing h1 :global(span) {
		transform-style: preserve-3d;
	}

	.hello {
		margin: 0 0 1rem;
		font-size: clamp(1.1rem, 2vw, 1.5rem);
		color: var(--text2);
	}

	h1 {
		margin: 0;
		font-size: clamp(4rem, min(17.5vw, 27vh), 17rem);
		font-weight: 800;
		line-height: 0.92;
		letter-spacing: -0.06em;
		text-transform: uppercase;
		--fill: 100%;
	}

	/* The names hang at different depths, turned towards each other. */
	.first,
	.last {
		display: block;
	}

	.first {
		transform: translateZ(-70px) rotateY(9deg);
	}

	.last {
		transform: translateZ(40px) rotateY(-9deg);
	}

	.last {
		text-align: right;
	}

	.role {
		margin: 2.5rem 0 0;
		font-size: clamp(1rem, 1.6vw, 1.25rem);
		color: var(--text2);
	}

	@media (max-width: 768px) {
		.last {
			text-align: left;
		}
	}
</style>
