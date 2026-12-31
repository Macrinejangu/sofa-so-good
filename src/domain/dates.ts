import { format, parseISO, startOfDay } from 'date-fns';

/** Local calendar day as "yyyy-MM-dd" — the key used for days in the database. */
export function toDateKey(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

/** Parses a "yyyy-MM-dd" key back to local midnight. */
export function fromDateKey(key: string): Date {
  return startOfDay(parseISO(key));
}
