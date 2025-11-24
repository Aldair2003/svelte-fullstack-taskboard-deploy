<script lang="ts">
	import { createEventDispatcher } from 'svelte';
	import type { Priority } from '../../models/task';
	import PriorityFilterSelect from './PriorityFilterSelect.svelte';
	import DateFilterSelect from './DateFilterSelect.svelte';

	export let searchText = '';
	export let filterPriority: Priority | 'ALL' = 'ALL';
	export let filterDate: 'ALL' | 'TODAY' | 'OVERDUE' | 'UPCOMING' = 'ALL';

	const dispatch = createEventDispatcher();

	let isFocused = false;

	function handleSearchInput(event: Event) {
		const target = event.target as HTMLInputElement;
		dispatch('searchChange', target.value);
	}

	function handlePriorityChange(event: CustomEvent<Priority | 'ALL'>) {
		dispatch('priorityFilter', event.detail);
	}

	function handleDateChange(event: CustomEvent<'ALL' | 'TODAY' | 'OVERDUE' | 'UPCOMING'>) {
		dispatch('dateFilter', event.detail);
	}
</script>

<div class="card mb-6 animate-slide-down">
	<div class="space-y-4">
		<!-- Search Bar -->
		<div>
			<label for="search" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
				Buscar Tareas
			</label>
			<div class="search-input-wrapper" class:focused={isFocused}>
				<input
					id="search"
					type="text"
					value={searchText}
					on:input={handleSearchInput}
					on:focus={() => (isFocused = true)}
					on:blur={() => (isFocused = false)}
					class="search-input"
					placeholder="Buscar por descripción..."
				/>
				<div class="search-icon-wrapper">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="search-icon"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
						/>
					</svg>
				</div>
				{#if searchText}
					<button
						type="button"
						on:click={() => {
							searchText = '';
							dispatch('searchChange', '');
						}}
						class="search-clear-btn"
						aria-label="Limpiar búsqueda"
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="search-clear-icon"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M6 18L18 6M6 6l12 12"
							/>
						</svg>
					</button>
				{/if}
			</div>
		</div>

		<!-- Filters -->
		<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
			<div>
				<label
					for="priority"
					class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
				>
					Filtrar por Prioridad
				</label>
				<PriorityFilterSelect
					bind:value={filterPriority}
					on:change={(e) => handlePriorityChange(e)}
				/>
			</div>

			<div>
				<label
					for="date"
					class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
				>
					Filtrar por Fecha
				</label>
				<DateFilterSelect
					bind:value={filterDate}
					on:change={(e) => handleDateChange(e)}
				/>
			</div>
		</div>
	</div>
</div>

<style>
	:root {
		--color-primary: #a240ff;
		--color-primary-hover: #8b2eff;
		--color-muted: #a392b3;
	}

	.search-input-wrapper {
		position: relative;
		width: 100%;
		display: flex;
		align-items: center;
	}

	.search-icon-wrapper {
		position: absolute;
		left: 16px;
		top: 50%;
		transform: translateY(-50%);
		z-index: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		pointer-events: none;
	}

	.search-icon {
		width: 20px;
		height: 20px;
		color: var(--color-muted);
		transition: color 0.3s ease;
	}

	.search-input {
		width: 100%;
		padding: 12px 16px 12px 48px;
		border: 2px solid transparent;
		border-radius: 12px;
		background: #f3f4f6;
		font-size: 15px;
		font-family: inherit;
		color: #1f2937;
		transition: all 0.3s ease;
		outline: none;
	}

	.search-input::placeholder {
		color: #9ca3af;
	}

	:global(.dark) .search-input {
		background: #1f2937;
		color: #f9fafb;
	}

	:global(.dark) .search-input::placeholder {
		color: #6b7280;
	}

	.search-input:hover {
		border-color: rgba(162, 64, 255, 0.3);
		background: white;
	}

	:global(.dark) .search-input:hover {
		background: #111827;
		border-color: rgba(162, 64, 255, 0.3);
	}

	.search-input:focus {
		border-color: var(--color-primary);
		background: white;
		box-shadow: 0 0 0 4px rgba(162, 64, 255, 0.1);
	}

	.search-input-wrapper.focused .search-icon {
		color: var(--color-primary);
	}

	:global(.dark) .search-input:focus {
		background: #111827;
		box-shadow: 0 0 0 4px rgba(162, 64, 255, 0.15);
	}

	.search-clear-btn {
		position: absolute;
		right: 12px;
		top: 50%;
		transform: translateY(-50%);
		width: 32px;
		height: 32px;
		border-radius: 8px;
		display: flex;
		align-items: center;
		justify-content: center;
		background: rgba(163, 146, 179, 0.1);
		border: none;
		cursor: pointer;
		transition: all 0.2s ease;
		color: var(--color-muted);
	}

	.search-clear-btn:hover {
		background: rgba(239, 68, 68, 0.1);
		color: #ef4444;
		transform: translateY(-50%) scale(1.05);
	}

	:global(.dark) .search-clear-btn {
		background: rgba(163, 146, 179, 0.15);
	}

	:global(.dark) .search-clear-btn:hover {
		background: rgba(239, 68, 68, 0.2);
	}

	.search-clear-icon {
		width: 16px;
		height: 16px;
	}

	/* Responsive */
	@media (max-width: 640px) {
		.search-input {
			padding: 10px 14px 10px 44px;
			font-size: 14px;
		}

		.search-icon {
			width: 18px;
			height: 18px;
		}

		.search-icon-wrapper {
			left: 14px;
		}

		.search-clear-btn {
			width: 28px;
			height: 28px;
			right: 10px;
		}

		.search-clear-icon {
			width: 14px;
			height: 14px;
		}
	}
</style>

