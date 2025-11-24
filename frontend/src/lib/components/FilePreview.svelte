<script lang="ts">
	import { onMount } from 'svelte';
	import { filePreviewStore } from '../../stores/filePreviewStore';
	import { getFileTypeIcon, getFileExtension } from '../utils/fileUtils';
	import { getPdfIcon, getWordIcon, getExcelIcon, getPowerPointIcon, getTextIcon, getDocumentIcon } from '../utils/documentIcons';

	export let fileUrl: string;
	export let fileName: string;
	export let fileType: string | null = null;

	let pdfThumbnail: string | null = null;
	let wordContent: string | null = null;
	let excelContent: string | null = null;
	let loadingPdf = false;
	let loadingWord = false;
	let loadingExcel = false;

	function isImage() {
		if (fileType === 'image') return true;
		const ext = getFileExtension(fileName);
		return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext);
	}

	function isPdf() {
		if (fileType === 'document') {
			const ext = getFileExtension(fileName);
			return ext === 'pdf';
		}
		return getFileExtension(fileName) === 'pdf';
	}

	function isWord() {
		const ext = getFileExtension(fileName);
		return ['doc', 'docx'].includes(ext);
	}

	function isExcel() {
		const ext = getFileExtension(fileName);
		return ['xls', 'xlsx'].includes(ext);
	}

	function getDocumentIconSvg() {
		const iconType = getFileTypeIcon(fileName);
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

	async function loadPdfThumbnail() {
		if (!isPdf()) return;

		loadingPdf = true;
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

			const viewport = page.getViewport({ scale: 1.5 });
			const canvas = document.createElement('canvas');
			const context = canvas.getContext('2d');
			if (!context) {
				throw new Error('No se pudo obtener el contexto del canvas');
			}
			canvas.height = viewport.height;
			canvas.width = viewport.width;

			await page.render({
				canvasContext: context,
				viewport: viewport,
				canvas: canvas
			}).promise;

			pdfThumbnail = canvas.toDataURL('image/jpeg', 0.85);
		} catch (error) {
			console.error('Error loading PDF thumbnail:', error);
			// Intentar con fallback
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

				const viewport = page.getViewport({ scale: 1.5 });
				const canvas = document.createElement('canvas');
				const context = canvas.getContext('2d');
				if (!context) {
					throw new Error('No se pudo obtener el contexto del canvas');
				}
				canvas.height = viewport.height;
				canvas.width = viewport.width;

				await page.render({
					canvasContext: context,
					viewport: viewport,
					canvas: canvas
				}).promise;

				pdfThumbnail = canvas.toDataURL('image/jpeg', 0.85);
			} catch (fallbackError) {
				console.error('Error loading PDF thumbnail con fallback:', fallbackError);
			}
		} finally {
			loadingPdf = false;
		}
	}

	async function loadWordThumbnail() {
		if (!isWord()) return;

		loadingWord = true;
		try {
			const mammoth = await import('mammoth');
			const response = await fetch(fileUrl);
			if (!response.ok) {
				throw new Error(`HTTP error! status: ${response.status}`);
			}
			
			const arrayBuffer = await response.arrayBuffer();
			const result = await mammoth.convertToHtml({ arrayBuffer });
			
			// Limitar el contenido para la vista previa
			const tempDiv = document.createElement('div');
			tempDiv.innerHTML = result.value;
			
			// Limitar a las primeras líneas/párrafos
			const paragraphs = tempDiv.querySelectorAll('p');
			let limitedHtml = '';
			for (let i = 0; i < Math.min(paragraphs.length, 5); i++) {
				limitedHtml += paragraphs[i].outerHTML;
			}
			
			wordContent = limitedHtml || result.value.substring(0, 500);
		} catch (error) {
			console.error('Error loading Word thumbnail:', error);
		} finally {
			loadingWord = false;
		}
	}

	async function loadExcelThumbnail() {
		if (!isExcel()) return;

		loadingExcel = true;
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
			
			// Limitar a las primeras filas
			const tempDiv = document.createElement('div');
			tempDiv.innerHTML = html;
			const table = tempDiv.querySelector('table');
			if (table) {
				const rows = table.querySelectorAll('tr');
				const limitedRows = Array.from(rows).slice(0, 8); // Primeras 8 filas
				const newTable = document.createElement('table');
				limitedRows.forEach(row => newTable.appendChild(row.cloneNode(true)));
				excelContent = newTable.outerHTML;
			} else {
				excelContent = html;
			}
		} catch (error) {
			console.error('Error loading Excel thumbnail:', error);
		} finally {
			loadingExcel = false;
		}
	}

	onMount(() => {
		if (isPdf()) {
			loadPdfThumbnail();
		} else if (isWord()) {
			loadWordThumbnail();
		} else if (isExcel()) {
			loadExcelThumbnail();
		}
	});

	function openPreview() {
		filePreviewStore.open({
			fileUrl,
			fileName,
			fileType: fileType as 'image' | 'document' | 'other' | null
		});
	}

	async function downloadFile() {
		try {
			const response = await fetch(fileUrl);
			if (!response.ok) {
				throw new Error(`HTTP error! status: ${response.status}`);
			}
			const blob = await response.blob();
			const url = window.URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = fileName;
			document.body.appendChild(a);
			a.click();
			document.body.removeChild(a);
			window.URL.revokeObjectURL(url);
		} catch (error) {
			console.error('Error downloading file:', error);
		}
	}
