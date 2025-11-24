<script lang="ts">
	import { onMount } from 'svelte';
	import { currentUser } from '../stores/authStore';
	import { tasks, loading } from '../stores/taskStore';
	import { TaskController } from '../controllers/TaskController';
	import { AuthController } from '../controllers/AuthController';
	import type { Priority, TaskFilters } from '../models/task';
	import TaskCard from '../lib/components/TaskCard.svelte';
	import TaskForm from '../lib/components/TaskForm.svelte';
	import SearchFilters from '../lib/components/SearchFilters.svelte';
	import DarkModeToggle from '../lib/components/DarkModeToggle.svelte';
	import { stopPropagation } from '../lib/utils/actions';
	import { notificationStore } from '../stores/notificationStore';

	let showForm = false;
	let searchText = '';
	let filterPriority: Priority | 'ALL' = 'ALL';
	let filterDate: 'ALL' | 'TODAY' | 'OVERDUE' | 'UPCOMING' = 'ALL';

	onMount(async () => {
		// Esperar a que el usuario esté autenticado antes de cargar tareas
		const unsubscribe = currentUser.subscribe(async (user) => {
			if (user) {
				await loadTasks();
				unsubscribe();
			}
		});
	});

	async function loadTasks() {
		try {
			const today = new Date();
			today.setHours(0, 0, 0, 0);
			const tomorrow = new Date(today);
			tomorrow.setDate(tomorrow.getDate() + 1);
			const now = new Date().toISOString();

			let taskFilters: TaskFilters = {
				search: searchText || undefined,
				priority: filterPriority === 'ALL' ? undefined : (filterPriority as Priority),
			};

			if (filterDate === 'TODAY') {
				taskFilters.from = today.toISOString();
				taskFilters.to = tomorrow.toISOString();
			} else if (filterDate === 'OVERDUE') {
				taskFilters.to = now;
			} else if (filterDate === 'UPCOMING') {
				taskFilters.from = now;
			}

			await TaskController.load(taskFilters);
		} catch (error) {
			console.error('Error loading tasks:', error);
			notificationStore.show('Error al cargar las tareas', 'error');
		}
	}

	async function handleTaskCreated() {
		showForm = false;
		await loadTasks();
		notificationStore.show('¡Tarea creada exitosamente!', 'success');
	}

	async function handleTaskUpdated() {
		await loadTasks();
		notificationStore.show('Tarea actualizada correctamente', 'success');
	}

	async function handleTaskDeleted() {
		await loadTasks();
		notificationStore.show('Tarea eliminada', 'info');
	}

	async function handleLogout() {
		try {
			await AuthController.logout();
			notificationStore.show('Sesión cerrada correctamente', 'info');
		} catch (error) {
			console.error('Error al cerrar sesión:', error);
			notificationStore.show('Error al cerrar sesión', 'error');
		}
	}

	function handleSearchChange(text: string) {
		searchText = text;
		loadTasks();
	}

	function handlePriorityFilter(priority: Priority | 'ALL') {
		filterPriority = priority;
		loadTasks();
	}

	function handleDateFilter(date: 'ALL' | 'TODAY' | 'OVERDUE' | 'UPCOMING') {
		filterDate = date;
		loadTasks();
	}

	$: if (typeof document !== 'undefined') {
		document.body.classList.toggle('modal-locked', showForm);
	}
</script>

<svelte:window on:keydown={(e) => e.key === 'Escape' && (showForm = false)} />

