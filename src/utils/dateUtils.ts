import { startOfWeek as dfnsStartOfWeek, addDays, format, parseISO } from 'date-fns';

export function startOfWeek(date: Date): Date {
  return dfnsStartOfWeek(date, { weekStartsOn: 0 }); // Sunday
}

export function getWeekDates(weekStart: Date): Date[] {
  return Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
}

export function formatDate(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function formatDisplayDate(date: Date): string {
  return format(date, 'MMM d');
}

export function formatDayName(date: Date): string {
  return format(date, 'EEEE');
}

export function formatShortDay(date: Date): string {
  return format(date, 'EEE');
}

export function getWeekKey(weekStart: Date): string {
  const year = format(weekStart, 'yyyy');
  const week = format(weekStart, 'II');
  return `${year}-W${week}`;
}

export function parseDate(dateString: string): Date {
  return parseISO(dateString);
}

export function isToday(date: Date): boolean {
  const today = new Date();
  return formatDate(date) === formatDate(today);
}

export function isSameDay(date1: Date, date2: Date): boolean {
  return formatDate(date1) === formatDate(date2);
}
