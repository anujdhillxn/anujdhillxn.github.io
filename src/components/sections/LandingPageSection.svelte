<script lang="ts">
	import { info } from '$lib/info';
	import LetterText from '../ui/LetterText.svelte';

	const { onstart } = $props<{ onstart: () => void }>();
</script>

<div class="landing">
	<p class="hello reveal">Hi, I am</p>
	<h1>
		<span class="first"><LetterText text="Anuj" charge={-1} delay={0.2} /></span>
		<span class="last"><LetterText text="Dhillon" charge={1} delay={0.4} /></span>
	</h1>
	<div class="foot reveal" style:--i={14}>
		<p>Full-stack software engineer at {info.experiences[0].employer}</p>
		<button onclick={onstart}>
			Scroll to explore my work
			<i aria-hidden="true"></i>
		</button>
	</div>
</div>

<style>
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

	.first,
	.last {
		display: block;
	}

	.last {
		text-align: right;
	}

	.foot {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1.5rem;
		margin-top: 2.5rem;
	}

	.foot p {
		margin: 0;
		font-size: clamp(1rem, 1.6vw, 1.25rem);
		color: var(--text2);
	}

	button {
		display: flex;
		align-items: center;
		gap: 1rem;
		padding: 0.5rem 0;
		border: 0;
		background: none;
		color: var(--text2);
		font: 500 1rem/1.4 'Sora', sans-serif;
		text-align: left;
	}

	i {
		position: relative;
		flex: none;
		width: 2px;
		height: 52px;
		overflow: hidden;
		background: var(--line);
	}

	i::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(transparent, var(--cursor));
		animation: fall 1.8s var(--ease) infinite;
	}

	@keyframes fall {
		from {
			transform: translateY(-100%);
		}
		to {
			transform: translateY(100%);
		}
	}

	@media (max-width: 768px) {
		.last {
			text-align: left;
		}

		.foot {
			flex-direction: column;
			align-items: flex-start;
		}
	}
</style>
