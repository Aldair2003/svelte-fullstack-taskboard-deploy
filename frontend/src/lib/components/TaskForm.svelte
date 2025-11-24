<script lang="ts">
	import { createEventDispatcher } from 'svelte';
	import type { Task, Priority, TaskPayload } from '../../models/task';
	import { TaskController } from '../../controllers/TaskController';
	import { isValidFileType, getMaxFileSize, formatFileSize } from '../utils/fileUtils';
	import { compressImageSmart } from '../utils/imageCompression';
	import DatePicker from './DatePicker.svelte';
	import PrioritySelect from './PrioritySelect.svelte';
	import { notificationStore } from '../../stores/notificationStore';

	export let task: Task | null = null;

	const dispatch = createEventDispatcher();

	let formData: {
		description: string;
		deadline: string;
		priority: Priority;
	} = {
		description: task?.description || '',
		deadline: task?.deadline ? new Date(task.deadline).toISOString().split('T')[0] : '',
		priority: task?.priority || 'MEDIUM',
	};

	let fileInput: HTMLInputElement;
	let selectedFile: File | null = null;
	let fileRemoved = false; // Indica si el usuario eliminó explícitamente el archivo existente
	let uploading = false;
	let compressing = false; // Indica si se está comprimiendo una imagen
	let error = '';

	// Reiniciar el estado cuando cambia la tarea
	$: if (task) {
		fileRemoved = false;
		selectedFile = null;
		if (fileInput) fileInput.value = '';
	}

	async function handleSubmit() {
		if (!formData.description.trim()) {
			error = 'La descripción es requerida';
			return;
		}

		if (!formData.deadline) {
			error = 'La fecha límite es requerida';
			return;
		}

		uploading = true;
		error = '';

		try {
			const payload: TaskPayload = {
				description: formData.description,
				deadline: new Date(formData.deadline).toISOString(),
				priority: formData.priority,
			};

			if (task) {
				// Si el usuario eliminó explícitamente el archivo, enviar null
				// Si hay un archivo nuevo, enviarlo
				// Si no hay archivo nuevo y no se eliminó, preservar el existente (undefined)
				const fileToSend = fileRemoved ? null : (selectedFile ?? undefined);
				await TaskController.update(task.id, payload, fileToSend);
				notificationStore.show('Tarea actualizada exitosamente', 'success');
				// Limpiar el formulario
				formData = {
					description: '',
					deadline: '',
					priority: 'MEDIUM',
				};
				selectedFile = null;
				fileRemoved = false;
				if (fileInput) fileInput.value = '';
				dispatch('updated');
			} else {
				await TaskController.create(payload, selectedFile ?? undefined);
				notificationStore.show('Tarea creada exitosamente', 'success');
				// Limpiar el formulario
				formData = {
					description: '',
					deadline: '',
					priority: 'MEDIUM',
				};
				selectedFile = null;
				if (fileInput) fileInput.value = '';
			dispatch('created');
			}
		} catch (err: any) {
			console.error('[TaskForm] Error:', err);
			const errorMessage = err.message || 'Ocurrió un error al guardar la tarea';
			error = errorMessage;
			notificationStore.show(errorMessage, 'error');
		} finally {
			uploading = false;
		}
	}

	async function handleFileSelect(event: Event) {
		const target = event.target as HTMLInputElement;
		const file = target.files?.[0];

		if (!file) return;

		if (!isValidFileType(file)) {
			error = 'Tipo de archivo no permitido. Solo se permiten imágenes y documentos.';
			return;
		}

		if (file.size > getMaxFileSize()) {
			error = `El archivo es demasiado grande. Máximo ${Math.round(getMaxFileSize() / 1024 / 1024)}MB`;
			return;
		}

		// Comprimir imágenes automáticamente solo si son grandes (más rápido)
		if (file.type.startsWith('image/') && file.size > 1.5 * 1024 * 1024) {
			// Solo mostrar compresión si el archivo es mayor a 1.5MB
			compressing = true;
			error = '';
			try {
				// Comprimir a máximo 2MB (más rápido, menos agresivo)
				const compressedFile = await compressImageSmart(file, 2);
				selectedFile = compressedFile;
				fileRemoved = false;
				
				// Mostrar información solo si hubo reducción significativa
				if (compressedFile.size < file.size * 0.9) {
					const reduction = ((1 - compressedFile.size / file.size) * 100).toFixed(0);
					notificationStore.show(
						`Imagen optimizada: ${reduction}% más pequeña`,
						'success',
						2000
					);
				}
			} catch (err) {
				console.error('[TaskForm] Error al comprimir imagen:', err);
				// Si falla la compresión, usar el archivo original
				selectedFile = file;
				fileRemoved = false;
			} finally {
				compressing = false;
			}
		} else {
			// Para archivos pequeños o documentos, usar directamente sin comprimir
			selectedFile = file;
			fileRemoved = false;
			error = '';
		}
	}

	function removeFile() {
		selectedFile = null;
		fileRemoved = true; // Marcar que el usuario eliminó explícitamente el archivo
		if (fileInput) fileInput.value = '';
	}

	// Solo mostrar el archivo existente si no se ha eliminado explícitamente
	$: currentFileName = selectedFile?.name ?? (fileRemoved ? '' : (task?.attachment?.originalName ?? ''));
	$: currentFileSize = selectedFile
		? formatFileSize(selectedFile.size)
		: fileRemoved
			? ''
			: task?.attachment
				? formatFileSize(task.attachment.size)
				: '';
