<script lang="ts">
	import { createEventDispatcher } from 'svelte';
	import { TaskController } from '../../controllers/TaskController';
	import type { Task, Priority } from '../../models/task';
	import { formatDate, getDeadlineStatus } from '../utils/dateUtils';
	import FilePreview from './FilePreview.svelte';
	import TaskForm from './TaskForm.svelte';
	import { stopPropagation } from '../utils/actions';
	import { notificationStore } from '../../stores/notificationStore';

	export let task: Task;

	const dispatch = createEventDispatcher();

	let showEditForm = false;
	let showDeleteConfirm = false;

	const priorityLabels: Record<Priority, string> = {
		HIGH: 'Alta',
		MEDIUM: 'Media',
		LOW: 'Baja'
	};

	const priorityIcons: Record<Priority, string> = {
		HIGH: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z',
		MEDIUM: 'M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
		LOW: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z'
	};

	function getPriorityColor(priority: Priority) {
		switch (priority) {
			case 'HIGH':
				return 'task-badge-high';
			case 'MEDIUM':
				return 'task-badge-medium';
			case 'LOW':
			default:
				return 'task-badge-low';
		}
	}

	function getStatusColor() {
		const status = getDeadlineStatus(task.deadline);
		switch (status) {
			case 'overdue':
				return 'border-l-4 border-red-500 bg-gradient-to-r from-red-50 to-white dark:from-red-900/20 dark:to-gray-800';
			case 'today':
				return 'border-l-4 border-orange-500 bg-gradient-to-r from-orange-50 to-white dark:from-orange-900/20 dark:to-gray-800 task-card-today';
			case 'soon':
				return 'border-l-4 border-yellow-500 bg-gradient-to-r from-yellow-50 to-white dark:from-yellow-900/20 dark:to-gray-800';
			default:
				return 'border-l-4 border-gray-300 dark:border-gray-600';
		}
	}

	function getStatusText() {
		const status = getDeadlineStatus(task.deadline);
		switch (status) {
			case 'overdue':
				return 'Atrasada';
			case 'today':
				return 'Vence hoy';
			case 'soon':
				return 'Vence pronto';
			default:
				return '';
		}
	}

	function getStatusIcon() {
		const status = getDeadlineStatus(task.deadline);
		switch (status) {
			case 'overdue':
				return 'M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z';
			case 'today':
				return 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z';
			case 'soon':
				return 'M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z';
			default:
				return '';
		}
	}

	function getAttachmentName() {
		return (
			task.attachment?.originalName ??
			task.attachment?.publicId?.split('/').pop() ??
			'Archivo adjunto'
		);
	}

	async function toggleComplete() {
		try {
			await TaskController.toggleCompletion(task.id, !task.completed);
			notificationStore.show(
				task.completed ? 'Tarea marcada como pendiente' : 'Tarea completada',
				'success'
			);
				dispatch('updated');
		} catch (error) {
			console.error('Error updating task:', error);
			notificationStore.show('Error al actualizar la tarea', 'error');
		}
	}

	async function handleDelete() {
		try {
			await TaskController.remove(task.id);
			notificationStore.show('Tarea eliminada correctamente', 'success');
				dispatch('deleted');
		} catch (error) {
			console.error('Error deleting task:', error);
			notificationStore.show('Error al eliminar la tarea', 'error');
		}
	}
</script>

<div
	class="task-card {getStatusColor()} {task.completed ? 'task-completed' : ''}"
	role="article"
	aria-label="Tarea: {task.description}"
