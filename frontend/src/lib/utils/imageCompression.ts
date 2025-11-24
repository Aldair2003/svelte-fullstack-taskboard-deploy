/**
 * Utilidad para comprimir imágenes antes de subirlas
 * Reduce el tamaño del archivo sin perder calidad visual significativa
 */

export interface CompressionOptions {
	maxWidth?: number;
	maxHeight?: number;
	quality?: number; // 0.1 a 1.0
	maxSizeMB?: number; // Tamaño máximo objetivo en MB
}

const DEFAULT_OPTIONS: Required<CompressionOptions> = {
	maxWidth: 1920,
	maxHeight: 1920,
	quality: 0.8, // Calidad ligeramente más baja para compresión más rápida
	maxSizeMB: 2,
};

/**
 * Comprime una imagen reduciendo su tamaño y calidad si es necesario
 */
export async function compressImage(
	file: File,
	options: CompressionOptions = {}
): Promise<File> {
	const opts = { ...DEFAULT_OPTIONS, ...options };

	// Si no es una imagen, devolver el archivo original
	if (!file.type.startsWith('image/')) {
		return file;
	}

	// Si el archivo ya es pequeño (menos de 500KB), no comprimir para ahorrar tiempo
	const smallFileThreshold = 500 * 1024; // 500KB
	if (file.size <= smallFileThreshold) {
		return file;
	}

	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		
		reader.onload = (e) => {
			const img = new Image();
			
			img.onload = () => {
				const canvas = document.createElement('canvas');
				let width = img.width;
				let height = img.height;

				// Redimensionar si es necesario
				if (width > opts.maxWidth || height > opts.maxHeight) {
					const ratio = Math.min(
						opts.maxWidth / width,
						opts.maxHeight / height
					);
					width = width * ratio;
					height = height * ratio;
				}

				canvas.width = width;
				canvas.height = height;

				const ctx = canvas.getContext('2d');
				if (!ctx) {
					reject(new Error('No se pudo obtener el contexto del canvas'));
					return;
				}

				// Dibujar la imagen redimensionada
				ctx.drawImage(img, 0, 0, width, height);

				// Convertir a blob con compresión
				canvas.toBlob(
					(blob) => {
						if (!blob) {
							reject(new Error('Error al comprimir la imagen'));
							return;
						}

						// Crear un nuevo File con el mismo nombre y tipo
						const compressedFile = new File(
							[blob],
							file.name,
							{
								type: file.type,
								lastModified: Date.now(),
							}
						);

						resolve(compressedFile);
					},
					file.type,
					opts.quality
				);
			};

			img.onerror = () => {
				reject(new Error('Error al cargar la imagen'));
			};

			img.src = e.target?.result as string;
		};

		reader.onerror = () => {
			reject(new Error('Error al leer el archivo'));
		};

		reader.readAsDataURL(file);
	});
}

/**
 * Comprime una imagen de forma rápida y eficiente
 * Solo comprime si el archivo es grande, usando una sola pasada para velocidad
 */
export async function compressImageSmart(
	file: File,
	targetSizeMB: number = 2
): Promise<File> {
	const targetSizeBytes = targetSizeMB * 1024 * 1024;
	const compressionThreshold = 1.5 * 1024 * 1024; // Solo comprimir si es mayor a 1.5MB

	// Si ya es pequeño, devolver original (no perder tiempo comprimiendo)
	if (file.size <= compressionThreshold) {
		return file;
	}

	// Calcular calidad basada en el tamaño del archivo (más rápido que múltiples iteraciones)
	let quality = 0.85;
	if (file.size > 5 * 1024 * 1024) {
		quality = 0.7; // Archivos muy grandes: más compresión
	} else if (file.size > 3 * 1024 * 1024) {
		quality = 0.75; // Archivos grandes: compresión media
	} else {
		quality = 0.8; // Archivos medianos: compresión ligera
	}

	// Una sola pasada de compresión (mucho más rápido)
	const compressed = await compressImage(file, {
		quality,
		maxSizeMB: targetSizeMB * 1.5, // Permitir un poco más de margen
	});

	// Si la compresión no ayudó mucho o el archivo ya es aceptable, devolver original
	if (compressed.size >= file.size * 0.9 || compressed.size <= targetSizeBytes) {
		return compressed;
	}

	// Si aún es grande, intentar una compresión más agresiva (solo una vez más)
	if (compressed.size > targetSizeBytes) {
		return compressImage(file, { quality: 0.65, maxSizeMB: targetSizeMB });
	}

	return compressed;
}

