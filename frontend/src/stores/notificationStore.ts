import { writable } from 'svelte/store';

export type NotificationType = 'success' | 'error' | 'info';

export interface Notification {
	id: string;
	message: string;
	type: NotificationType;
	duration?: number;
}

function createNotificationStore() {
	const { subscribe, update } = writable<Notification[]>([]);
	const timeouts = new Map<string, ReturnType<typeof setTimeout>>();

	return {
		subscribe,
		show: (message: string, type: NotificationType = 'info', duration: number = 4000) => {
			const id = Math.random().toString(36).substring(2, 9);
			const notification: Notification = { id, message, type, duration };
			
			// Limpiar todas las notificaciones anteriores para evitar acumulación
			update(() => [notification]);

			// Limpiar todos los timeouts anteriores
			timeouts.forEach((timeout) => clearTimeout(timeout));
			timeouts.clear();

			// Auto remove after duration
			if (duration > 0) {
				const timeoutId = setTimeout(() => {
					update((notifications) => notifications.filter((n) => n.id !== id));
					timeouts.delete(id);
				}, duration);
				timeouts.set(id, timeoutId);
			}

			return id;
		},
		remove: (id: string) => {
			// Limpiar el timeout si existe
			const timeout = timeouts.get(id);
			if (timeout) {
				clearTimeout(timeout);
				timeouts.delete(id);
			}
			update((notifications) => notifications.filter((n) => n.id !== id));
		},
		clear: () => {
			// Limpiar todos los timeouts
			timeouts.forEach((timeout) => clearTimeout(timeout));
			timeouts.clear();
			update(() => []);
		}
	};
}

export const notificationStore = createNotificationStore();

