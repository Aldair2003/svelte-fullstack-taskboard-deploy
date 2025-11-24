export function getFileType(fileName: string): 'image' | 'document' | 'other' {
	const extension = fileName.split('.').pop()?.toLowerCase();
	
	const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp'];
	const documentExtensions = ['pdf', 'doc', 'docx', 'txt', 'rtf'];
	
	if (extension && imageExtensions.includes(extension)) {
		return 'image';
	}
	if (extension && documentExtensions.includes(extension)) {
		return 'document';
	}
	return 'other';
}

export function formatFileSize(bytes: number): string {
	if (bytes === 0) return '0 Bytes';
	
	const k = 1024;
	const sizes = ['Bytes', 'KB', 'MB', 'GB'];
	const i = Math.floor(Math.log(bytes) / Math.log(k));
	
	return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

export function isValidFileType(file: File): boolean {
	const validTypes = [
		'image/jpeg',
		'image/jpg',
		'image/png',
		'image/gif',
		'image/webp',
		'application/pdf',
		'application/msword',
		'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
		'text/plain'
	];
	return validTypes.includes(file.type);
}

export function getMaxFileSize(): number {
	return 10 * 1024 * 1024; // 10MB
}

export function getFileTypeIcon(fileName: string): 'pdf' | 'word' | 'excel' | 'powerpoint' | 'text' | 'document' {
	const ext = fileName.split('.').pop()?.toLowerCase() || '';
	switch (ext) {
		case 'pdf':
			return 'pdf';
		case 'doc':
		case 'docx':
			return 'word';
		case 'xls':
		case 'xlsx':
			return 'excel';
		case 'ppt':
		case 'pptx':
			return 'powerpoint';
		case 'txt':
		case 'rtf':
			return 'text';
		default:
			return 'document';
	}
}

export function getFileExtension(fileName: string): string {
	return fileName.split('.').pop()?.toLowerCase() || '';
}

