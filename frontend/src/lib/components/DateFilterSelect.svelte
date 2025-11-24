<script lang="ts">
	import { createEventDispatcher } from 'svelte';

	export let value: 'ALL' | 'TODAY' | 'OVERDUE' | 'UPCOMING' = 'ALL';

	const dispatch = createEventDispatcher();

	let showOptions = false;
	let selectElement: HTMLElement;

	const dateFilters: Array<{ value: 'ALL' | 'TODAY' | 'OVERDUE' | 'UPCOMING'; label: string; icon: string; color: string; bgColor: string }> = [
		{ value: 'ALL', label: 'Todas las fechas', icon: 'calendar', color: '#6b7280', bgColor: 'rgba(107, 114, 128, 0.1)' },
		{ value: 'TODAY', label: 'Vencen hoy', icon: 'today', color: '#f59e0b', bgColor: 'rgba(245, 158, 11, 0.1)' },
		{ value: 'OVERDUE', label: 'Atrasadas', icon: 'overdue', color: '#ef4444', bgColor: 'rgba(239, 68, 68, 0.1)' },
		{ value: 'UPCOMING', label: 'Próximas', icon: 'upcoming', color: '#10b981', bgColor: 'rgba(16, 185, 129, 0.1)' }
	];

	$: selectedFilter = dateFilters.find((f) => f.value === value) ?? dateFilters[0];

	function selectFilter(filter: 'ALL' | 'TODAY' | 'OVERDUE' | 'UPCOMING') {
		value = filter;
		showOptions = false;
		dispatch('change', filter);
	}

	function handleClickOutside(event: MouseEvent) {
		if (selectElement && !selectElement.contains(event.target as Node)) {
			showOptions = false;
		}
	}

	function toggleOptions() {
		showOptions = !showOptions;
		if (showOptions) {
			setTimeout(() => {
				document.addEventListener('click', handleClickOutside);
			}, 0);
		} else {
			document.removeEventListener('click', handleClickOutside);
		}
	}

	function getIconPath(icon: string) {
		switch (icon) {
			case 'calendar':
				return 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z';
			case 'today':
				return 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z';
			case 'overdue':
				return 'M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z';
			case 'upcoming':
				return 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6';
			default:
				return 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z';
		}
	}
</script>

<div class="priority-select-wrapper" bind:this={selectElement}>
	<button
		type="button"
		class="priority-select-button"
		on:click={toggleOptions}
		aria-label="Filtrar por fecha"
		aria-expanded={showOptions}
	>
		<div class="priority-indicator" style="background: {selectedFilter.bgColor}; color: {selectedFilter.color}">
			<svg
				xmlns="http://www.w3.org/2000/svg"
				width="16"
				height="16"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
			>
				<path d={getIconPath(selectedFilter.icon)} />
			</svg>
		</div>
		<span class="priority-label">{selectedFilter.label}</span>
		<svg
			class="priority-arrow"
			class:open={showOptions}
			xmlns="http://www.w3.org/2000/svg"
			width="16"
			height="16"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
		>
			<polyline points="6 9 12 15 18 9" />
		</svg>
	</button>

	{#if showOptions}
		<div class="priority-options">
			{#each dateFilters as filter}
				<button
					type="button"
					class="priority-option"
					class:selected={value === filter.value}
					on:click={() => selectFilter(filter.value)}
				>
					<div class="priority-option-indicator" style="background: {filter.bgColor}; color: {filter.color}">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							width="16"
							height="16"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<path d={getIconPath(filter.icon)} />
						</svg>
					</div>
					<span class="priority-option-label">{filter.label}</span>
					{#if value === filter.value}
						<svg
							class="priority-check"
							xmlns="http://www.w3.org/2000/svg"
							width="18"
							height="18"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<polyline points="20 6 9 17 4 12" />
						</svg>
					{/if}
				</button>
			{/each}
		</div>
	{/if}
</div>

<style>
	:root {
		--color-primary: #a240ff;
		--color-primary-hover: #8b2eff;
		--color-muted: #a392b3;
	}

	.priority-select-wrapper {
		position: relative;
		width: 100%;
	}

	.priority-select-button {
		width: 100%;
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 12px 16px;
		border: 2px solid transparent;
		border-radius: 12px;
		background: #f3f4f6;
		font-size: 15px;
		font-family: inherit;
		color: #1f2937;
		cursor: pointer;
		transition: all 0.3s ease;
		outline: none;
	}

	:global(.dark) .priority-select-button {
		background: #1f2937;
		color: #f9fafb;
	}

	.priority-select-button:hover {
		border-color: var(--color-primary);
		background: white;
		box-shadow: 0 0 0 4px rgba(162, 64, 255, 0.1);
	}

	:global(.dark) .priority-select-button:hover {
		background: #111827;
	}

	.priority-select-button:focus {
		border-color: var(--color-primary);
		background: white;
		box-shadow: 0 0 0 4px rgba(162, 64, 255, 0.1);
	}

	:global(.dark) .priority-select-button:focus {
		background: #111827;
	}

	.priority-indicator {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 32px;
		height: 32px;
		border-radius: 8px;
		flex-shrink: 0;
	}

	.priority-label {
		flex: 1;
		text-align: left;
		font-weight: 500;
	}

	.priority-arrow {
		color: var(--color-muted);
		transition: transform 0.3s ease;
		flex-shrink: 0;
	}

	.priority-arrow.open {
		transform: rotate(180deg);
	}

	.priority-options {
		position: absolute;
		top: calc(100% + 8px);
		left: 0;
		right: 0;
		z-index: 1000;
		background: white;
		border-radius: 12px;
		box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(0, 0, 0, 0.05);
		padding: 6px;
		animation: slideDown 0.2s ease-out;
		overflow: hidden;
	}

	:global(.dark) .priority-options {
		background: #1f2937;
		box-shadow: 0 12px 40px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.1);
	}

	.priority-option {
		width: 100%;
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 10px 12px;
		border: none;
		border-radius: 8px;
		background: transparent;
		color: #1f2937;
		font-size: 15px;
		font-family: inherit;
		cursor: pointer;
		transition: all 0.2s ease;
		text-align: left;
		position: relative;
	}

	:global(.dark) .priority-option {
		color: #f9fafb;
	}

	.priority-option:hover {
		background: rgba(162, 64, 255, 0.05);
	}

	:global(.dark) .priority-option:hover {
		background: rgba(162, 64, 255, 0.1);
	}

	.priority-option.selected {
		background: rgba(162, 64, 255, 0.1);
		font-weight: 600;
	}

	:global(.dark) .priority-option.selected {
		background: rgba(162, 64, 255, 0.15);
	}

	.priority-option-indicator {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 28px;
		height: 28px;
		border-radius: 6px;
		flex-shrink: 0;
	}

	.priority-option-label {
		flex: 1;
		font-weight: 500;
	}

	.priority-check {
		color: var(--color-primary);
		flex-shrink: 0;
	}

	@keyframes slideDown {
		from {
			opacity: 0;
			transform: translateY(-10px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	/* Responsive */
	@media (max-width: 640px) {
		.priority-select-button {
			padding: 10px 14px;
			font-size: 14px;
		}

		.priority-indicator {
			width: 28px;
			height: 28px;
		}

		.priority-option {
			padding: 8px 10px;
			font-size: 14px;
		}
	}
</style>

