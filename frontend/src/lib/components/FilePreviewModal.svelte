<script lang="ts">
	import { onMount } from 'svelte';
	import { filePreviewStore } from '../../stores/filePreviewStore';
	import { stopPropagation } from '../utils/actions';
	import type { FilePreviewData } from '../../stores/filePreviewStore';
	import { getFileTypeIcon, getFileExtension } from '../utils/fileUtils';
	import { getPdfIcon, getWordIcon, getExcelIcon, getPowerPointIcon, getTextIcon, getDocumentIcon } from '../utils/documentIcons';

	let showPreview = false;
	let pdfPage: string | null = null;
	let wordContent: string | null = null;
	let excelContent: string | null = null;
	let loadingPdf = false;
	let loadingWord = false;
	let loadingExcel = false;
	let previewData: FilePreviewData | null = null;
	let pdfContainer: HTMLElement | null = null;

	filePreviewStore.subscribe((data) => {
		previewData = data;
		showPreview = !!data;
		if (showPreview && data) {
			if (isPdf(data.fileType)) {
				loadPdfFull(data.fileUrl);
				setTimeout(() => {
					if (pdfContainer) {
						pdfContainer.scrollTop = 0;
					}
				}, 100);
			} else if (isWord(data.fileType)) {
				loadWordContent(data.fileUrl);
			} else if (isExcel(data.fileType)) {
				loadExcelContent(data.fileUrl);
			}
		} else {
			pdfPage = null;
			wordContent = null;
			excelContent = null;
			loadingPdf = false;
			loadingWord = false;
			loadingExcel = false;
		}
	});

	function isImage(fileType: string | null) {
		if (fileType === 'image') return true;
		if (!previewData) return false;
		const ext = getFileExtension(previewData.fileName);
		return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext);
	}

	function isPdf(fileType: string | null) {
		if (fileType === 'document') {
			if (!previewData) return false;
			const ext = getFileExtension(previewData.fileName);
			return ext === 'pdf';
		}
		if (!previewData) return false;
		return getFileExtension(previewData.fileName) === 'pdf';
	}

	function isWord(fileType: string | null) {
		if (!previewData) return false;
		const ext = getFileExtension(previewData.fileName);
		return ['doc', 'docx'].includes(ext);
	}

	function isExcel(fileType: string | null) {
		if (!previewData) return false;
		const ext = getFileExtension(previewData.fileName);
		return ['xls', 'xlsx'].includes(ext);
	}

	function getDocumentIconSvg() {
		if (!previewData) return getDocumentIcon();
		const iconType = getFileTypeIcon(previewData.fileName);
		switch (iconType) {
			case 'pdf':
				return getPdfIcon();
			case 'word':
				return getWordIcon();
			case 'excel':
				return getExcelIcon();
			case 'powerpoint':
				return getPowerPointIcon();
			case 'text':
				return getTextIcon();
			default:
				return getDocumentIcon();
		}
	}

	async function loadPdfFull(fileUrl: string) {
		loadingPdf = true;
		pdfPage = null;
		
		try {
			const pdfjsLib = await import('pdfjs-dist');
			pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

			const loadingTask = pdfjsLib.getDocument({
				url: fileUrl,
				useSystemFonts: true,
				verbosity: 0,
				httpHeaders: {}
			});
			
			const pdf = await loadingTask.promise;
			const page = await pdf.getPage(1);

			const viewport = page.getViewport({ scale: 2.5, rotation: 0 });
			const canvas = document.createElement('canvas');
			const context = canvas.getContext('2d');
			if (!context) {
				throw new Error('No se pudo obtener el contexto del canvas');
			}
			
			canvas.height = Math.floor(viewport.height);
			canvas.width = Math.floor(viewport.width);

			context.clearRect(0, 0, canvas.width, canvas.height);

			await page.render({
				canvasContext: context,
				viewport: viewport,
				canvas: canvas
			}).promise;

			pdfPage = canvas.toDataURL('image/jpeg', 0.9);
		} catch (error: any) {
			console.error('Error loading PDF:', error);
			
			try {
				const pdfjsLib = await import('pdfjs-dist');
				pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
				
				const loadingTask = pdfjsLib.getDocument({
					url: fileUrl,
					useSystemFonts: true,
					verbosity: 0,
					httpHeaders: {}
				});
				
				const pdf = await loadingTask.promise;
				const page = await pdf.getPage(1);

				const viewport = page.getViewport({ scale: 2.5, rotation: 0 });
				const canvas = document.createElement('canvas');
				const context = canvas.getContext('2d');
				if (!context) {
					throw new Error('No se pudo obtener el contexto del canvas');
				}
				
				canvas.height = Math.floor(viewport.height);
				canvas.width = Math.floor(viewport.width);

				context.clearRect(0, 0, canvas.width, canvas.height);

				await page.render({
					canvasContext: context,
					viewport: viewport,
					canvas: canvas
				}).promise;

				pdfPage = canvas.toDataURL('image/jpeg', 0.9);
			} catch (fallbackError) {
				console.error('Error loading PDF con fallback:', fallbackError);
			}
		} finally {
			loadingPdf = false;
		}
	}

	async function loadWordContent(fileUrl: string) {
		loadingWord = true;
		wordContent = null;

		try {
			const mammoth = await import('mammoth');
			const response = await fetch(fileUrl);
			if (!response.ok) {
				throw new Error(`HTTP error! status: ${response.status}`);
			}
			
			const arrayBuffer = await response.arrayBuffer();
			const result = await mammoth.convertToHtml({ arrayBuffer });
			
			wordContent = result.value;
			
			// Scroll al inicio cuando se carga el contenido
			setTimeout(() => {
				if (pdfContainer) {
					pdfContainer.scrollTop = 0;
				}
			}, 100);
		} catch (error: any) {
			console.error('Error loading Word document:', error);
		} finally {
			loadingWord = false;
		}
	}

	async function loadExcelContent(fileUrl: string) {
		loadingExcel = true;
		excelContent = null;

		try {
			const XLSX = await import('xlsx');
			const response = await fetch(fileUrl);
			if (!response.ok) {
				throw new Error(`HTTP error! status: ${response.status}`);
			}
			
			const arrayBuffer = await response.arrayBuffer();
			const workbook = XLSX.read(arrayBuffer, { type: 'array' });
			
			// Obtener la primera hoja
			const firstSheetName = workbook.SheetNames[0];
			const worksheet = workbook.Sheets[firstSheetName];
			
			// Convertir a HTML
			const html = XLSX.utils.sheet_to_html(worksheet);
			
			excelContent = html;
			
			// Scroll al inicio cuando se carga el contenido
			setTimeout(() => {
				if (pdfContainer) {
					pdfContainer.scrollTop = 0;
				}
			}, 100);
		} catch (error: any) {
			console.error('Error loading Excel document:', error);
		} finally {
			loadingExcel = false;
		}
	}

	async function downloadFile() {
		if (!previewData) return;
		
		try {
			const response = await fetch(previewData.fileUrl);
			if (!response.ok) {
				throw new Error(`HTTP error! status: ${response.status}`);
			}
			const blob = await response.blob();
			const url = window.URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = previewData.fileName;
			document.body.appendChild(a);
			a.click();
			document.body.removeChild(a);
			window.URL.revokeObjectURL(url);
		} catch (error) {
			console.error('Error downloading file:', error);
		}
	}

	function closePreview() {
		filePreviewStore.close();
	}

	$: if (typeof document !== 'undefined') {
		document.body.classList.toggle('modal-locked', showPreview);
	}
