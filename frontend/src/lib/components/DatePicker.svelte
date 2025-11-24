<script lang="ts">
	import { onMount, onDestroy } from 'svelte';

	export let value: string = '';
	export let placeholder: string = 'dd/mm/aaaa';
	export let required: boolean = false;

	let showPicker = false;
let selectedDate: Date | null = null;
let displayValue = '';
let currentMonth: number;
	let currentYear: number;
	let daysInMonth: Array<{ day: number; isCurrentMonth: boolean }> = [];
	let firstDayOfMonth: number;
	let inputElement: HTMLInputElement;
	let pickerElement: HTMLElement;

function parseValueToDate(val: string): Date | null {
	if (!val) return null;
	let parsed: Date | null = null;
	if (val.includes('-')) {
		const [year, month, day] = val.split('-').map(Number);
		if (!isNaN(year) && !isNaN(month) && !isNaN(day)) {
			parsed = new Date(Date.UTC(year, month - 1, day));
		}
	} else if (val.includes('/')) {
		const [day, month, year] = val.split('/').map(Number);
		if (!isNaN(year) && !isNaN(month) && !isNaN(day)) {
			parsed = new Date(Date.UTC(year, month - 1, day));
		}
	}
	return parsed && !isNaN(parsed.getTime()) ? parsed : null;
}

function formatDate(date: Date | null): string {
	if (!date) return '';
	const day = String(date.getUTCDate()).padStart(2, '0');
	const month = String(date.getUTCMonth() + 1).padStart(2, '0');
	const year = date.getUTCFullYear();
	return `${day}/${month}/${year}`;
}

onMount(() => {
	const parsed = parseValueToDate(value);
	if (parsed) {
		selectedDate = parsed;
		currentMonth = parsed.getUTCMonth();
		currentYear = parsed.getUTCFullYear();
		displayValue = formatDate(parsed);
	} else {
		const today = new Date();
		currentMonth = today.getMonth();
		currentYear = today.getFullYear();
		displayValue = '';
	}
	updateCalendar();
});

$: if (value) {
	const parsed = parseValueToDate(value);
	if (parsed) {
		selectedDate = parsed;
		displayValue = formatDate(parsed);
		if (currentMonth !== undefined && currentYear !== undefined) {
			currentMonth = parsed.getUTCMonth();
			currentYear = parsed.getUTCFullYear();
			updateCalendar();
		}
	}
}

	function updateCalendar() {
		const firstDay = new Date(currentYear, currentMonth, 1);
		// getDay() devuelve 0 (domingo) a 6 (sábado)
		// Necesitamos ajustar para que lunes sea 0: domingo=6, lunes=0, martes=1, etc.
		firstDayOfMonth = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;
		const lastDay = new Date(currentYear, currentMonth + 1, 0);
		const days = lastDay.getDate();
		
		daysInMonth = [];
		// Días del mes anterior
		const prevMonthLastDay = new Date(currentYear, currentMonth, 0).getDate();
		for (let i = firstDayOfMonth; i > 0; i--) {
			daysInMonth.push({ day: prevMonthLastDay - i + 1, isCurrentMonth: false });
		}
		// Días del mes actual
		for (let i = 1; i <= days; i++) {
			daysInMonth.push({ day: i, isCurrentMonth: true });
		}
		// Días del mes siguiente para completar la cuadrícula (6 filas x 7 días = 42)
		const remainingDays = 42 - daysInMonth.length;
		for (let i = 1; i <= remainingDays; i++) {
			daysInMonth.push({ day: i, isCurrentMonth: false });
		}
	}

	function getMonthName(month: number): string {
		const months = [
			'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
			'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
		];
		return months[month];
	}

	function getDayName(day: number): string {
		const days = ['LU', 'MA', 'MI', 'JU', 'VI', 'SA', 'DO'];
		return days[day];
	}

	function isToday(dayObj: { day: number; isCurrentMonth: boolean }): boolean {
		if (!dayObj.isCurrentMonth) return false;
		const today = new Date();
		return dayObj.day === today.getDate() && currentMonth === today.getMonth() && currentYear === today.getFullYear();
	}

function isSelected(dayObj: { day: number; isCurrentMonth: boolean }): boolean {
	if (!selectedDate || !dayObj.isCurrentMonth) return false;
	return (
		dayObj.day === selectedDate.getUTCDate() &&
		currentMonth === selectedDate.getUTCMonth() &&
		currentYear === selectedDate.getUTCFullYear()
	);
}

	function selectDate(dayObj: { day: number; isCurrentMonth: boolean }) {
		if (!dayObj.isCurrentMonth) return;
	const date = new Date(Date.UTC(currentYear, currentMonth, dayObj.day));
		selectedDate = date;
	displayValue = formatDate(date);
		value = date.toISOString().split('T')[0];
		showPicker = false;
	}

	function previousMonth() {
		currentMonth--;
		if (currentMonth < 0) {
			currentMonth = 11;
			currentYear--;
		}
		updateCalendar();
	}

	function nextMonth() {
		currentMonth++;
		if (currentMonth > 11) {
			currentMonth = 0;
			currentYear++;
		}
		updateCalendar();
	}

