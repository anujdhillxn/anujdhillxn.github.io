<script lang="ts">
	import { cursorCharge, type ChargeValue } from '$lib/cursorCharge';
	import { sendWave } from '$lib/waves';

	const charges: { value: ChargeValue; sign: string; name: string }[] = [
		{ value: -1, sign: '−', name: 'Negative' },
		{ value: 0, sign: '0', name: 'Neutral' },
		{ value: 1, sign: '+', name: 'Positive' },
	];

	const choose = (e: MouseEvent, value: ChargeValue) => {
		cursorCharge.set(value);
		const box = (e.currentTarget as HTMLElement).getBoundingClientRect();
		sendWave(box.left + box.width / 2, box.top + box.height / 2, value);
	};
</script>

<div class="switch" role="group" aria-label="Your charge">
	<span class="label">Your charge</span>
	<div class="options" style:--at={$cursorCharge + 1}>
		{#each charges as { value, sign, name }}
			<button aria-label={name} aria-pressed={$cursorCharge === value} onclick={(e) => choose(e, value)}>
				{sign}
			</button>
		{/each}
	</div>
</div>

<style>
	.switch {
		position: fixed;
		left: 2rem;
		bottom: 1.75rem;
		z-index: 10;
		display: flex;
		align-items: center;
		gap: 0.9rem;
	}

	.label {
		font-size: 0.8rem;
		color: var(--text3);
	}

	.options {
		position: relative;
		display: flex;
		padding: 3px;
		border: 1px solid var(--line);
		border-radius: 99px;
		background: var(--panel);
	}

	.options::before {
		content: '';
		position: absolute;
		top: 3px;
		left: 3px;
		width: 36px;
		height: 36px;
		border-radius: 50%;
		background: var(--cursor);
		box-shadow: 0 0 20px color-mix(in srgb, var(--cursor) 60%, transparent);
		transform: translateX(calc(var(--at) * 36px));
		transition:
			transform 0.5s var(--spring),
			background-color 0.3s;
	}

	button {
		position: relative;
		width: 36px;
		height: 36px;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: none;
		color: var(--text2);
		font: 500 1rem/1 var(--mono);
		transition: color 0.3s;
	}

	button[aria-pressed='true'] {
		color: var(--background1);
	}

	@media (max-width: 768px) {
		.switch {
			left: 1.25rem;
			bottom: 1rem;
		}

		.label {
			display: none;
		}
	}
</style>