</script>

<div class="file-preview-container">
	<div class="file-preview-header">
		<div class="file-preview-info">
			<div class="file-preview-icon-wrapper file-icon-{getFileTypeIcon(fileName)}">
				{#if isImage()}
					<svg xmlns="http://www.w3.org/2000/svg" class="file-preview-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
			</svg>
				{:else}
					<div class="file-preview-document-icon">{@html getDocumentIconSvg()}</div>
				{/if}
			</div>
			<div class="file-preview-text">
				<span class="file-preview-name">{fileName}</span>
			</div>
		</div>
		<div class="file-preview-actions">
			<button
				on:click={openPreview}
				class="file-preview-btn file-preview-btn-preview"
				aria-label="Previsualizar archivo"
			>
				<svg xmlns="http://www.w3.org/2000/svg" class="file-preview-btn-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
				</svg>
				<span>Previsualizar</span>
			</button>
			<button
				on:click={downloadFile}
				class="file-preview-btn file-preview-btn-download"
				aria-label="Descargar archivo"
			>
				<svg xmlns="http://www.w3.org/2000/svg" class="file-preview-btn-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
				</svg>
				<span>Descargar</span>
			</button>
		</div>
	</div>

	{#if isImage()}
		<button
			type="button"
			on:click={openPreview}
			class="file-preview-thumbnail"
			aria-label="Previsualizar imagen {fileName}"
		>
			<img
				src={fileUrl}
				alt={fileName}
				class="file-preview-thumbnail-img"
				crossorigin="anonymous"
				referrerpolicy="no-referrer-when-downgrade"
				loading="lazy"
			/>
			<div class="file-preview-thumbnail-overlay">
				<svg xmlns="http://www.w3.org/2000/svg" class="file-preview-thumbnail-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
				</svg>
			</div>
		</button>
	{:else if isPdf()}
				<button
			type="button"
			on:click={openPreview}
			class="file-preview-thumbnail file-preview-pdf-thumbnail"
			aria-label="Previsualizar PDF {fileName}"
		>
			{#if loadingPdf}
				<div class="file-preview-loading">
					<div class="file-preview-spinner"></div>
					<p>Cargando PDF...</p>
				</div>
			{:else if pdfThumbnail}
				<img
					src={pdfThumbnail}
					alt="Primera página del PDF"
					class="file-preview-thumbnail-img"
					crossorigin="anonymous"
					referrerpolicy="no-referrer-when-downgrade"
					loading="lazy"
				/>
				<div class="file-preview-thumbnail-overlay">
					<svg xmlns="http://www.w3.org/2000/svg" class="file-preview-thumbnail-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
					</svg>
				</div>
			{:else}
				<div class="file-preview-pdf-fallback">
					<div class="file-preview-pdf-icon-large">
						<div class="file-preview-pdf-icon-svg">{@html getPdfIcon()}</div>
						<span class="file-preview-pdf-text">PDF</span>
					</div>
				</div>
			{/if}
				</button>
	{:else if isWord()}
		<button
			type="button"
			on:click={openPreview}
			class="file-preview-thumbnail file-preview-word-thumbnail"
			aria-label="Previsualizar Word {fileName}"
		>
			{#if loadingWord}
				<div class="file-preview-loading">
					<div class="file-preview-spinner"></div>
					<p>Cargando Word...</p>
			</div>
			{:else if wordContent}
				<div class="file-preview-word-preview">
					{@html wordContent}
						</div>
				<div class="file-preview-thumbnail-overlay">
					<svg xmlns="http://www.w3.org/2000/svg" class="file-preview-thumbnail-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
					</svg>
						</div>
					{:else}
				<div class="file-preview-document-fallback file-icon-word">
					<div class="file-preview-document-icon-large">
						<div class="file-preview-document-icon-svg">{@html getWordIcon()}</div>
						<span class="file-preview-document-text">WORD</span>
					</div>
						</div>
					{/if}
		</button>
	{:else if isExcel()}
		<button
			type="button"
			on:click={openPreview}
			class="file-preview-thumbnail file-preview-excel-thumbnail"
			aria-label="Previsualizar Excel {fileName}"
		>
			{#if loadingExcel}
				<div class="file-preview-loading">
					<div class="file-preview-spinner"></div>
					<p>Cargando Excel...</p>
				</div>
			{:else if excelContent}
				<div class="file-preview-excel-preview">
					{@html excelContent}
					</div>
				<div class="file-preview-thumbnail-overlay">
					<svg xmlns="http://www.w3.org/2000/svg" class="file-preview-thumbnail-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
					</svg>
			</div>
			{:else}
				<div class="file-preview-document-fallback file-icon-excel">
					<div class="file-preview-document-icon-large">
						<div class="file-preview-document-icon-svg">{@html getExcelIcon()}</div>
						<span class="file-preview-document-text">EXCEL</span>
		</div>
	</div>
{/if}
		</button>
	{:else}
		<button
			type="button"
			on:click={openPreview}
			class="file-preview-thumbnail file-preview-document-thumbnail"
			aria-label="Previsualizar documento {fileName}"
		>
			<div class="file-preview-document-fallback file-icon-{getFileTypeIcon(fileName)}">
				<div class="file-preview-document-icon-large">
					<div class="file-preview-document-icon-svg">{@html getDocumentIconSvg()}</div>
					<span class="file-preview-document-text">{getFileTypeIcon(fileName).toUpperCase()}</span>
				</div>
			</div>
		</button>
	{/if}
</div>

<style>
	:root {
		--color-primary: #a240ff;
		--color-primary-hover: #8b2eff;
		--color-muted: #a392b3;
	}

	/* File Preview Container */
	.file-preview-container {
		background: linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(248, 250, 252, 0.95));
		backdrop-filter: blur(10px);
		border-radius: 16px;
		border: 1.5px solid rgba(163, 146, 179, 0.15);
		padding: 16px;
		transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
	}

	:global(.dark) .file-preview-container {
		background: linear-gradient(135deg, rgba(31, 41, 55, 0.95), rgba(17, 24, 39, 0.95));
		border-color: rgba(163, 146, 179, 0.2);
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
	}

	.file-preview-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		margin-bottom: 12px;
		flex-wrap: wrap;
	}

	.file-preview-info {
		display: flex;
		align-items: center;
		gap: 12px;
		flex: 1;
		min-width: 0;
	}

	.file-preview-icon-wrapper {
		width: 40px;
		height: 40px;
		border-radius: 12px;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		background: linear-gradient(135deg, rgba(162, 64, 255, 0.1), rgba(162, 64, 255, 0.05));
		border: 1.5px solid rgba(162, 64, 255, 0.2);
	}

	.file-preview-icon {
		width: 20px;
		height: 20px;
		color: var(--color-primary);
	}

	.file-preview-document-icon {
		width: 100%;
		height: 100%;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.file-preview-document-icon svg {
		width: 100%;
		height: 100%;
		max-width: 24px;
		max-height: 24px;
		display: block;
	}

	.file-icon-image {
		background: linear-gradient(135deg, rgba(59, 130, 246, 0.15), rgba(37, 99, 235, 0.1));
		border-color: rgba(59, 130, 246, 0.3);
	}

	.file-icon-image .file-preview-icon {
		color: #3b82f6;
	}

	.file-icon-pdf {
		background: linear-gradient(135deg, rgba(239, 68, 68, 0.15), rgba(220, 38, 38, 0.1));
		border-color: rgba(239, 68, 68, 0.3);
	}

	.file-icon-pdf .file-preview-icon {
		color: #ef4444;
	}

	.file-icon-word {
		background: linear-gradient(135deg, rgba(37, 99, 235, 0.15), rgba(29, 78, 216, 0.1));
		border-color: rgba(37, 99, 235, 0.3);
	}

	.file-icon-word .file-preview-icon {
		color: #2563eb;
	}

	.file-icon-excel {
		background: linear-gradient(135deg, rgba(16, 185, 129, 0.15), rgba(5, 150, 105, 0.1));
		border-color: rgba(16, 185, 129, 0.3);
	}

	.file-icon-excel .file-preview-icon {
		color: #10b981;
	}

	.file-icon-powerpoint {
		background: linear-gradient(135deg, rgba(245, 101, 101, 0.15), rgba(239, 68, 68, 0.1));
		border-color: rgba(245, 101, 101, 0.3);
	}

	.file-icon-powerpoint .file-preview-icon {
		color: #f56565;
	}

	.file-icon-text {
		background: linear-gradient(135deg, rgba(107, 114, 128, 0.15), rgba(75, 85, 99, 0.1));
		border-color: rgba(107, 114, 128, 0.3);
	}

	.file-icon-text .file-preview-icon {
		color: #6b7280;
	}

	.file-icon-document {
		background: linear-gradient(135deg, rgba(162, 64, 255, 0.15), rgba(139, 92, 246, 0.1));
		border-color: rgba(162, 64, 255, 0.3);
	}

	.file-icon-document .file-preview-icon {
		color: var(--color-primary);
	}

	.file-preview-text {
		flex: 1;
		min-width: 0;
	}

	.file-preview-name {
		font-size: 14px;
		font-weight: 600;
		color: #1f2937;
		word-break: break-word;
		display: block;
	}

	:global(.dark) .file-preview-name {
		color: #f9fafb;
	}

	.file-preview-actions {
		display: flex;
		gap: 8px;
		flex-shrink: 0;
	}

	.file-preview-btn {
		display: flex;
		align-items: center;
		gap: 6px;
		padding: 8px 14px;
		border-radius: 10px;
		font-size: 13px;
		font-weight: 600;
		border: 1.5px solid;
		cursor: pointer;
		transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
		backdrop-filter: blur(10px);
	}

	.file-preview-btn-icon {
		width: 16px;
		height: 16px;
	}

	.file-preview-btn-preview {
		background: linear-gradient(135deg, rgba(162, 64, 255, 0.12), rgba(162, 64, 255, 0.08));
		color: var(--color-primary);
		border-color: rgba(162, 64, 255, 0.25);
	}

	.file-preview-btn-preview:hover {
		background: linear-gradient(135deg, rgba(162, 64, 255, 0.18), rgba(162, 64, 255, 0.12));
		border-color: rgba(162, 64, 255, 0.35);
		transform: translateY(-1px);
		box-shadow: 0 4px 12px rgba(162, 64, 255, 0.2);
	}

	.file-preview-btn-download {
		background: linear-gradient(135deg, rgba(59, 130, 246, 0.12), rgba(59, 130, 246, 0.08));
		color: #3b82f6;
		border-color: rgba(59, 130, 246, 0.25);
	}

	.file-preview-btn-download:hover {
		background: linear-gradient(135deg, rgba(59, 130, 246, 0.18), rgba(59, 130, 246, 0.12));
		border-color: rgba(59, 130, 246, 0.35);
		transform: translateY(-1px);
		box-shadow: 0 4px 12px rgba(59, 130, 246, 0.2);
	}

	:global(.dark) .file-preview-btn-preview {
		background: linear-gradient(135deg, rgba(162, 64, 255, 0.15), rgba(162, 64, 255, 0.1));
		border-color: rgba(162, 64, 255, 0.25);
	}

	:global(.dark) .file-preview-btn-download {
		background: linear-gradient(135deg, rgba(59, 130, 246, 0.15), rgba(59, 130, 246, 0.1));
		border-color: rgba(59, 130, 246, 0.25);
	}

	/* Thumbnail */
	.file-preview-thumbnail {
		position: relative;
		width: 100%;
		height: 180px;
		border-radius: 12px;
		overflow: hidden;
		cursor: pointer;
		background: #f3f4f6;
		border: 2px solid transparent;
		transition: all 0.3s ease;
	}

	:global(.dark) .file-preview-thumbnail {
		background: #1f2937;
	}

	.file-preview-thumbnail:hover {
		border-color: var(--color-primary);
		transform: scale(1.02);
		box-shadow: 0 8px 24px rgba(162, 64, 255, 0.2);
	}

	.file-preview-thumbnail-img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: transform 0.3s ease;
	}

	.file-preview-thumbnail:hover .file-preview-thumbnail-img {
		transform: scale(1.05);
	}

	.file-preview-thumbnail-overlay {
		position: absolute;
		inset: 0;
		background: rgba(0, 0, 0, 0.4);
		display: flex;
		align-items: center;
		justify-content: center;
		opacity: 0;
		transition: opacity 0.3s ease;
	}

	.file-preview-thumbnail:hover .file-preview-thumbnail-overlay {
		opacity: 1;
	}

	.file-preview-thumbnail-icon {
		width: 32px;
		height: 32px;
		color: white;
	}

	/* PDF Thumbnail */
	.file-preview-pdf-thumbnail {
		background: #f3f4f6;
	}

	:global(.dark) .file-preview-pdf-thumbnail {
		background: #1f2937;
	}

	.file-preview-loading {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 12px;
		width: 100%;
		height: 100%;
		color: #6b7280;
	}

	:global(.dark) .file-preview-loading {
		color: #9ca3af;
	}

	.file-preview-loading p {
		font-size: 14px;
		font-weight: 500;
		margin: 0;
	}

	.file-preview-spinner {
		width: 32px;
		height: 32px;
		border: 3px solid rgba(162, 64, 255, 0.1);
		border-top-color: var(--color-primary);
		border-radius: 50%;
		animation: spin 1s linear infinite;
	}

	/* Word Thumbnail */
	.file-preview-word-thumbnail {
		background: white;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}

	:global(.dark) .file-preview-word-thumbnail {
		background: #1f2937;
	}

	.file-preview-word-preview {
		flex: 1;
		padding: 16px;
		overflow: hidden;
		font-size: 12px;
		line-height: 1.5;
		color: #1f2937;
		max-height: 180px;
		overflow-y: auto;
	}

	:global(.dark) .file-preview-word-preview {
		color: #f9fafb;
	}

	.file-preview-word-preview :global(*) {
		margin: 4px 0;
		font-size: 12px;
	}

	.file-preview-word-preview :global(p) {
		margin: 6px 0;
	}

	.file-preview-word-preview :global(h1),
	.file-preview-word-preview :global(h2),
	.file-preview-word-preview :global(h3) {
		font-size: 14px;
		font-weight: 700;
		margin: 8px 0 4px 0;
	}

	.file-preview-word-preview :global(ul),
	.file-preview-word-preview :global(ol) {
		padding-left: 20px;
		margin: 4px 0;
	}

	/* Excel Thumbnail */
	.file-preview-excel-thumbnail {
		background: white;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}

	:global(.dark) .file-preview-excel-thumbnail {
		background: #1f2937;
	}

	.file-preview-excel-preview {
		flex: 1;
		padding: 8px;
		overflow: auto;
		max-height: 180px;
	}

	.file-preview-excel-preview :global(table) {
		width: 100%;
		border-collapse: collapse;
		font-size: 11px;
	}

	.file-preview-excel-preview :global(td),
	.file-preview-excel-preview :global(th) {
		border: 1px solid #e5e7eb;
		padding: 4px 6px;
		text-align: left;
	}

	:global(.dark) .file-preview-excel-preview :global(td),
	:global(.dark) .file-preview-excel-preview :global(th) {
		border-color: #4b5563;
	}

	.file-preview-excel-preview :global(th) {
		background-color: #f3f4f6;
		font-weight: 600;
	}

	:global(.dark) .file-preview-excel-preview :global(th) {
		background-color: #374151;
	}

	.file-preview-pdf-fallback {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 12px;
		width: 100%;
		height: 100%;
		background: linear-gradient(135deg, rgba(239, 68, 68, 0.1), rgba(239, 68, 68, 0.05));
		border: 2px dashed rgba(239, 68, 68, 0.3);
		border-radius: 12px;
	}

	.file-preview-pdf-icon-large {
		width: 64px;
		height: 64px;
		color: #ef4444;
	}

	.file-preview-pdf-text {
		font-size: 18px;
		font-weight: 700;
		color: #ef4444;
		letter-spacing: 2px;
	}

	/* Document Thumbnail */
	.file-preview-document-thumbnail {
		background: #f3f4f6;
	}

	:global(.dark) .file-preview-document-thumbnail {
		background: #1f2937;
	}

	.file-preview-document-fallback {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 12px;
		width: 100%;
		height: 100%;
		border-radius: 12px;
	}

	.file-preview-document-icon-large {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 12px;
	}

	.file-preview-document-icon-svg,
	.file-preview-pdf-icon-svg {
		width: 80px;
		height: 80px;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.file-preview-document-icon-svg svg,
	.file-preview-pdf-icon-svg svg {
		width: 100%;
		height: 100%;
		max-width: 80px;
		max-height: 80px;
		display: block;
	}

	.file-preview-document-icon-large.file-icon-word {
		color: #2563eb;
	}

	.file-preview-document-icon-large.file-icon-excel {
		color: #10b981;
	}

	.file-preview-document-icon-large.file-icon-powerpoint {
		color: #f56565;
	}

	.file-preview-document-icon-large.file-icon-text {
		color: #6b7280;
	}

	.file-preview-document-icon-large.file-icon-document {
		color: var(--color-primary);
	}

	.file-preview-document-text {
		font-size: 18px;
		font-weight: 700;
		letter-spacing: 2px;
	}

	.file-preview-document-fallback.file-icon-word {
		background: linear-gradient(135deg, rgba(37, 99, 235, 0.1), rgba(29, 78, 216, 0.05));
		border: 2px dashed rgba(37, 99, 235, 0.3);
	}

	.file-preview-document-fallback.file-icon-word .file-preview-document-text {
		color: #2563eb;
	}

	.file-preview-document-fallback.file-icon-excel {
		background: linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(5, 150, 105, 0.05));
		border: 2px dashed rgba(16, 185, 129, 0.3);
	}

	.file-preview-document-fallback.file-icon-excel .file-preview-document-text {
		color: #10b981;
	}

	.file-preview-document-fallback.file-icon-powerpoint {
		background: linear-gradient(135deg, rgba(245, 101, 101, 0.1), rgba(239, 68, 68, 0.05));
		border: 2px dashed rgba(245, 101, 101, 0.3);
	}

	.file-preview-document-fallback.file-icon-powerpoint .file-preview-document-text {
		color: #f56565;
	}

	.file-preview-document-fallback.file-icon-text {
		background: linear-gradient(135deg, rgba(107, 114, 128, 0.1), rgba(75, 85, 99, 0.05));
		border: 2px dashed rgba(107, 114, 128, 0.3);
	}

	.file-preview-document-fallback.file-icon-text .file-preview-document-text {
		color: #6b7280;
	}

	.file-preview-document-fallback.file-icon-document {
		background: linear-gradient(135deg, rgba(162, 64, 255, 0.1), rgba(139, 92, 246, 0.05));
		border: 2px dashed rgba(162, 64, 255, 0.3);
	}

	.file-preview-document-fallback.file-icon-document .file-preview-document-text {
		color: var(--color-primary);
	}

	@keyframes spin {
		from {
			transform: rotate(0deg);
		}
		to {
			transform: rotate(360deg);
		}
	}

</style>