function setToday() {
	const today = new Date();
	const utcToday = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));
	selectedDate = utcToday;
	displayValue = formatDate(utcToday);
	currentMonth = today.getMonth();
	currentYear = today.getFullYear();
	value = utcToday.toISOString().split('T')[0];
	updateCalendar();
	showPicker = false;
}

	function clearDate() {
		selectedDate = null;
		value = '';
	displayValue = '';
		showPicker = false;
	}

	$: if (currentMonth !== undefined && currentYear !== undefined) {
		updateCalendar();
	}

	// Cerrar el picker al hacer clic fuera
	function handleClickOutside(event: MouseEvent) {
		const target = event.target as Node;
		if (
			showPicker &&
			pickerElement &&
			!pickerElement.contains(target) &&
			inputElement &&
			!inputElement.contains(target) &&
			!inputElement.parentElement?.contains(target)
		) {
			showPicker = false;
		}
	}

	$: if (showPicker) {
		// Agregar listener cuando se abre
		setTimeout(() => {
			document.addEventListener('click', handleClickOutside, true);
		}, 0);
	} else {
		// Remover listener cuando se cierra
		document.removeEventListener('click', handleClickOutside, true);
	}

	onDestroy(() => {
		document.removeEventListener('click', handleClickOutside, true);
	});
</script>

