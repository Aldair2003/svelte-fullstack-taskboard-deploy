<script lang="ts">
	import { onMount, createEventDispatcher } from 'svelte';

	export let message: string;
	export let type: 'success' | 'error' | 'info' = 'info';
	export let duration: number = 4000;
	export let show: boolean = true;

	const dispatch = createEventDispatcher();

	let timeoutId: ReturnType<typeof setTimeout> | null = null;

	onMount(() => {
		if (duration > 0) {
			timeoutId = setTimeout(() => {
				handleClose();
			}, duration);
		}
	});

	function handleClose() {
		if (timeoutId) {
			clearTimeout(timeoutId);
			timeoutId = null;
		}
		show = false;
		// Emitir el evento después de un delay para permitir la animación de salida
		setTimeout(() => {
			dispatch('close');
		}, 300); // Tiempo suficiente para la animación de salida
	}
</script>

{#if show}
	<div
		class="notification notification-{type}"
		role="alert"
	>
		<div class="notification-content">
			<div class="notification-icon">
				{#if type === 'success'}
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
						<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
						<polyline points="22 4 12 14.01 9 11.01" />
					</svg>
				{:else if type === 'error'}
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
						<circle cx="12" cy="12" r="10" />
						<line x1="12" y1="16" x2="12" y2="12" />
						<line x1="12" y1="8" x2="12.01" y2="8" />
					</svg>
				{/if}
			</div>
			<p class="notification-message">{message}</p>
			<button
				class="notification-close"
				on:click={handleClose}
				aria-label="Cerrar notificación"
			>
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
					<line x1="18" y1="6" x2="6" y2="18" />
					<line x1="6" y1="6" x2="18" y2="18" />
				</svg>
			</button>
		</div>
	</div>
{/if}

<style>
	:root {
		--color-primary: #a240ff;
		--color-primary-hover: #8b2eff;
		--color-muted: #a392b3;
	}

	.notification {
		position: relative;
		z-index: 9999;
		min-width: 320px;
		max-width: 420px;
		background: rgb(255 255 255 / 95%);
		backdrop-filter: blur(20px);
		border-radius: 16px;
		box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(255, 255, 255, 0.1);
		padding: 16px 20px;
		transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
		animation: slideInScale 0.4s cubic-bezier(0.4, 0, 0.2, 1);
		transform-origin: top right;
	}

	:global(.dark) .notification {
		background: rgb(17 24 39 / 95%);
		box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.05);
	}

	.notification-success {
		border-left: 4px solid var(--color-primary);
	}

	.notification-error {
		border-left: 4px solid #ef4444;
	}

	.notification-info {
		border-left: 4px solid #3b82f6;
	}

	.notification-content {
		display: flex;
		align-items: center;
		gap: 12px;
	}

	.notification-icon {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 24px;
		height: 24px;
		border-radius: 50%;
	}

	.notification-success .notification-icon {
		color: var(--color-primary);
		background: rgba(162, 64, 255, 0.1);
	}

	.notification-error .notification-icon {
		color: #ef4444;
		background: rgba(239, 68, 68, 0.1);
	}

	.notification-info .notification-icon {
		color: #3b82f6;
		background: rgba(59, 130, 246, 0.1);
	}

	.notification-message {
		flex: 1;
		margin: 0;
		font-size: 14px;
		font-weight: 500;
		color: #1f2937;
		line-height: 1.5;
	}

	:global(.dark) .notification-message {
		color: #f9fafb;
	}

	.notification-close {
		flex-shrink: 0;
		background: none;
		border: none;
		padding: 4px;
		cursor: pointer;
		color: var(--color-muted);
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 6px;
		transition: all 0.2s;
	}

	.notification-close:hover {
		background: rgba(163, 146, 179, 0.1);
		color: var(--color-primary);
	}

	:global(.dark) .notification-close:hover {
		background: rgba(163, 146, 179, 0.2);
	}


	/* Animaciones */
	@keyframes slideInScale {
		from {
			opacity: 0;
			transform: translateX(100px) scale(0.9);
		}
		to {
			opacity: 1;
			transform: translateX(0) scale(1);
		}
	}

	@keyframes slideOutScale {
		from {
			opacity: 1;
			transform: translateX(0) scale(1);
		}
		to {
			opacity: 0;
			transform: translateX(100px) scale(0.9);
		}
	}

	.notification.notification-exiting {
		animation: slideOutScale 0.3s cubic-bezier(0.4, 0, 1, 1) forwards;
	}

	/* Efecto de hover suave */
	.notification:hover {
		transform: translateY(-2px);
		box-shadow: 0 24px 72px rgba(0, 0, 0, 0.2), 0 0 0 1px rgba(255, 255, 255, 0.15);
	}

	:global(.dark) .notification:hover {
		box-shadow: 0 24px 72px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.08);
	}

	/* Responsive */
	@media (max-width: 480px) {
		.notification {
			right: 10px;
			left: 10px;
			min-width: auto;
			max-width: none;
		}
	}
</style>

