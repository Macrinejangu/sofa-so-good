// Exercise detail sheet (S1-06). Turns an entry in EXERCISES into the rows the
// sheet shows. No new rules: it only reads the programme data.

import { EXERCISES } from './programme';
import type { Exercise } from './types';

export interface ExerciseDetail {
  id: string;
  name: string;
  focus: string;
  /** Suggested first-session load, or null when the programme doesn't give one */
  trialLoad: string | null;
  /** What to do at home instead, or null when there's no home version */
  homeAlternative: string | null;
}

/**
 * `homeAlternative` may be another exercise's id or free text (see types.ts).
 * An id is shown as that exercise's name; anything else is shown as written.
 */
export function resolveHomeAlternative(
  value: string | undefined,
  catalogue: Record<string, Exercise> = EXERCISES,
): string | null {
  const text = value?.trim();
  if (!text) return null;
  return catalogue[text]?.name ?? text;
}

/** Detail for one exercise, or null for an id that isn't in the programme. */
export function exerciseDetail(
  exerciseId: string,
  catalogue: Record<string, Exercise> = EXERCISES,
): ExerciseDetail | null {
  const ex = Object.prototype.hasOwnProperty.call(catalogue, exerciseId)
    ? catalogue[exerciseId]
    : undefined;
  if (!ex) return null;
  return {
    id: ex.id,
    name: ex.name,
    focus: ex.focus,
    trialLoad: ex.trialLoad?.trim() || null,
    homeAlternative: resolveHomeAlternative(ex.homeAlternative, catalogue),
  };
}
