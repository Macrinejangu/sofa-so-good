import type { RepRange } from './types';

/** "10–12", "12", "30–45 s", "10 each side" */
export function repsLabel(r: RepRange): string {
  const range = r.min === r.max ? `${r.min}` : `${r.min}–${r.max}`;
  return `${range}${r.unit === 'seconds' ? ' s' : ''}${r.perSide ? ' each side' : ''}`;
}

/** Parses a number typed into a field; blank or invalid → null. Accepts "7,5". */
export function parseNumberInput(text: string): number | null {
  const cleaned = text.trim().replace(',', '.');
  if (cleaned === '') return null;
  const n = Number(cleaned);
  return Number.isFinite(n) && n >= 0 ? n : null;
}