>
	<!-- Header con badges y toggle -->
	<div class="task-card-header">
		<div class="task-badges">
			<span class="task-badge task-badge-priority {getPriorityColor(task.priority)}">
				<svg xmlns="http://www.w3.org/2000/svg" class="task-badge-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d={priorityIcons[task.priority]} />
				</svg>
				<span class="task-badge-text">Prioridad {priorityLabels[task.priority]}</span>
				</span>
				{#if getStatusText()}
					<span
					class="task-badge task-badge-status {getDeadlineStatus(task.deadline) === 'overdue'
						? 'task-badge-overdue'
							: getDeadlineStatus(task.deadline) === 'today'
							? 'task-badge-today'
							: 'task-badge-soon'}"
					>
					<svg xmlns="http://www.w3.org/2000/svg" class="task-badge-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d={getStatusIcon()} />
					</svg>
					<span class="task-badge-text">{getStatusText()}</span>
					</span>
				{/if}
			</div>
		<div class="task-complete-wrapper">
			<button
				type="button"
				on:click={toggleComplete}
				class="task-complete-btn {task.completed ? 'task-complete-btn-active' : ''}"
				aria-label="Marcar tarea como {task.completed ? 'pendiente' : 'completada'}"
				title={task.completed ? 'Marcar como pendiente' : 'Marcar como completada'}
			>
				{#if task.completed}
					<svg xmlns="http://www.w3.org/2000/svg" class="task-complete-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
					</svg>
				{:else}
					<svg xmlns="http://www.w3.org/2000/svg" class="task-complete-icon task-complete-icon-empty" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
					</svg>
				{/if}
			</button>
			<span class="task-complete-label">
				{task.completed ? 'Completada' : 'Completar'}
			</span>
		</div>
	</div>

	<!-- Título de la tarea -->
	<h3 class="task-title {task.completed ? 'task-title-completed' : ''}">
		{task.description}
	</h3>

	<!-- Información de fechas -->
	<div class="task-dates">
		<div class="task-date-item">
			<svg xmlns="http://www.w3.org/2000/svg" class="task-date-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
			</svg>
			<span class="task-date-label">Creada:</span>
			<span class="task-date-value">{formatDate(task.createdAt)}</span>
		</div>
		<div class="task-date-item">
			<svg xmlns="http://www.w3.org/2000/svg" class="task-date-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
			</svg>
			<span class="task-date-label">Vence:</span>
			<span class="task-date-value task-date-deadline {getDeadlineStatus(task.deadline) === 'overdue' ? 'task-date-overdue' : getDeadlineStatus(task.deadline) === 'today' ? 'task-date-today' : ''}">
				{formatDate(task.deadline)}
			</span>
		</div>
	</div>

	<!-- Archivo adjunto -->
	{#if task.attachment}
		<div class="task-attachment">
			<FilePreview
				fileUrl={task.attachment.fileUrl}
				fileName={getAttachmentName()}
				fileType={task.attachment.resourceType === 'image' ? 'image' : 'document'}
			/>
		</div>
	{/if}

	<!-- Botones de acción -->
	<div class="task-actions">
		<button
			on:click={() => (showEditForm = true)}
			class="task-action-btn task-action-edit"
			aria-label="Editar tarea"
		>
			<svg xmlns="http://www.w3.org/2000/svg" class="task-action-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
			</svg>
			<span>Editar</span>
		</button>
		<button
			on:click={() => (showDeleteConfirm = true)}
			class="task-action-btn task-action-delete"
			aria-label="Eliminar tarea"
		>
			<svg xmlns="http://www.w3.org/2000/svg" class="task-action-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
			</svg>
			<span>Eliminar</span>
		</button>
	</div>
</div>

<!-- Edit Form Modal -->
{#if showEditForm}
	<div
		class="modal-overlay"
		on:click={() => (showEditForm = false)}
		on:keydown={(e) => e.key === 'Escape' && (showEditForm = false)}
		role="button"
		tabindex="0"
		aria-label="Cerrar modal"
	>
		<div
			class="modal-content"
			role="dialog"
			aria-modal="true"
			aria-label="Editar tarea"
			use:stopPropagation
		>
			<TaskForm
				task={task}
				on:updated={() => {
					showEditForm = false;
					dispatch('updated');
				}}
				on:created={() => {
					showEditForm = false;
					dispatch('updated');
				}}
				on:cancel={() => (showEditForm = false)}
			/>
		</div>
	</div>
{/if}

<!-- Delete Confirmation Modal -->
{#if showDeleteConfirm}
	<div
		class="modal-overlay"
		on:click={() => (showDeleteConfirm = false)}
		on:keydown={(e) => e.key === 'Escape' && (showDeleteConfirm = false)}
		role="button"
		tabindex="0"
		aria-label="Cerrar modal"
	>
		<div
			class="modal-content modal-delete"
			role="dialog"
			aria-modal="true"
			aria-label="Confirmar eliminación"
			use:stopPropagation
		>
			<div class="delete-modal-header">
				<div class="delete-modal-icon">
					<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
					</svg>
				</div>
				<h3 class="delete-modal-title">
				¿Eliminar tarea?
			</h3>
			</div>
			<p class="delete-modal-message">
				Esta acción no se puede deshacer. ¿Estás seguro de que deseas eliminar esta tarea?
			</p>
			<div class="delete-modal-actions">
				<button 
					on:click={() => (showDeleteConfirm = false)} 
					class="delete-modal-btn delete-modal-btn-cancel"
				>
					<svg xmlns="http://www.w3.org/2000/svg" class="delete-modal-btn-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
					</svg>
					<span>Cancelar</span>
				</button>
				<button
					on:click={() => {
						handleDelete();
						showDeleteConfirm = false;
					}}
					class="delete-modal-btn delete-modal-btn-confirm"
				>
					<svg xmlns="http://www.w3.org/2000/svg" class="delete-modal-btn-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
					</svg>
					<span>Eliminar</span>
				</button>
			</div>
		</div>
	</div>
{/if}

<style>
	:root {
		--color-primary: #a240ff;
		--color-primary-hover: #8b2eff;
		--color-muted: #a392b3;
	}

	/* Task Card Styles */
	.task-card {
		background: linear-gradient(135deg, rgba(255, 255, 255, 1), rgba(250, 250, 252, 0.98));
		backdrop-filter: blur(20px);
		border-radius: 18px;
		border: 2px solid rgba(163, 146, 179, 0.1);
		padding: 20px;
		box-shadow: 
			0 4px 12px rgba(0, 0, 0, 0.06),
			0 2px 4px rgba(0, 0, 0, 0.04),
			inset 0 1px 0 rgba(255, 255, 255, 0.9);
		transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
		position: relative;
		overflow: hidden;
		animation: slideUp 0.5s ease-out;
		width: 100%;
		max-width: 100%;
		box-sizing: border-box;
		word-wrap: break-word;
		overflow-wrap: break-word;
	}

	.task-card::before {
		content: '';
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		height: 5px;
		background: linear-gradient(90deg, var(--color-primary), var(--color-primary-hover), var(--color-primary));
		opacity: 0;
		transition: opacity 0.4s ease;
		z-index: 1;
	}

	.task-card::after {
		content: '';
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: radial-gradient(circle at top right, rgba(162, 64, 255, 0.03), transparent 70%);
		opacity: 0;
		transition: opacity 0.4s ease;
		pointer-events: none;
	}

	.task-card:hover {
		transform: translateY(-4px);
		box-shadow: 
			0 8px 24px rgba(0, 0, 0, 0.1),
			0 4px 8px rgba(0, 0, 0, 0.06),
			0 0 0 2px rgba(162, 64, 255, 0.15),
			inset 0 1px 0 rgba(255, 255, 255, 0.95);
		border-color: rgba(162, 64, 255, 0.25);
	}

	.task-card:hover::before {
		opacity: 1;
	}

	.task-card:hover::after {
		opacity: 1;
	}

	.task-card.task-completed {
		opacity: 0.7;
		background: linear-gradient(135deg, rgba(248, 250, 252, 1), rgba(241, 245, 249, 0.98));
		border-color: rgba(163, 146, 179, 0.08);
	}

	.task-card.task-completed::after {
		background: radial-gradient(circle at top right, rgba(156, 163, 175, 0.02), transparent 70%);
	}

	:global(.dark) .task-card {
		background: linear-gradient(135deg, rgba(17, 24, 39, 1), rgba(31, 41, 55, 0.98));
		border-color: rgba(163, 146, 179, 0.2);
		box-shadow: 
			0 4px 12px rgba(0, 0, 0, 0.5),
			0 2px 4px rgba(0, 0, 0, 0.4),
			inset 0 1px 0 rgba(255, 255, 255, 0.05);
	}

	:global(.dark) .task-card:hover {
		box-shadow: 
			0 8px 24px rgba(0, 0, 0, 0.6),
			0 4px 8px rgba(0, 0, 0, 0.5),
			0 0 0 2px rgba(162, 64, 255, 0.25),
			inset 0 1px 0 rgba(255, 255, 255, 0.08);
		border-color: rgba(162, 64, 255, 0.3);
	}

	:global(.dark) .task-card.task-completed {
		background: linear-gradient(135deg, rgba(31, 41, 55, 1), rgba(17, 24, 39, 0.98));
		border-color: rgba(163, 146, 179, 0.15);
	}

	/* Status Colors */
	.task-card.border-l-4.border-red-500 {
		border-left-width: 4px;
		border-left-color: #ef4444;
		background: linear-gradient(to right, rgba(239, 68, 68, 0.06), rgba(255, 255, 255, 1));
	}

	.task-card.border-l-4.border-red-500::after {
		background: radial-gradient(circle at top right, rgba(239, 68, 68, 0.05), transparent 70%);
	}

	.task-card.border-l-4.border-orange-500 {
		border-left-width: 4px;
		border-left-color: #f97316;
		background: linear-gradient(to right, rgba(249, 115, 22, 0.06), rgba(255, 255, 255, 1));
	}

	.task-card.border-l-4.border-orange-500::after {
		background: radial-gradient(circle at top right, rgba(249, 115, 22, 0.05), transparent 70%);
	}

	.task-card.border-l-4.border-yellow-500 {
		border-left-width: 4px;
		border-left-color: #eab308;
		background: linear-gradient(to right, rgba(234, 179, 8, 0.06), rgba(255, 255, 255, 1));
	}

	.task-card.border-l-4.border-yellow-500::after {
		background: radial-gradient(circle at top right, rgba(234, 179, 8, 0.05), transparent 70%);
	}

	:global(.dark) .task-card.border-l-4.border-red-500 {
		background: linear-gradient(to right, rgba(239, 68, 68, 0.12), rgba(17, 24, 39, 1));
	}

	:global(.dark) .task-card.border-l-4.border-red-500::after {
		background: radial-gradient(circle at top right, rgba(239, 68, 68, 0.1), transparent 70%);
	}

	:global(.dark) .task-card.border-l-4.border-orange-500 {
		background: linear-gradient(to right, rgba(249, 115, 22, 0.12), rgba(17, 24, 39, 1));
	}

	:global(.dark) .task-card.border-l-4.border-orange-500::after {
		background: radial-gradient(circle at top right, rgba(249, 115, 22, 0.1), transparent 70%);
	}

	:global(.dark) .task-card.border-l-4.border-yellow-500 {
		background: linear-gradient(to right, rgba(234, 179, 8, 0.12), rgba(17, 24, 39, 1));
	}

	:global(.dark) .task-card.border-l-4.border-yellow-500::after {
		background: radial-gradient(circle at top right, rgba(234, 179, 8, 0.1), transparent 70%);
	}

	/* Header */
	.task-card-header {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 12px;
		margin-bottom: 16px;
		width: 100%;
		min-width: 0;
	}

	.task-badges {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		flex: 1;
		min-width: 0;
		max-width: 100%;
	}

	.task-badge {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		padding: 6px 12px;
		border-radius: 8px;
		font-size: 11px;
		font-weight: 600;
		border: 1.5px solid;
		transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
		max-width: 100%;
		flex-shrink: 0;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
		backdrop-filter: blur(10px);
	}

	.task-badge-icon {
		width: 13px;
		height: 13px;
		flex-shrink: 0;
	}

	.task-badge-text {
		white-space: nowrap;
	}

	.task-badge-priority {
		transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
	}

	.task-badge-high {
		background: linear-gradient(135deg, rgba(239, 68, 68, 0.15), rgba(220, 38, 38, 0.1));
		color: #dc2626;
		border-color: rgba(239, 68, 68, 0.4);
		box-shadow: 0 2px 8px rgba(239, 68, 68, 0.15);
	}

	.task-badge-high:hover {
		background: linear-gradient(135deg, rgba(239, 68, 68, 0.2), rgba(220, 38, 38, 0.15));
		border-color: rgba(239, 68, 68, 0.5);
		transform: translateY(-1px);
		box-shadow: 0 4px 12px rgba(239, 68, 68, 0.25);
	}

	.task-badge-medium {
		background: linear-gradient(135deg, rgba(249, 115, 22, 0.15), rgba(234, 88, 12, 0.1));
		color: #ea580c;
		border-color: rgba(249, 115, 22, 0.4);
		box-shadow: 0 2px 8px rgba(249, 115, 22, 0.15);
	}

	.task-badge-medium:hover {
		background: linear-gradient(135deg, rgba(249, 115, 22, 0.2), rgba(234, 88, 12, 0.15));
		border-color: rgba(249, 115, 22, 0.5);
		transform: translateY(-1px);
		box-shadow: 0 4px 12px rgba(249, 115, 22, 0.25);
	}

	.task-badge-low {
		background: linear-gradient(135deg, rgba(16, 185, 129, 0.15), rgba(5, 150, 105, 0.1));
		color: #059669;
		border-color: rgba(16, 185, 129, 0.4);
		box-shadow: 0 2px 8px rgba(16, 185, 129, 0.15);
	}

	.task-badge-low:hover {
		background: linear-gradient(135deg, rgba(16, 185, 129, 0.2), rgba(5, 150, 105, 0.15));
		border-color: rgba(16, 185, 129, 0.5);
		transform: translateY(-1px);
		box-shadow: 0 4px 12px rgba(16, 185, 129, 0.25);
	}

	.task-badge-status {
		color: white;
		font-weight: 600;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
	}

	.task-badge-status:hover {
		transform: translateY(-1px);
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
	}

	.task-badge-overdue {
		background: linear-gradient(135deg, #ef4444, #dc2626);
		border-color: #dc2626;
	}

	.task-badge-today {
		background: linear-gradient(135deg, #f97316, #ea580c);
		border-color: #ea580c;
	}

	.task-badge-soon {
		background: linear-gradient(135deg, #eab308, #ca8a04);
		border-color: #ca8a04;
	}

	:global(.dark) .task-badge-high {
		background: linear-gradient(135deg, rgba(239, 68, 68, 0.25), rgba(220, 38, 38, 0.2));
		color: #fca5a5;
		border-color: rgba(239, 68, 68, 0.4);
		box-shadow: 0 2px 8px rgba(239, 68, 68, 0.2);
	}

	:global(.dark) .task-badge-high:hover {
		background: linear-gradient(135deg, rgba(239, 68, 68, 0.3), rgba(220, 38, 38, 0.25));
		border-color: rgba(239, 68, 68, 0.5);
		box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
	}

	:global(.dark) .task-badge-medium {
		background: linear-gradient(135deg, rgba(249, 115, 22, 0.25), rgba(234, 88, 12, 0.2));
		color: #fdba74;
		border-color: rgba(249, 115, 22, 0.4);
		box-shadow: 0 2px 8px rgba(249, 115, 22, 0.2);
	}

	:global(.dark) .task-badge-medium:hover {
		background: linear-gradient(135deg, rgba(249, 115, 22, 0.3), rgba(234, 88, 12, 0.25));
		border-color: rgba(249, 115, 22, 0.5);
		box-shadow: 0 4px 12px rgba(249, 115, 22, 0.3);
	}

	:global(.dark) .task-badge-low {
		background: linear-gradient(135deg, rgba(16, 185, 129, 0.25), rgba(5, 150, 105, 0.2));
		color: #6ee7b7;
		border-color: rgba(16, 185, 129, 0.4);
		box-shadow: 0 2px 8px rgba(16, 185, 129, 0.2);
	}

	:global(.dark) .task-badge-low:hover {
		background: linear-gradient(135deg, rgba(16, 185, 129, 0.3), rgba(5, 150, 105, 0.25));
		border-color: rgba(16, 185, 129, 0.5);
		box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
	}

	/* Efecto especial para tareas que vencen hoy */
	.task-card-today {
		position: relative;
		animation: pulseGlow 2s ease-in-out infinite;
	}

	.task-card-today::before {
		content: '';
		position: absolute;
		inset: -2px;
		border-radius: 22px;
		background: linear-gradient(135deg, rgba(249, 115, 22, 0.3), rgba(234, 88, 12, 0.2));
		z-index: -1;
		opacity: 0;
		animation: pulseBorder 2s ease-in-out infinite;
	}

	:global(.dark) .task-card-today::before {
		background: linear-gradient(135deg, rgba(249, 115, 22, 0.4), rgba(234, 88, 12, 0.3));
	}

	@keyframes pulseGlow {
		0%, 100% {
			box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06), 0 2px 4px rgba(0, 0, 0, 0.04), 0 0 0 0 rgba(249, 115, 22, 0.4);
		}
		50% {
			box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06), 0 2px 4px rgba(0, 0, 0, 0.04), 0 0 0 4px rgba(249, 115, 22, 0.2);
		}
	}

	:global(.dark) .task-card-today {
		animation: pulseGlowDark 2s ease-in-out infinite;
	}

	@keyframes pulseGlowDark {
		0%, 100% {
			box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5), 0 2px 4px rgba(0, 0, 0, 0.4), 0 0 0 0 rgba(249, 115, 22, 0.5);
		}
		50% {
			box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5), 0 2px 4px rgba(0, 0, 0, 0.4), 0 0 0 4px rgba(249, 115, 22, 0.3);
		}
	}

	@keyframes pulseBorder {
		0%, 100% {
			opacity: 0;
			transform: scale(1);
		}
		50% {
			opacity: 0.6;
			transform: scale(1.02);
		}
	}

	/* Complete Button Wrapper */
	.task-complete-wrapper {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
		flex-shrink: 0;
	}

	.task-complete-label {
		font-size: 11px;
		font-weight: 600;
		color: #6b7280;
		text-align: center;
		white-space: nowrap;
		transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
		line-height: 1.2;
		letter-spacing: 0.2px;
	}

	.task-complete-wrapper:hover .task-complete-label {
		color: var(--color-primary);
		font-weight: 700;
	}

	.task-complete-btn-active + .task-complete-label {
		color: var(--color-primary);
		font-weight: 700;
	}

	/* Complete Button */
	.task-complete-btn {
		width: 44px;
		height: 44px;
		border-radius: 12px;
		border: 2.5px solid #e5e7eb;
		background: linear-gradient(135deg, #f9fafb, #ffffff);
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
		flex-shrink: 0;
		padding: 0;
		margin: 0;
		outline: none;
		position: relative;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
	}

	.task-complete-btn::before {
		content: '';
		position: absolute;
		inset: -2px;
		border-radius: 16px;
		background: linear-gradient(135deg, var(--color-primary), var(--color-primary-hover));
		opacity: 0;
		transition: opacity 0.3s ease;
		z-index: -1;
	}

	.task-complete-btn:hover {
		border-color: var(--color-primary);
		background: linear-gradient(135deg, rgba(162, 64, 255, 0.1), rgba(162, 64, 255, 0.05));
		transform: translateY(-2px) scale(1.05);
		box-shadow: 0 6px 20px rgba(162, 64, 255, 0.25);
	}

	.task-complete-btn:hover::before {
		opacity: 0.1;
	}

	.task-complete-btn:active {
		transform: translateY(0) scale(1);
		box-shadow: 0 2px 8px rgba(162, 64, 255, 0.2);
	}

	.task-complete-btn-active {
		background: linear-gradient(135deg, var(--color-primary), var(--color-primary-hover));
		border-color: var(--color-primary);
		box-shadow: 0 4px 20px rgba(162, 64, 255, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2);
	}

	.task-complete-btn-active::before {
		opacity: 0;
	}

	.task-complete-btn-active:hover {
		background: linear-gradient(135deg, var(--color-primary-hover), var(--color-primary));
		box-shadow: 0 6px 24px rgba(162, 64, 255, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.2);
		transform: translateY(-2px) scale(1.05);
	}

	.task-complete-icon {
		width: 24px;
		height: 24px;
		color: #9ca3af;
		transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
		stroke-width: 2.5;
	}

	.task-complete-icon-empty {
		color: #6b7280;
	}

	.task-complete-btn-active .task-complete-icon {
		color: #ffffff;
		stroke-width: 3;
		filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.1));
	}

	.task-complete-btn:hover .task-complete-icon {
		color: var(--color-primary);
		transform: scale(1.1);
	}

	.task-complete-btn-active:hover .task-complete-icon {
		color: #ffffff;
		transform: scale(1.1);
	}

	/* Dark Mode Styles */
	:global(.dark) .task-complete-label {
		color: #9ca3af;
	}

	:global(.dark) .task-complete-wrapper:hover .task-complete-label {
		color: #c084fc;
	}

	:global(.dark) .task-complete-btn-active + .task-complete-label {
		color: #c084fc;
	}

	:global(.dark) .task-complete-btn {
		border-color: rgba(163, 146, 179, 0.3);
		background: linear-gradient(135deg, rgba(31, 41, 55, 0.8), rgba(17, 24, 39, 0.9));
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
	}

	:global(.dark) .task-complete-btn:hover {
		border-color: #c084fc;
		background: linear-gradient(135deg, rgba(162, 64, 255, 0.2), rgba(139, 92, 246, 0.15));
		box-shadow: 0 6px 20px rgba(162, 64, 255, 0.3);
	}

	:global(.dark) .task-complete-btn-active {
		background: linear-gradient(135deg, var(--color-primary), var(--color-primary-hover));
		border-color: var(--color-primary);
		box-shadow: 0 4px 20px rgba(162, 64, 255, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.1);
	}

	:global(.dark) .task-complete-btn-active:hover {
		background: linear-gradient(135deg, var(--color-primary-hover), var(--color-primary));
		box-shadow: 0 6px 24px rgba(162, 64, 255, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.1);
	}

	:global(.dark) .task-complete-icon {
		color: #9ca3af;
	}

	:global(.dark) .task-complete-icon-empty {
		color: #6b7280;
	}

	:global(.dark) .task-complete-btn:hover .task-complete-icon {
		color: #c084fc;
	}

	/* Title */
	.task-title {
		font-size: 18px;
		font-weight: 700;
		color: #1f2937;
		margin: 0 0 20px 0;
		line-height: 1.5;
		transition: all 0.3s ease;
		word-wrap: break-word;
		overflow-wrap: break-word;
		width: 100%;
		max-width: 100%;
		display: block;
		letter-spacing: -0.2px;
	}

	.task-title-completed {
		text-decoration: line-through;
		color: #9ca3af;
		opacity: 0.7;
	}

	:global(.dark) .task-title {
		color: #f9fafb;
	}

	:global(.dark) .task-title-completed {
		color: #6b7280;
	}

	/* Dates */
	.task-dates {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 12px;
		margin-bottom: 20px;
		padding: 16px 18px;
		background: linear-gradient(135deg, rgba(163, 146, 179, 0.06), rgba(163, 146, 179, 0.03));
		border-radius: 16px;
		border: 1.5px solid rgba(163, 146, 179, 0.12);
		backdrop-filter: blur(10px);
		box-shadow: inset 0 1px 2px rgba(255, 255, 255, 0.5);
	}

	.task-date-item {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 13px;
		color: #6b7280;
		min-width: 0;
		flex-wrap: wrap;
	}

	.task-date-icon {
		width: 16px;
		height: 16px;
		color: var(--color-muted);
		flex-shrink: 0;
		opacity: 0.7;
		transition: all 0.2s ease;
	}

	.task-date-item:hover .task-date-icon {
		opacity: 1;
		color: var(--color-primary);
		transform: scale(1.1);
	}

	.task-date-label {
		font-weight: 600;
		color: #4b5563;
		letter-spacing: 0.2px;
	}

	.task-date-value {
		color: #1f2937;
		min-width: 0;
		flex-shrink: 0;
	}

	.task-date-deadline {
		font-weight: 600;
	}

	.task-date-overdue {
		color: #ef4444;
	}

	.task-date-today {
		color: #f97316;
	}

	:global(.dark) .task-dates {
		background: linear-gradient(135deg, rgba(163, 146, 179, 0.12), rgba(163, 146, 179, 0.06));
		border-color: rgba(163, 146, 179, 0.18);
		box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.3);
	}

	:global(.dark) .task-date-item {
		color: #9ca3af;
	}

	:global(.dark) .task-date-label {
		color: #d1d5db;
	}

	:global(.dark) .task-date-value {
		color: #f9fafb;
	}

	:global(.dark) .task-date-overdue {
		color: #fca5a5;
	}

	:global(.dark) .task-date-today {
		color: #fdba74;
	}

	/* Attachment */
	.task-attachment {
		margin-bottom: 20px;
	}

	/* Actions */
	.task-actions {
		display: flex;
		gap: 12px;
		padding-top: 24px;
		border-top: 1.5px solid rgba(163, 146, 179, 0.12);
		margin-top: 4px;
	}

	.task-action-btn {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		padding: 13px 22px;
		border-radius: 14px;
		font-size: 14px;
		font-weight: 600;
		border: 1.5px solid;
		cursor: pointer;
		transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
		white-space: nowrap;
		backdrop-filter: blur(10px);
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
	}
	
	.task-action-btn span {
		display: inline-block;
	}

	.task-action-icon {
		width: 16px;
		height: 16px;
		transition: transform 0.3s ease;
	}

	.task-action-btn:hover .task-action-icon {
		transform: scale(1.1);
	}

	.task-action-edit {
		background: linear-gradient(135deg, rgba(163, 146, 179, 0.12), rgba(163, 146, 179, 0.08));
		color: #4b5563;
		border-color: rgba(163, 146, 179, 0.25);
	}

	.task-action-edit:hover {
		background: linear-gradient(135deg, rgba(163, 146, 179, 0.18), rgba(163, 146, 179, 0.12));
		border-color: rgba(163, 146, 179, 0.35);
		transform: translateY(-2px);
		box-shadow: 0 4px 16px rgba(163, 146, 179, 0.2);
	}

	.task-action-delete {
		background: linear-gradient(135deg, rgba(239, 68, 68, 0.12), rgba(239, 68, 68, 0.08));
		color: #dc2626;
		border-color: rgba(239, 68, 68, 0.25);
	}

	.task-action-delete:hover {
		background: linear-gradient(135deg, rgba(239, 68, 68, 0.18), rgba(239, 68, 68, 0.12));
		border-color: rgba(239, 68, 68, 0.35);
		transform: translateY(-2px);
		box-shadow: 0 4px 16px rgba(239, 68, 68, 0.25);
	}

	:global(.dark) .task-action-edit {
		background: rgba(163, 146, 179, 0.15);
		color: #d1d5db;
		border-color: rgba(163, 146, 179, 0.25);
	}

	:global(.dark) .task-action-edit:hover {
		background: rgba(163, 146, 179, 0.2);
	}

	:global(.dark) .task-action-delete {
		background: rgba(239, 68, 68, 0.15);
		color: #fca5a5;
		border-color: rgba(239, 68, 68, 0.25);
	}

	:global(.dark) .task-action-delete:hover {
		background: rgba(239, 68, 68, 0.2);
	}

	/* Modal Styles */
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

	.modal-content.modal-delete {
		width: min(500px, 95vw);
		min-height: auto;
		max-height: auto;
		padding: 32px;
	}

	:global(.dark) .modal-content {
		background: rgb(17 24 39 / 95%);
		box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.05);
	}

	/* Delete Modal Styles */
	.delete-modal-header {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 16px;
		margin-bottom: 24px;
		text-align: center;
	}

	.delete-modal-icon {
		width: 64px;
		height: 64px;
		border-radius: 50%;
		background: linear-gradient(135deg, rgba(239, 68, 68, 0.15), rgba(239, 68, 68, 0.1));
		display: flex;
		align-items: center;
		justify-content: center;
		color: #ef4444;
		border: 2px solid rgba(239, 68, 68, 0.2);
		box-shadow: 0 4px 16px rgba(239, 68, 68, 0.2);
	}

	.delete-modal-icon svg {
		width: 32px;
		height: 32px;
	}

	.delete-modal-title {
		font-size: 24px;
		font-weight: 700;
		color: #1f2937;
		margin: 0;
		letter-spacing: -0.5px;
	}

	:global(.dark) .delete-modal-title {
		color: #f9fafb;
	}

	.delete-modal-message {
		font-size: 15px;
		line-height: 1.6;
		color: #6b7280;
		margin: 0 0 32px 0;
		text-align: center;
		padding: 0 8px;
	}

	:global(.dark) .delete-modal-message {
		color: #9ca3af;
	}

	.delete-modal-actions {
		display: flex;
		gap: 12px;
		width: 100%;
	}

	.delete-modal-btn {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		padding: 14px 24px;
		border-radius: 14px;
		font-size: 15px;
		font-weight: 600;
		border: 1.5px solid;
		cursor: pointer;
		transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
		backdrop-filter: blur(10px);
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
	}

	.delete-modal-btn-icon {
		width: 18px;
		height: 18px;
		transition: transform 0.3s ease;
	}

	.delete-modal-btn:hover .delete-modal-btn-icon {
		transform: scale(1.1);
	}

	.delete-modal-btn-cancel {
		background: linear-gradient(135deg, rgba(163, 146, 179, 0.12), rgba(163, 146, 179, 0.08));
		color: #4b5563;
		border-color: rgba(163, 146, 179, 0.25);
	}

	.delete-modal-btn-cancel:hover {
		background: linear-gradient(135deg, rgba(163, 146, 179, 0.18), rgba(163, 146, 179, 0.12));
		border-color: rgba(163, 146, 179, 0.35);
		transform: translateY(-2px);
		box-shadow: 0 4px 16px rgba(163, 146, 179, 0.2);
	}

	.delete-modal-btn-confirm {
		background: linear-gradient(135deg, #ef4444, #dc2626);
		color: white;
		border-color: #dc2626;
		box-shadow: 0 4px 16px rgba(239, 68, 68, 0.3);
	}

	.delete-modal-btn-confirm:hover {
		background: linear-gradient(135deg, #dc2626, #b91c1c);
		border-color: #b91c1c;
		transform: translateY(-2px);
		box-shadow: 0 6px 20px rgba(239, 68, 68, 0.4);
	}

	.delete-modal-btn-confirm:active {
		transform: translateY(0);
	}

	:global(.dark) .delete-modal-icon {
		background: linear-gradient(135deg, rgba(239, 68, 68, 0.2), rgba(239, 68, 68, 0.15));
		border-color: rgba(239, 68, 68, 0.3);
		color: #fca5a5;
		box-shadow: 0 4px 16px rgba(239, 68, 68, 0.3);
	}

	:global(.dark) .delete-modal-btn-cancel {
		background: linear-gradient(135deg, rgba(163, 146, 179, 0.15), rgba(163, 146, 179, 0.1));
		color: #d1d5db;
		border-color: rgba(163, 146, 179, 0.25);
	}

	:global(.dark) .delete-modal-btn-cancel:hover {
		background: linear-gradient(135deg, rgba(163, 146, 179, 0.2), rgba(163, 146, 179, 0.15));
	}

	:global(.dark) .delete-modal-btn-confirm {
		background: linear-gradient(135deg, #ef4444, #dc2626);
		box-shadow: 0 4px 16px rgba(239, 68, 68, 0.4);
	}

	:global(.dark) .delete-modal-btn-confirm:hover {
		background: linear-gradient(135deg, #dc2626, #b91c1c);
		box-shadow: 0 6px 20px rgba(239, 68, 68, 0.5);
	}

	@keyframes slideUp {
		from {
			opacity: 0;
			transform: translateY(20px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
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
	@media (max-width: 640px) {
		.task-dates {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 768px) {
		.modal-content {
			width: 95vw;
			margin: 12px;
		}

		.task-card {
			padding: 20px;
		}

		.task-title {
			font-size: 16px;
		}
	}
</style>