<div class="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
	<!-- Header -->
	<header class="main-header">
		<div class="header-container">
			<div class="header-left">
				<div class="logo-wrapper">
					<div class="logo-icon">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							width="24"
							height="24"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
						</svg>
					</div>
					<h1 class="header-title">Mis Tareas</h1>
				</div>
				<DarkModeToggle />
			</div>
			<div class="header-actions">
				<button
					on:click={() => (showForm = true)}
					class="btn-new-task"
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="btn-icon"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M12 4v16m8-8H4"
						/>
					</svg>
					<span>Nueva Tarea</span>
				</button>
				<button on:click={handleLogout} class="btn-logout">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="btn-icon"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
						/>
					</svg>
					<span>Cerrar Sesión</span>
				</button>
			</div>
		</div>
	</header>

	<!-- Main Content -->
	<main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
		<!-- Search and Filters -->
		<SearchFilters
			{searchText}
			{filterPriority}
			{filterDate}
			on:searchChange={(e) => handleSearchChange(e.detail)}
			on:priorityFilter={(e) => handlePriorityFilter(e.detail)}
			on:dateFilter={(e) => handleDateFilter(e.detail)}
		/>

		<!-- Tasks List -->
		{#if $loading}
			<div class="loading-container">
				<div class="spinner"></div>
				<p class="loading-text">Cargando tareas...</p>
			</div>
		{:else if $tasks.length === 0}
			<div class="empty-state">
				<div class="empty-icon">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="80"
						height="80"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="1.5"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
					</svg>
				</div>
				<h3 class="empty-title">No hay tareas</h3>
				<p class="empty-message">
					¡Crea tu primera tarea para comenzar a organizarte!
				</p>
				<button
					on:click={() => (showForm = true)}
					class="btn-empty-action"
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="btn-icon"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M12 4v16m8-8H4"
						/>
					</svg>
					Crear Primera Tarea
				</button>
			</div>
		{:else}
			<div class="tasks-grid">
				{#each $tasks as task (task.id)}
					<TaskCard
						{task}
						on:updated={handleTaskUpdated}
						on:deleted={handleTaskDeleted}
					/>
				{/each}
			</div>
		{/if}
	</main>

	<!-- Task Form Modal -->
	{#if showForm}
		<div
			class="modal-overlay"
			on:click={() => (showForm = false)}
			on:keydown={(e) => e.key === 'Escape' && (showForm = false)}
			role="button"
			tabindex="0"
			aria-label="Cerrar modal"
		>
			<div
				class="modal-content"
				role="dialog"
				aria-modal="true"
				aria-label="Formulario de tarea"
				use:stopPropagation
			>
				<TaskForm
					on:created={handleTaskCreated}
					on:cancel={() => (showForm = false)}
				/>
			</div>
		</div>
	{/if}
</div>

<style>
	:root {
		--color-primary: #a240ff;
		--color-primary-hover: #8b2eff;
		--color-muted: #a392b3;
	}

	.main-header {
		background: rgb(255 255 255 / 95%);
		backdrop-filter: blur(20px);
		box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
		border-bottom: 1px solid rgba(163, 146, 179, 0.2);
		position: sticky;
		top: 0;
		z-index: 100;
		transition: all 0.3s ease;
	}

	:global(.dark) .main-header {
		background: rgb(17 24 39 / 95%);
		border-bottom-color: rgba(163, 146, 179, 0.1);
		box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
	}

	.header-container {
		max-width: 1400px;
		margin: 0 auto;
		padding: 20px 24px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 24px;
	}

	.header-left {
		display: flex;
		align-items: center;
		gap: 20px;
	}

	.logo-wrapper {
		display: flex;
		align-items: center;
		gap: 12px;
	}

	.logo-icon {
		width: 40px;
		height: 40px;
		border-radius: 12px;
		background: linear-gradient(135deg, var(--color-primary), var(--color-primary-hover));
		display: flex;
		align-items: center;
		justify-content: center;
		color: white;
		box-shadow: 0 4px 16px rgba(162, 64, 255, 0.3);
		transition: transform 0.3s ease;
	}

	.logo-icon:hover {
		transform: scale(1.05);
	}

	.header-title {
		font-size: 24px;
		font-weight: 700;
		margin: 0;
		background: linear-gradient(135deg, var(--color-primary), var(--color-primary-hover));
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
		background-clip: text;
		transition: all 0.3s ease;
	}

	:global(.dark) .header-title {
		background: linear-gradient(135deg, #c084fc, var(--color-primary));
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
		background-clip: text;
	}

	.header-actions {
		display: flex;
		align-items: center;
		gap: 12px;
	}

	.btn-new-task {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 12px 24px;
		background: var(--color-primary);
		color: white;
		border: none;
		border-radius: 12px;
		font-size: 15px;
		font-weight: 600;
		cursor: pointer;
		transition: all 0.3s ease;
		box-shadow: 0 4px 16px rgba(162, 64, 255, 0.3);
	}

	.btn-new-task:hover {
		background: var(--color-primary-hover);
		transform: translateY(-2px);
		box-shadow: 0 8px 24px rgba(162, 64, 255, 0.4);
	}

	.btn-new-task:active {
		transform: translateY(0);
	}

	.btn-logout {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 12px 20px;
		background: rgba(163, 146, 179, 0.1);
		border: 2px solid rgba(163, 146, 179, 0.2);
		border-radius: 12px;
		color: #1f2937;
		font-size: 15px;
		font-weight: 500;
		cursor: pointer;
		transition: all 0.3s ease;
	}

	:global(.dark) .btn-logout {
		background: rgba(163, 146, 179, 0.15);
		border-color: rgba(163, 146, 179, 0.3);
		color: #f9fafb;
	}

	.btn-logout:hover {
		background: rgba(163, 146, 179, 0.2);
		border-color: rgba(163, 146, 179, 0.4);
		transform: translateY(-2px);
	}

	.btn-icon {
		width: 20px;
		height: 20px;
	}

	/* Main Content */
	main {
		max-width: 1400px;
		margin: 0 auto;
		padding: 32px 24px;
	}

	/* Loading State */
	.loading-container {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 80px 0;
		gap: 16px;
	}

	.spinner {
		width: 48px;
		height: 48px;
		border: 4px solid rgba(162, 64, 255, 0.1);
		border-top-color: var(--color-primary);
		border-radius: 50%;
		animation: spin 1s linear infinite;
	}

	.loading-text {
		color: var(--color-muted);
		font-size: 16px;
		font-weight: 500;
		margin: 0;
	}

	/* Empty State */
	.empty-state {
		background: rgb(255 255 255 / 95%);
		backdrop-filter: blur(20px);
		border-radius: 24px;
		padding: 80px 40px;
		text-align: center;
		box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1), 0 0 0 1px rgba(255, 255, 255, 0.1);
		border: 1px solid rgba(163, 146, 179, 0.1);
	}

	:global(.dark) .empty-state {
		background: rgb(17 24 39 / 95%);
		box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.05);
		border-color: rgba(163, 146, 179, 0.1);
	}

	.empty-icon {
		width: 100px;
		height: 100px;
		margin: 0 auto 24px;
		border-radius: 50%;
		background: linear-gradient(135deg, rgba(162, 64, 255, 0.1), rgba(139, 46, 255, 0.1));
		display: flex;
		align-items: center;
		justify-content: center;
		color: var(--color-primary);
	}

	.empty-title {
		font-size: 24px;
		font-weight: 700;
		margin: 0 0 8px;
		color: #1f2937;
	}

	:global(.dark) .empty-title {
		color: #f9fafb;
	}

	.empty-message {
		font-size: 16px;
		color: var(--color-muted);
		margin: 0 0 32px;
	}

	.btn-empty-action {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 14px 28px;
		background: var(--color-primary);
		color: white;
		border: none;
		border-radius: 12px;
		font-size: 16px;
		font-weight: 600;
		cursor: pointer;
		transition: all 0.3s ease;
		box-shadow: 0 4px 16px rgba(162, 64, 255, 0.3);
	}

	.btn-empty-action:hover {
		background: var(--color-primary-hover);
		transform: translateY(-2px);
		box-shadow: 0 8px 24px rgba(162, 64, 255, 0.4);
	}

	/* Tasks Grid */
	.tasks-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(420px, 1fr));
		gap: 24px;
	}

	@media (min-width: 1400px) {
		.tasks-grid {
			grid-template-columns: repeat(auto-fill, minmax(480px, 1fr));
		}
	}

	/* Modal */
	.modal-overlay {
		position: fixed;
		inset: 0;
		background: rgba(0, 0, 0, 0.6);
		backdrop-filter: blur(4px);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 1000;
		padding: 20px;
		animation: fadeIn 0.2s ease-out;
	}

	:global(body.modal-locked) {
		overflow: hidden;
	}

	.modal-content {
		background: rgb(255 255 255 / 95%);
		backdrop-filter: blur(20px);
		border-radius: 24px;
		box-shadow: 0 30px 80px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.1);
		width: min(720px, 95vw);
		min-height: 80vh;
		max-height: 96vh;
		overflow: hidden;
		display: flex;
		flex-direction: column;
		animation: scaleIn 0.3s ease-out;
		margin: 24px;
	}

	:global(.dark) .modal-content {
		background: rgb(17 24 39 / 95%);
		box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.05);
	}

	@keyframes spin {
		from {
			transform: rotate(0deg);
		}
		to {
			transform: rotate(360deg);
		}
	}

	@keyframes fadeIn {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}

	@keyframes scaleIn {
		from {
			opacity: 0;
			transform: scale(0.95);
		}
		to {
			opacity: 1;
			transform: scale(1);
		}
	}

	/* Responsive */
	@media (max-width: 768px) {
		.header-container {
			flex-direction: column;
			align-items: stretch;
			gap: 16px;
		}

		.header-left {
			justify-content: space-between;
		}

		.header-actions {
			width: 100%;
		}

		.btn-new-task,
		.btn-logout {
			flex: 1;
			justify-content: center;
		}

		.tasks-grid {
			grid-template-columns: 1fr;
		}

		.empty-state {
			padding: 60px 24px;
		}
	}
</style>

