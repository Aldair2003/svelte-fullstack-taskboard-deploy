import { format, isPast, isToday, isTomorrow, differenceInDays } from 'date-fns';

function parseDate(date: string | Date | { seconds?: number; nanoseconds?: number }): Date {
  // Si es un objeto con seconds y nanoseconds (Timestamp de Firestore serializado)
  if (typeof date === 'object' && date !== null && 'seconds' in date && date.seconds !== undefined) {
    return new Date(date.seconds * 1000 + (date.nanoseconds || 0) / 1000000);
  }
  // Si es un string o Date normal
  const parsed = new Date(date as string | Date);
  if (isNaN(parsed.getTime())) {
    throw new Error(`Invalid date: ${JSON.stringify(date)}`);
  }
  return parsed;
}

export function formatDate(date: string | Date | { seconds?: number; nanoseconds?: number }): string {
	try {
		return format(parseDate(date), 'dd/MM/yyyy');
	} catch (error) {
		console.error('Error formatting date:', date, error);
		return 'Fecha inválida';
	}
}

export function formatDateTime(date: string | Date | { seconds?: number; nanoseconds?: number }): string {
	try {
		return format(parseDate(date), 'dd/MM/yyyy HH:mm');
	} catch (error) {
		console.error('Error formatting datetime:', date, error);
		return 'Fecha inválida';
	}
}

export function isOverdue(date: string | Date | { seconds?: number; nanoseconds?: number }): boolean {
	try {
		return isPast(parseDate(date)) && !isToday(parseDate(date));
	} catch {
		return false;
	}
}

export function isDueToday(date: string | Date | { seconds?: number; nanoseconds?: number }): boolean {
	try {
		return isToday(parseDate(date));
	} catch {
		return false;
	}
}

export function isDueTomorrow(date: string | Date | { seconds?: number; nanoseconds?: number }): boolean {
	try {
		return isTomorrow(parseDate(date));
	} catch {
		return false;
	}
}

export function getDaysUntilDeadline(date: string | Date | { seconds?: number; nanoseconds?: number }): number {
	try {
		return differenceInDays(parseDate(date), new Date());
	} catch {
		return 0;
	}
}

export function getDeadlineStatus(date: string | Date | { seconds?: number; nanoseconds?: number }): 'overdue' | 'today' | 'soon' | 'ok' {
	try {
		if (isOverdue(date)) return 'overdue';
		if (isDueToday(date)) return 'today';
		if (getDaysUntilDeadline(date) <= 3) return 'soon';
		return 'ok';
	} catch {
		return 'ok';
	}
}