</script>

{#if showPreview && previewData}
	<div
		class="file-preview-modal-overlay"
		on:click={closePreview}
		on:keydown={(e) => e.key === 'Escape' && closePreview()}
		role="button"
		tabindex="0"
		aria-label="Cerrar previsualización"
	>
		<div
			class="file-preview-modal-content"
			role="dialog"
			aria-modal="true"
			aria-label="Previsualización de archivo"
			use:stopPropagation
		>
			<div class="file-preview-modal-header">
				<div class="file-preview-modal-header-info">
					<div class="file-preview-modal-icon-wrapper file-icon-{getFileTypeIcon(previewData.fileName)}">
						{#if isImage(previewData.fileType)}
							<svg xmlns="http://www.w3.org/2000/svg" class="file-preview-modal-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
							</svg>
						{:else}
							<div class="file-preview-modal-document-icon">{@html getDocumentIconSvg()}</div>
						{/if}
					</div>
					<h3 class="file-preview-modal-title">{previewData.fileName}</h3>
				</div>
				<div class="file-preview-modal-header-actions">
					<button
						on:click={downloadFile}
						class="file-preview-modal-action-btn"
						aria-label="Descargar archivo"
					>
						<svg xmlns="http://www.w3.org/2000/svg" class="file-preview-modal-action-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
						</svg>
					</button>
					<button
						on:click={closePreview}
						class="file-preview-modal-close-btn"
						aria-label="Cerrar previsualización"
					>
						<svg xmlns="http://www.w3.org/2000/svg" class="file-preview-modal-close-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
						</svg>
					</button>
				</div>
			</div>
			<div class="file-preview-modal-body" bind:this={pdfContainer}>
				{#if isImage(previewData.fileType)}
					<img 
						src={previewData.fileUrl} 
						alt={previewData.fileName} 
						class="file-preview-modal-image"
						crossorigin="anonymous"
						referrerpolicy="no-referrer-when-downgrade"
						loading="eager"
					/>
				{:else if isPdf(previewData.fileType)}
					{#if loadingPdf}
						<div class="file-preview-modal-loading">
							<div class="file-preview-modal-spinner"></div>
							<p class="file-preview-modal-loading-text">Cargando documento...</p>
						</div>
					{:else if pdfPage}
						<div class="file-preview-modal-pdf-container">
							<img 
								src={pdfPage} 
								alt="Primera página del PDF" 
								class="file-preview-modal-pdf-image"
								on:load={() => {
									if (pdfContainer) {
										pdfContainer.scrollTop = 0;
									}
								}}
							/>
							<div class="file-preview-modal-pdf-footer">
								<p class="file-preview-modal-pdf-note">Primera página del documento</p>
								<a
									href={previewData.fileUrl}
									target="_blank"
									rel="noopener noreferrer"
									class="file-preview-modal-pdf-link"
								>
									<svg xmlns="http://www.w3.org/2000/svg" class="file-preview-modal-pdf-link-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
										<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
									</svg>
									<span>Abrir documento completo</span>
								</a>
							</div>
						</div>
					{:else}
						<div class="file-preview-modal-error">
							<svg xmlns="http://www.w3.org/2000/svg" class="file-preview-modal-error-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
							</svg>
							<p class="file-preview-modal-error-text">No se pudo cargar la previsualización</p>
							<button
								on:click={downloadFile}
								class="file-preview-modal-error-btn"
							>
								<svg xmlns="http://www.w3.org/2000/svg" class="file-preview-modal-error-btn-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
									<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
								</svg>
								<span>Descargar documento</span>
							</button>
						</div>
					{/if}
				{:else if isWord(previewData.fileType)}
					{#if loadingWord}
						<div class="file-preview-modal-loading">
							<div class="file-preview-modal-spinner"></div>
							<p class="file-preview-modal-loading-text">Cargando documento...</p>
						</div>
					{:else if wordContent}
						<div class="file-preview-modal-document-container">
							<div class="file-preview-modal-document-content" bind:this={pdfContainer}>
								{@html wordContent}
							</div>
							<div class="file-preview-modal-document-footer">
								<p class="file-preview-modal-document-note">Previsualización del documento</p>
								<div class="file-preview-modal-document-actions">
									<a
										href={previewData.fileUrl}
										target="_blank"
										rel="noopener noreferrer"
										class="file-preview-modal-document-link"
									>
										<svg xmlns="http://www.w3.org/2000/svg" class="file-preview-modal-document-link-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
											<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
										</svg>
										<span>Abrir documento completo</span>
									</a>
									<button
										on:click={downloadFile}
										class="file-preview-modal-document-download-btn"
									>
										<svg xmlns="http://www.w3.org/2000/svg" class="file-preview-modal-document-download-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
											<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
										</svg>
										<span>Descargar</span>
									</button>
								</div>
							</div>
						</div>
					{:else}
						<div class="file-preview-modal-error">
							<svg xmlns="http://www.w3.org/2000/svg" class="file-preview-modal-error-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
							</svg>
							<p class="file-preview-modal-error-text">No se pudo cargar la previsualización</p>
							<button
								on:click={downloadFile}
								class="file-preview-modal-error-btn"
							>
								<svg xmlns="http://www.w3.org/2000/svg" class="file-preview-modal-error-btn-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
									<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
								</svg>
								<span>Descargar documento</span>
							</button>
						</div>
					{/if}
				{:else if isExcel(previewData.fileType)}
					{#if loadingExcel}
						<div class="file-preview-modal-loading">
							<div class="file-preview-modal-spinner"></div>
							<p class="file-preview-modal-loading-text">Cargando documento...</p>
						</div>
					{:else if excelContent}
						<div class="file-preview-modal-document-container">
							<div class="file-preview-modal-excel-content" bind:this={pdfContainer}>
								{@html excelContent}
							</div>
							<div class="file-preview-modal-document-footer">
								<p class="file-preview-modal-document-note">Previsualización del documento</p>
								<div class="file-preview-modal-document-actions">
									<a
										href={previewData.fileUrl}
										target="_blank"
										rel="noopener noreferrer"
										class="file-preview-modal-document-link"
									>
										<svg xmlns="http://www.w3.org/2000/svg" class="file-preview-modal-document-link-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
											<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
										</svg>
										<span>Abrir documento completo</span>
									</a>
									<button
										on:click={downloadFile}
										class="file-preview-modal-document-download-btn"
									>
										<svg xmlns="http://www.w3.org/2000/svg" class="file-preview-modal-document-download-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
											<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
										</svg>
										<span>Descargar</span>
									</button>
								</div>
							</div>
						</div>
					{:else}
						<div class="file-preview-modal-error">
							<svg xmlns="http://www.w3.org/2000/svg" class="file-preview-modal-error-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
							</svg>
							<p class="file-preview-modal-error-text">No se pudo cargar la previsualización</p>
							<button
								on:click={downloadFile}
								class="file-preview-modal-error-btn"
							>
								<svg xmlns="http://www.w3.org/2000/svg" class="file-preview-modal-error-btn-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
									<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
								</svg>
								<span>Descargar documento</span>
							</button>
						</div>
					{/if}
				{:else}
					<div class="file-preview-modal-error">
						<svg xmlns="http://www.w3.org/2000/svg" class="file-preview-modal-error-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
						</svg>
						<p class="file-preview-modal-error-text">Previsualización no disponible para este tipo de archivo</p>
						<a
							href={previewData.fileUrl}
							target="_blank"
							rel="noopener noreferrer"
							class="file-preview-modal-error-btn"
						>
							<svg xmlns="http://www.w3.org/2000/svg" class="file-preview-modal-error-btn-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
							</svg>
							<span>Abrir archivo</span>
						</a>
					</div>
				{/if}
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

	.file-preview-modal-overlay {
		position: fixed;
		inset: 0;
		background: rgba(0, 0, 0, 0.85);
		backdrop-filter: blur(8px);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 10000;
		padding: 20px;
		animation: fadeIn 0.2s ease-out;
	}

	.file-preview-modal-content {
		background: rgb(255 255 255 / 98%);
		backdrop-filter: blur(20px);
		border-radius: 24px;
		box-shadow: 0 30px 80px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.15);
		width: min(95vw, 1400px);
		max-height: 96vh;
		overflow: hidden;
		display: flex;
		flex-direction: column;
		animation: scaleIn 0.3s ease-out;
	}

	:global(.dark) .file-preview-modal-content {
		background: rgb(17 24 39 / 98%);
		box-shadow: 0 20px 60px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.08);
	}

	.file-preview-modal-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 24px 28px;
		border-bottom: 1px solid rgba(163, 146, 179, 0.15);
		flex-shrink: 0;
		gap: 20px;
	}

	:global(.dark) .file-preview-modal-header {
		border-color: rgba(163, 146, 179, 0.25);
	}

	.file-preview-modal-header-info {
		display: flex;
		align-items: center;
		gap: 16px;
		min-width: 0;
		flex: 1;
	}

	.file-preview-modal-icon-wrapper {
		flex-shrink: 0;
		width: 48px;
		height: 48px;
		border-radius: 12px;
		display: flex;
		align-items: center;
		justify-content: center;
		background: rgba(162, 64, 255, 0.1);
		color: var(--color-primary);
	}

	.file-preview-modal-icon {
		width: 24px;
		height: 24px;
	}

	.file-preview-modal-title {
		font-size: 20px;
		font-weight: 700;
		color: #1f2937;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		margin: 0;
	}

	:global(.dark) .file-preview-modal-title {
		color: #f9fafb;
	}

	.file-preview-modal-header-actions {
		display: flex;
		align-items: center;
		gap: 12px;
		flex-shrink: 0;
	}

	.file-preview-modal-action-btn,
	.file-preview-modal-close-btn {
		background: rgba(163, 146, 179, 0.1);
		border: 1.5px solid rgba(163, 146, 179, 0.2);
		border-radius: 12px;
		padding: 10px;
		cursor: pointer;
		transition: all 0.3s ease;
		display: flex;
		align-items: center;
		justify-content: center;
		color: #1f2937;
	}

	:global(.dark) .file-preview-modal-action-btn,
	:global(.dark) .file-preview-modal-close-btn {
		background: rgba(163, 146, 179, 0.15);
		border-color: rgba(163, 146, 179, 0.3);
		color: #f9fafb;
	}

	.file-preview-modal-action-btn:hover,
	.file-preview-modal-close-btn:hover {
		background: rgba(162, 64, 255, 0.15);
		border-color: var(--color-primary);
		color: var(--color-primary);
		transform: translateY(-1px);
	}

	.file-preview-modal-action-icon,
	.file-preview-modal-close-icon {
		width: 20px;
		height: 20px;
	}

	.file-preview-modal-body {
		flex-grow: 1;
		padding: 32px;
		overflow-y: auto;
		overflow-x: hidden;
		display: flex;
		align-items: flex-start;
		justify-content: center;
		background-color: #f9fafb;
		min-height: 0;
		scroll-behavior: smooth;
	}

	:global(.dark) .file-preview-modal-body {
		background-color: #111827;
	}

	.file-preview-modal-image {
		max-width: 100%;
		max-height: calc(96vh - 200px);
		height: auto;
		border-radius: 12px;
		box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
		object-fit: contain;
	}

	.file-preview-modal-loading,
	.file-preview-modal-error,
	.file-preview-modal-pdf-container {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: flex-start;
		padding: 0;
		text-align: center;
		gap: 20px;
		width: 100%;
		max-width: 100%;
	}

	.file-preview-modal-spinner {
		width: 56px;
		height: 56px;
		border: 5px solid rgba(162, 64, 255, 0.1);
		border-top-color: var(--color-primary);
		border-radius: 50%;
		animation: spin 1s linear infinite;
	}

	.file-preview-modal-loading-text,
	.file-preview-modal-error-text,
	.file-preview-modal-pdf-note {
		color: #6b7280;
		font-size: 16px;
		line-height: 1.6;
		margin: 0;
	}

	:global(.dark) .file-preview-modal-loading-text,
	:global(.dark) .file-preview-modal-error-text,
	:global(.dark) .file-preview-modal-pdf-note {
		color: #9ca3af;
	}

	.file-preview-modal-error-icon {
		width: 64px;
		height: 64px;
		color: #ef4444;
		margin-bottom: 8px;
	}

	.file-preview-modal-pdf-image {
		width: 100%;
		max-width: 100%;
		height: auto;
		border-radius: 8px;
		box-shadow: 0 5px 15px rgba(0, 0, 0, 0.15);
		margin: 0;
		border: 1px solid rgba(163, 146, 179, 0.1);
		display: block;
		object-fit: contain;
	}

	.file-preview-modal-pdf-footer {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 16px;
	}

	.file-preview-modal-pdf-link {
		display: inline-flex;
		align-items: center;
		gap: 10px;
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
		text-decoration: none;
	}

	.file-preview-modal-pdf-link:hover {
		background: var(--color-primary-hover);
		transform: translateY(-2px);
		box-shadow: 0 8px 24px rgba(162, 64, 255, 0.4);
	}

	.file-preview-modal-pdf-link-icon {
		width: 20px;
		height: 20px;
	}

	.file-preview-modal-error-btn {
		display: inline-flex;
		align-items: center;
		gap: 10px;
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
		text-decoration: none;
	}

	.file-preview-modal-error-btn:hover {
		background: var(--color-primary-hover);
		transform: translateY(-2px);
		box-shadow: 0 8px 24px rgba(162, 64, 255, 0.4);
	}

	.file-preview-modal-error-btn-icon {
		width: 20px;
		height: 20px;
	}

	.file-preview-modal-document-icon {
		width: 100%;
		height: 100%;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.file-preview-modal-document-icon svg {
		width: 100%;
		height: 100%;
		max-width: 32px;
		max-height: 32px;
		display: block;
	}

	/* Document Preview Styles */
	.file-preview-modal-document-container {
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: 100%;
	}

	.file-preview-modal-document-content {
		width: 100%;
		max-width: 100%;
		background: white;
		border-radius: 12px;
		padding: 40px;
		box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
		overflow-x: auto;
		margin-bottom: 24px;
	}

	:global(.dark) .file-preview-modal-document-content {
		background: #1f2937;
	}

	.file-preview-modal-document-content :global(*) {
		max-width: 100%;
		color: #1f2937;
		line-height: 1.6;
	}

	:global(.dark) .file-preview-modal-document-content :global(*) {
		color: #f9fafb;
	}

	.file-preview-modal-document-content :global(p) {
		margin: 12px 0;
	}

	.file-preview-modal-document-content :global(h1),
	.file-preview-modal-document-content :global(h2),
	.file-preview-modal-document-content :global(h3),
	.file-preview-modal-document-content :global(h4),
	.file-preview-modal-document-content :global(h5),
	.file-preview-modal-document-content :global(h6) {
		margin: 20px 0 12px 0;
		font-weight: 700;
	}

	.file-preview-modal-document-content :global(ul),
	.file-preview-modal-document-content :global(ol) {
		margin: 12px 0;
		padding-left: 24px;
	}

	.file-preview-modal-document-content :global(li) {
		margin: 6px 0;
	}

	.file-preview-modal-document-content :global(table) {
		border-collapse: collapse;
		width: 100%;
		margin: 20px 0;
	}

	.file-preview-modal-document-content :global(td),
	.file-preview-modal-document-content :global(th) {
		border: 1px solid #e5e7eb;
		padding: 8px 12px;
		text-align: left;
	}

	:global(.dark) .file-preview-modal-document-content :global(td),
	:global(.dark) .file-preview-modal-document-content :global(th) {
		border-color: #374151;
	}

	.file-preview-modal-document-content :global(th) {
		background-color: #f3f4f6;
		font-weight: 600;
	}

	:global(.dark) .file-preview-modal-document-content :global(th) {
		background-color: #374151;
	}

	.file-preview-modal-document-content :global(img) {
		max-width: 100%;
		height: auto;
		border-radius: 8px;
		margin: 16px 0;
	}

	.file-preview-modal-excel-content {
		width: 100%;
		max-width: 100%;
		background: white;
		border-radius: 12px;
		padding: 40px;
		box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
		overflow-x: auto;
		margin-bottom: 24px;
	}

	:global(.dark) .file-preview-modal-excel-content {
		background: #1f2937;
	}

	.file-preview-modal-excel-content :global(table) {
		border-collapse: collapse;
		width: 100%;
		margin: 0;
		font-size: 14px;
	}

	.file-preview-modal-excel-content :global(td),
	.file-preview-modal-excel-content :global(th) {
		border: 1px solid #d1d5db;
		padding: 8px 12px;
		text-align: left;
		min-width: 80px;
	}

	:global(.dark) .file-preview-modal-excel-content :global(td),
	:global(.dark) .file-preview-modal-excel-content :global(th) {
		border-color: #4b5563;
	}

	.file-preview-modal-excel-content :global(th) {
		background-color: #f9fafb;
		font-weight: 600;
		position: sticky;
		top: 0;
		z-index: 1;
	}

	:global(.dark) .file-preview-modal-excel-content :global(th) {
		background-color: #374151;
	}

	.file-preview-modal-document-footer {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 16px;
		padding-top: 24px;
		border-top: 1px solid rgba(163, 146, 179, 0.15);
	}

	:global(.dark) .file-preview-modal-document-footer {
		border-top-color: rgba(163, 146, 179, 0.25);
	}

	.file-preview-modal-document-note {
		font-size: 14px;
		color: #6b7280;
		margin: 0;
	}

	:global(.dark) .file-preview-modal-document-note {
		color: #9ca3af;
	}

	.file-preview-modal-document-actions {
		display: flex;
		gap: 12px;
		flex-wrap: wrap;
		justify-content: center;
	}

	.file-preview-modal-document-link {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 12px 24px;
		background: linear-gradient(135deg, #2B579A, #1E3A8A);
		color: white;
		border-radius: 12px;
		font-weight: 600;
		text-decoration: none;
		transition: all 0.3s ease;
		box-shadow: 0 4px 16px rgba(43, 87, 154, 0.3);
	}

	.file-preview-modal-document-link:hover {
		background: linear-gradient(135deg, #1E3A8A, #1e40af);
		transform: translateY(-2px);
		box-shadow: 0 8px 24px rgba(43, 87, 154, 0.4);
	}

	.file-preview-modal-document-link-icon {
		width: 18px;
		height: 18px;
	}

	.file-preview-modal-document-download-btn {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 12px 24px;
		background: linear-gradient(135deg, var(--color-primary), var(--color-primary-hover));
		color: white;
		border: none;
		border-radius: 12px;
		font-weight: 600;
		cursor: pointer;
		transition: all 0.3s ease;
		box-shadow: 0 4px 16px rgba(162, 64, 255, 0.3);
	}

	.file-preview-modal-document-download-btn:hover {
		transform: translateY(-2px);
		box-shadow: 0 8px 24px rgba(162, 64, 255, 0.4);
	}

	.file-preview-modal-document-download-icon {
		width: 18px;
		height: 18px;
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

	@keyframes spin {
		from {
			transform: rotate(0deg);
		}
		to {
			transform: rotate(360deg);
		}
	}

	/* Responsive */
	@media (max-width: 768px) {
		.file-preview-modal-content {
			width: 100vw;
			max-height: 100vh;
			border-radius: 0;
		}

		.file-preview-modal-header {
			padding: 20px;
			flex-direction: column;
			align-items: flex-start;
			gap: 12px;
		}

		.file-preview-modal-header-info {
			width: 100%;
		}

		.file-preview-modal-title {
			font-size: 18px;
		}

		.file-preview-modal-header-actions {
			width: 100%;
			justify-content: flex-end;
		}

		.file-preview-modal-body {
			padding: 20px;
		}

		.file-preview-modal-image {
			max-height: calc(100vh - 180px);
		}
	}
</style>

