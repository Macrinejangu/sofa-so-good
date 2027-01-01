// Load-advice badge (S1-05). Turns the sets logged for one exercise into the
// ↑ / = / ↓ badge shown in the logger. The rule itself is loadAdvice() in
// progression.ts; this file only decides when to show it and what it says.

import { loadAdvice, type LoadAdvice } from './progression';
import type { RepRange } from './types';

/** A set as the logger stores it: blank weight = bodyweight, blank reps = not done yet. */
export interface SetEntry {
  weightKg: number | null;
  reps: number | null;
}

/**
 * Advice for one exercise, or null while any planned set is still missing reps.
 * Blank weight counts as bodyweight (0 kg) so bodyweight moves and planks work.
 */
export function adviceForExercise(
  plannedSets: number,
  range: Pick<RepRange, 'min' | 'max'>,
  entries: (SetEntry | undefined)[],
): LoadAdvice | null {
  const planned = entries.slice(0, plannedSets);
  if (plannedSets < 1 || planned.length < plannedSets) return null;
  if (!planned.every((s) => s != null && s.reps != null && s.reps > 0)) return null;
  const logged = (planned as SetEntry[]).map((s) => ({
    weightKg: s.weightKg ?? 0,
    reps: s.reps as number,
  }));
  return loadAdvice(plannedSets, range, logged);
}

export interface AdviceCopy {
  symbol: '↑' | '=' | '↓';
  label: string;
  explanation: string;
}

/**
 * Badge text. `weighted` is false when every set was bodyweight, so the copy
 * says "harder / easier" instead of "heavier / lighter".
 * Roasts nothing: this is coaching, not a reminder.
 */
export function adviceCopy(advice: LoadAdvice, range: RepRange, weighted: boolean): AdviceCopy {
  const unit = range.unit === 'seconds' ? ' s' : ' reps';
  switch (advice) {
    case 'increase':
      return {
        symbol: '↑',
        label: 'Increase',
        explanation: weighted
          ? `Every set hit ${range.max}${unit}. Go a step heavier next time.`
          : `Every set hit ${range.max}${unit}. Make it a bit harder next time.`,
      };
    case 'reduce':
      return {
        symbol: '↓',
        label: 'Reduce',
        explanation: weighted
          ? `Every set fell short of ${range.min}${unit}. Go a little lighter next time.`
          : `Every set fell short of ${range.min}${unit}. Make it a bit easier next time.`,
      };
    case 'hold':
      return {
        symbol: '=',
        label: 'Hold',
        explanation: weighted
          ? `Same weight next time. Chase ${range.max}${unit} on every set.`
          : `Same again next time. Chase ${range.max}${unit} on every set.`,
      };
  }
}

/** True when at least one set used added weight. */
export function isWeighted(entries: (SetEntry | undefined)[]): boolean {
  return entries.some((s) => s?.weightKg != null && s.weightKg > 0);
}
