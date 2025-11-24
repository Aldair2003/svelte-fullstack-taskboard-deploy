import { writable } from 'svelte/store';

export interface FilePreviewData {
	fileUrl: string;
	fileName: string;
	fileType: 'image' | 'document' | 'other' | null;
}

function createFilePreviewStore() {
	const { subscribe, set, update } = writable<FilePreviewData | null>(null);

	return {
		subscribe,
		open: (data: FilePreviewData) => {
			set(data);
		},
		close: () => {
			set(null);
		}
	};
}

export const filePreviewStore = createFilePreviewStore();