<div class="date-picker-wrapper">
	<div class="input-wrapper">
		<input
			bind:this={inputElement}
			type="text"
			readonly
			{required}
			value={displayValue}
			{placeholder}
			class="date-input"
			on:click={() => (showPicker = !showPicker)}
			on:focus={() => (showPicker = true)}
		/>
		<button
			type="button"
			class="calendar-icon-btn"
			on:click={() => (showPicker = !showPicker)}
			tabindex="-1"
			aria-label="Abrir calendario"
		>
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
				<rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
				<line x1="16" y1="2" x2="16" y2="6" />
				<line x1="8" y1="2" x2="8" y2="6" />
				<line x1="3" y1="10" x2="21" y2="10" />
			</svg>
		</button>
	</div>

	{#if showPicker}
		<div class="date-picker-modal" bind:this={pickerElement}>
			<!-- Header -->
			<div class="picker-header">
				<button type="button" class="nav-btn" on:click={previousMonth} aria-label="Mes anterior">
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
						<polyline points="15 18 9 12 15 6" />
					</svg>
				</button>
				<div class="month-year">
					<span class="month-name">{getMonthName(currentMonth)}</span>
					<span class="year">{currentYear}</span>
				</div>
				<button type="button" class="nav-btn" on:click={nextMonth} aria-label="Mes siguiente">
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
						<polyline points="9 18 15 12 9 6" />
					</svg>
				</button>
			</div>

			<!-- Days of week -->
			<div class="days-header">
				{#each Array(7) as _, i}
					<div class="day-name">{getDayName(i)}</div>
				{/each}
			</div>

			<!-- Calendar grid -->
			<div class="calendar-grid">
				{#each daysInMonth as dayObj}
					{@const isTodayDate = isToday(dayObj)}
					{@const isSelectedDate = isSelected(dayObj)}
					<button
						type="button"
						class="calendar-day"
						class:other-month={!dayObj.isCurrentMonth}
						class:today={isTodayDate}
						class:selected={isSelectedDate}
						on:click={() => selectDate(dayObj)}
						disabled={!dayObj.isCurrentMonth}
					>
						{dayObj.day}
					</button>
				{/each}
			</div>

		</div>
	{/if}
</div>

<style>
	:root {
		--color-primary: #a240ff;
		--color-primary-hover: #8b2eff;
		--color-muted: #a392b3;
	}

	.date-picker-wrapper {
		position: relative;
		width: 100%;
	}

	.input-wrapper {
		position: relative;
		display: flex;
		align-items: center;
	}

	.date-input {
		width: 100%;
		padding: 12px 16px;
		padding-right: 48px;
		border: 2px solid transparent;
		border-radius: 12px;
		background: #f3f4f6;
		font-size: 15px;
		font-family: inherit;
		color: #1f2937;
		transition: all 0.3s ease;
		outline: none;
		cursor: pointer;
	}

	:global(.dark) .date-input {
		background: #1f2937;
		color: #f9fafb;
	}

	.date-input:focus {
		border-color: var(--color-primary);
		background: white;
		box-shadow: 0 0 0 4px rgba(162, 64, 255, 0.1);
	}

	:global(.dark) .date-input:focus {
		background: #111827;
	}

	.calendar-icon-btn {
		position: absolute;
		right: 12px;
		background: none;
		border: none;
		color: var(--color-muted);
		cursor: pointer;
		padding: 4px;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 6px;
		transition: color 0.3s;
	}

	.calendar-icon-btn:hover {
		color: var(--color-primary);
	}

	.date-picker-modal {
		position: absolute;
		bottom: calc(100% + 8px);
		left: 0;
		z-index: 1000;
		background: white;
		border-radius: 10px;
		box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(0, 0, 0, 0.05);
		padding: 10px;
		width: 280px;
		animation: slideUp 0.2s ease-out;
	}

	:global(.dark) .date-picker-modal {
		background: #1f2937;
		box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.1);
	}

	.picker-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 8px;
		padding-bottom: 8px;
		border-bottom: 1px solid rgba(163, 146, 179, 0.1);
	}

	.nav-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 26px;
		height: 26px;
		background: rgba(162, 64, 255, 0.1);
		border: none;
		border-radius: 6px;
		color: var(--color-primary);
		cursor: pointer;
		transition: all 0.2s ease;
	}

	.nav-btn:hover {
		background: rgba(162, 64, 255, 0.2);
	}

	.month-year {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0;
	}

	.month-name {
		font-size: 13px;
		font-weight: 700;
		color: #1f2937;
		text-transform: capitalize;
		line-height: 1.2;
	}

	:global(.dark) .month-name {
		color: #f9fafb;
	}

	.year {
		font-size: 10px;
		color: var(--color-muted);
		font-weight: 500;
		line-height: 1.2;
	}

	.days-header {
		display: grid;
		grid-template-columns: repeat(7, 1fr);
		gap: 1px;
		margin-bottom: 4px;
	}

	.day-name {
		text-align: center;
		font-size: 9px;
		font-weight: 600;
		color: var(--color-muted);
		padding: 3px 0;
		text-transform: uppercase;
		letter-spacing: 0.3px;
	}

	.calendar-grid {
		display: grid;
		grid-template-columns: repeat(7, 1fr);
		gap: 1px;
		margin-bottom: 0;
	}

	.calendar-day {
		aspect-ratio: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		border: none;
		background: transparent;
		border-radius: 4px;
		font-size: 11px;
		font-weight: 500;
		color: #1f2937;
		cursor: pointer;
		transition: all 0.15s ease;
		position: relative;
		min-height: 26px;
	}

	:global(.dark) .calendar-day {
		color: #f9fafb;
	}

	.calendar-day:not(.other-month):hover {
		background: rgba(162, 64, 255, 0.1);
		color: var(--color-primary);
	}

	.calendar-day.other-month {
		color: rgba(163, 146, 179, 0.3);
		cursor: not-allowed;
	}

	.calendar-day.today {
		background: rgba(162, 64, 255, 0.15);
		color: var(--color-primary);
		font-weight: 600;
	}

	.calendar-day.today::after {
		content: '';
		position: absolute;
		bottom: 4px;
		left: 50%;
		transform: translateX(-50%);
		width: 4px;
		height: 4px;
		border-radius: 50%;
		background: var(--color-primary);
	}

	.calendar-day.selected {
		background: linear-gradient(135deg, var(--color-primary), var(--color-primary-hover));
		color: white;
		font-weight: 600;
		box-shadow: 0 4px 12px rgba(162, 64, 255, 0.4);
		transform: scale(1.1);
	}

	.calendar-day.selected:hover {
		background: linear-gradient(135deg, var(--color-primary-hover), var(--color-primary));
	}



	@keyframes slideUp {
		from {
			opacity: 0;
			transform: translateY(10px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	/* Responsive */
	@media (max-width: 640px) {
		.date-picker-modal {
			width: calc(100vw - 40px);
			max-width: 280px;
			padding: 8px;
		}

		.calendar-day {
			min-height: 24px;
			font-size: 10px;
		}

		.month-name {
			font-size: 12px;
		}

		.year {
			font-size: 9px;
		}

		.nav-btn {
			width: 24px;
			height: 24px;
		}
	}

	@media (max-width: 480px) {
		.date-picker-modal {
			width: calc(100vw - 32px);
			padding: 6px;
		}

		.calendar-day {
			min-height: 22px;
			font-size: 9px;
		}

		.day-name {
			font-size: 8px;
			padding: 2px 0;
		}
	}
</style>