</script>

<div class="task-form">
	<!-- Header -->
	<div class="form-header">
		<div class="form-header-icon">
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
				{#if task}
					<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
					<path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
				{:else}
					<path d="M12 4v16m8-8H4" />
				{/if}
			</svg>
		</div>
		<h2 class="form-title">
			{task ? 'Editar Tarea' : 'Nueva Tarea'}
		</h2>
	</div>

	<!-- Error Message -->
	{#if error}
		<div class="form-error" role="alert">
			<svg
				xmlns="http://www.w3.org/2000/svg"
				width="20"
				height="20"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
			>
				<circle cx="12" cy="12" r="10" />
				<line x1="12" y1="8" x2="12" y2="12" />
				<line x1="12" y1="16" x2="12.01" y2="16" />
			</svg>
			<span>{error}</span>
		</div>
	{/if}

	<!-- Form -->
	<form on:submit|preventDefault={handleSubmit} class="form-content">
		<!-- Description -->
		<div class="form-group">
			<label for="description" class="form-label">
				<svg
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
					<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
					<polyline points="14 2 14 8 20 8" />
					<line x1="16" y1="13" x2="8" y2="13" />
					<line x1="16" y1="17" x2="8" y2="17" />
					<polyline points="10 9 9 9 8 9" />
				</svg>
				Descripción
			</label>
			<textarea
				id="description"
				bind:value={formData.description}
				required
				rows="4"
				class="form-textarea"
				placeholder="Describe tu tarea en detalle..."
			></textarea>
		</div>

		<!-- Date and Priority -->
		<div class="form-row">
			<div class="form-group">
				<label for="deadline" class="form-label">
					<svg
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
						<rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
						<line x1="16" y1="2" x2="16" y2="6" />
						<line x1="8" y1="2" x2="8" y2="6" />
						<line x1="3" y1="10" x2="21" y2="10" />
					</svg>
					Fecha Límite
				</label>
				<DatePicker bind:value={formData.deadline} required placeholder="dd/mm/aaaa" />
			</div>

			<div class="form-group">
				<label for="priority" class="form-label">
					<svg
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
						<path d="M3 3v18h18" />
						<path d="M18 17V9" />
						<path d="M13 17V5" />
						<path d="M8 17v-3" />
					</svg>
					Prioridad
				</label>
				<PrioritySelect bind:value={formData.priority} />
			</div>
		</div>

		<!-- File Upload -->
		<div class="form-group">
			<label for="file" class="form-label">
				<svg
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
					<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
					<polyline points="17 8 12 3 7 8" />
					<line x1="12" y1="3" x2="12" y2="15" />
				</svg>
				Archivo Adjunto <span class="optional">(Opcional)</span>
			</label>
			<div class="file-upload-area">
				<input
					bind:this={fileInput}
					id="file"
					type="file"
					accept="image/*,.pdf,.doc,.docx,.txt"
					on:change={handleFileSelect}
					class="file-input"
				/>
				<label for="file" class="file-label">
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
						<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
						<polyline points="17 8 12 3 7 8" />
						<line x1="12" y1="3" x2="12" y2="15" />
					</svg>
					<span class="file-label-text">
						{#if currentFileName}
							{currentFileName}
						{:else}
							Elegir archivo
						{/if}
					</span>
				</label>
				{#if currentFileName}
					<button
						type="button"
						on:click={removeFile}
						class="file-remove-btn"
						aria-label="Eliminar archivo"
					>
						<svg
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
							<line x1="18" y1="6" x2="6" y2="18" />
							<line x1="6" y1="6" x2="18" y2="18" />
						</svg>
					</button>
				{/if}
			</div>
			{#if compressing}
				<div class="file-compressing">
					<svg class="spinner" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none">
						<circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" opacity="0.25" />
						<path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" opacity="0.75" />
					</svg>
					<span>Optimizando imagen...</span>
				</div>
			{/if}
			{#if currentFileName && !compressing}
				<div class="file-info">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="14"
						height="14"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
						<polyline points="14 2 14 8 20 8" />
					</svg>
					<span class="file-name">{currentFileName}</span>
					{#if currentFileSize}
						<span class="file-size">
							({currentFileSize})
						</span>
					{/if}
				</div>
			{/if}
		</div>

		<!-- Actions -->
		<div class="form-actions">
			<button type="submit" class="form-submit-btn" disabled={uploading}>
				{#if uploading}
					<svg class="spinner" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none">
						<circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" opacity="0.25" />
						<path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" opacity="0.75" />
					</svg>
					<span>Guardando...</span>
				{:else}
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="20"
						height="20"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
						<polyline points="17 21 17 13 7 13 7 21" />
						<polyline points="7 3 7 8 15 8" />
					</svg>
					<span>{task ? 'Actualizar' : 'Crear'}</span>
				{/if}
			</button>
			<button type="button" on:click={() => dispatch('cancel')} class="form-cancel-btn">
				<svg
					xmlns="http://www.w3.org/2000/svg"
					width="20"
					height="20"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
				>
					<line x1="18" y1="6" x2="6" y2="18" />
					<line x1="6" y1="6" x2="18" y2="18" />
				</svg>
				<span>Cancelar</span>
			</button>
		</div>
	</form>
</div>

<style>
	:root {
		--color-primary: #a240ff;
		--color-primary-hover: #8b2eff;
		--color-muted: #a392b3;
	}

	.task-form {
		padding: 28px 32px;
		min-height: 70vh;
		max-height: calc(96vh - 100px);
		overflow-y: auto;
		scrollbar-width: thin;
		scrollbar-color: rgba(162, 64, 255, 0.4) rgba(163, 146, 179, 0.15);
	}

	.task-form::-webkit-scrollbar {
		width: 8px;
	}

	.task-form::-webkit-scrollbar-track {
		background: rgba(163, 146, 179, 0.15);
		border-radius: 999px;
	}

	.task-form::-webkit-scrollbar-thumb {
		background: linear-gradient(180deg, rgba(162, 64, 255, 0.8), rgba(139, 92, 246, 0.9));
		border-radius: 999px;
	}

	.task-form::-webkit-scrollbar-thumb:hover {
		background: linear-gradient(180deg, rgba(162, 64, 255, 1), rgba(139, 92, 246, 1));
	}

	.form-header {
		display: flex;
		align-items: center;
		gap: 12px;
		margin-bottom: 24px;
		padding-bottom: 20px;
		border-bottom: 2px solid rgba(163, 146, 179, 0.1);
	}

	.form-header-icon {
		width: 44px;
		height: 44px;
		border-radius: 12px;
		background: linear-gradient(135deg, var(--color-primary), var(--color-primary-hover));
		display: flex;
		align-items: center;
		justify-content: center;
		color: white;
		box-shadow: 0 4px 16px rgba(162, 64, 255, 0.3);
	}

	.form-title {
		font-size: 24px;
		font-weight: 700;
		margin: 0;
		background: linear-gradient(135deg, var(--color-primary), var(--color-primary-hover));
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
		background-clip: text;
	}

	:global(.dark) .form-title {
		background: linear-gradient(135deg, #c084fc, var(--color-primary));
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
		background-clip: text;
	}

	.form-error {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 14px 18px;
		background: rgba(239, 68, 68, 0.1);
		border: 1px solid rgba(239, 68, 68, 0.3);
		border-radius: 12px;
		color: #dc2626;
		font-size: 14px;
		font-weight: 500;
		margin-bottom: 24px;
		animation: shake 0.5s ease;
	}

	:global(.dark) .form-error {
		background: rgba(239, 68, 68, 0.2);
		border-color: rgba(239, 68, 68, 0.4);
		color: #fca5a5;
	}

	.form-content {
		display: flex;
		flex-direction: column;
		gap: 18px;
	}

	.form-group {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.form-row {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 20px;
	}

	.form-label {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 14px;
		font-weight: 600;
		color: #1f2937;
		margin-bottom: 4px;
	}

	:global(.dark) .form-label {
		color: #f9fafb;
	}

	.form-label svg {
		color: var(--color-primary);
		flex-shrink: 0;
	}

	.optional {
		font-weight: 400;
		color: var(--color-muted);
		font-size: 13px;
	}


	.form-textarea {
		width: 100%;
		padding: 12px 16px;
		border: 2px solid transparent;
		border-radius: 12px;
		background: #f3f4f6;
		font-size: 15px;
		font-family: inherit;
		color: #1f2937;
		transition: all 0.3s ease;
		outline: none;
		resize: vertical;
		min-height: 80px;
		max-height: 150px;
		line-height: 1.6;
	}

	:global(.dark) .form-textarea {
		background: #1f2937;
		color: #f9fafb;
	}

	.form-textarea:focus {
		border-color: var(--color-primary);
		background: white;
		box-shadow: 0 0 0 4px rgba(162, 64, 255, 0.1);
	}

	:global(.dark) .form-textarea:focus {
		background: #111827;
	}

	/* File Upload */
	.file-upload-area {
		position: relative;
		display: flex;
		align-items: stretch;
		gap: 8px;
		min-width: 0;
		flex-wrap: wrap;
	}

	.file-input {
		position: absolute;
		opacity: 0;
		width: 0;
		height: 0;
		pointer-events: none;
	}

	.file-label {
		flex: 1;
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 12px 16px;
		border: 2px dashed rgba(163, 146, 179, 0.3);
		border-radius: 16px;
		background: rgba(163, 146, 179, 0.05);
		cursor: pointer;
		transition: all 0.3s ease;
		min-width: 0;
		min-height: 64px;
	}

	:global(.dark) .file-label {
		background: rgba(163, 146, 179, 0.1);
		border-color: rgba(163, 146, 179, 0.2);
	}

	.file-label:hover {
		border-color: var(--color-primary);
		background: rgba(162, 64, 255, 0.1);
	}

	.file-label svg {
		color: var(--color-primary);
		flex-shrink: 0;
		width: 20px;
		height: 20px;
	}

	.file-label-text {
		flex: 1;
		font-size: 14px;
		color: #1f2937;
		font-weight: 500;
		line-height: 1.4;
		min-width: 0;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	:global(.dark) .file-label-text {
		color: #f9fafb;
	}

	.file-remove-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 40px;
		height: 40px;
		border: none;
		border-radius: 12px;
		background: rgba(239, 68, 68, 0.15);
		color: #ef4444;
		cursor: pointer;
		transition: all 0.3s ease;
		flex-shrink: 0;
	}

	.file-remove-btn:hover {
		background: rgba(239, 68, 68, 0.2);
		transform: scale(1.05);
	}

	.file-info {
		display: flex;
		align-items: flex-start;
		gap: 8px;
		padding: 10px 14px;
		background: rgba(162, 64, 255, 0.1);
		border-radius: 12px;
		font-size: 12px;
		color: var(--color-primary);
		font-weight: 500;
		margin-top: 6px;
		min-width: 0;
		max-width: 100%;
	}

	:global(.dark) .file-info {
		background: rgba(162, 64, 255, 0.15);
	}

	.file-info svg {
		flex-shrink: 0;
		width: 14px;
		height: 14px;
	}

	.file-info .file-name {
		overflow: hidden;
		min-width: 0;
		flex: 1;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
	}

	.file-size {
		color: var(--color-muted);
		font-weight: 400;
		flex-shrink: 0;
		font-size: 11px;
		margin-left: 4px;
	}

	.file-compressing {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 10px 14px;
		background: rgba(59, 130, 246, 0.1);
		border-radius: 12px;
		font-size: 13px;
		color: #3b82f6;
		font-weight: 500;
		margin-top: 6px;
	}

	:global(.dark) .file-compressing {
		background: rgba(59, 130, 246, 0.15);
		color: #60a5fa;
	}

	.file-compressing .spinner {
		animation: spin 1s linear infinite;
	}

	@keyframes spin {
		from {
			transform: rotate(0deg);
		}
		to {
			transform: rotate(360deg);
		}
	}

	/* Form Actions */
	.form-actions {
		display: flex;
		gap: 12px;
		padding-top: 8px;
		margin-top: 8px;
		border-top: 2px solid rgba(163, 146, 179, 0.1);
	}

	.form-submit-btn {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 10px;
		padding: 12px 20px;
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

	.form-submit-btn:hover:not(:disabled) {
		background: var(--color-primary-hover);
		transform: translateY(-2px);
		box-shadow: 0 8px 24px rgba(162, 64, 255, 0.4);
	}

	.form-submit-btn:active:not(:disabled) {
		transform: translateY(0);
	}

	.form-submit-btn:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}

	.form-cancel-btn {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 10px;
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

	:global(.dark) .form-cancel-btn {
		background: rgba(163, 146, 179, 0.15);
		border-color: rgba(163, 146, 179, 0.3);
		color: #f9fafb;
	}

	.form-cancel-btn:hover {
		background: rgba(163, 146, 179, 0.2);
		border-color: rgba(163, 146, 179, 0.4);
		transform: translateY(-2px);
	}

	.spinner {
		animation: spin 1s linear infinite;
	}

	@keyframes spin {
		from {
			transform: rotate(0deg);
		}
		to {
			transform: rotate(360deg);
		}
	}

	@keyframes shake {
		0%, 100% {
			transform: translateX(0);
		}
		10%, 30%, 50%, 70%, 90% {
			transform: translateX(-5px);
		}
		20%, 40%, 60%, 80% {
			transform: translateX(5px);
		}
	}

	/* Responsive */
	@media (max-width: 640px) {
		.form-row {
			grid-template-columns: 1fr;
		}

		.form-actions {
			flex-direction: column;
		}

		.form-title {
			font-size: 24px;
		}

		.file-label {
			padding: 8px 12px;
			gap: 8px;
		}

		.file-label-text {
			font-size: 12px;
		}

		.file-remove-btn {
			width: 32px;
			height: 32px;
		}

		.file-info {
			padding: 6px 10px;
			font-size: 11px;
		}

		.file-info .file-name {
			max-width: calc(100% - 70px);
		}

		.file-size {
			font-size: 10px;
		}
	}
</style>

