<script lang="ts">
	import { notificationStore } from '../../stores/notificationStore';
	import Notification from './Notification.svelte';
	import type { Notification as NotificationType } from '../../stores/notificationStore';
	import { fly, scale } from 'svelte/transition';
	import { quintOut, quintIn } from 'svelte/easing';

	let notifications: NotificationType[] = [];
	let visibleNotifications: Set<string> = new Set();

	notificationStore.subscribe((ns) => {
		// Agregar nuevas notificaciones al conjunto de visibles
		ns.forEach((n) => {
			if (!visibleNotifications.has(n.id)) {
				visibleNotifications.add(n.id);
			}
		});
		
		// Remover notificaciones que ya no están en el store
		visibleNotifications.forEach((id) => {
			if (!ns.find((n) => n.id === id)) {
				visibleNotifications.delete(id);
			}
		});
		
		notifications = ns;
	});

	function handleClose(id: string) {
		visibleNotifications.delete(id);
		notificationStore.remove(id);
	}
</script>

<div class="notification-container">
	{#each notifications as notification, index (notification.id)}
		{#if visibleNotifications.has(notification.id)}
			<div
				class="notification-wrapper"
				style="--index: {index}"
				in:fly={{ 
					x: 400, 
					duration: 400, 
					easing: quintOut,
					opacity: 0
				}}
				out:fly={{ 
					x: 400, 
					duration: 300, 
					easing: quintIn,
					opacity: 0
				}}
			>
				<Notification
					message={notification.message}
					type={notification.type}
					duration={notification.duration ?? 4000}
					show={true}
					on:close={() => handleClose(notification.id)}
				/>
			</div>
		{/if}
	{/each}
</div>

<style>
	.notification-container {
		position: fixed;
		top: 20px;
		right: 20px;
		z-index: 9999;
		display: flex;
		flex-direction: column;
		gap: 12px;
		pointer-events: none;
		max-width: calc(100vw - 40px);
	}

	.notification-wrapper {
		pointer-events: auto;
		transform-origin: top right;
	}

	/* Responsive */
	@media (max-width: 480px) {
		.notification-container {
			right: 10px;
			left: 10px;
			max-width: calc(100vw - 20px);
		}
	}
</style>

