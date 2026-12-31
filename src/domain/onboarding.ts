// Onboarding rules (S1-04): what counts as "set up", how the programme start
// date is normalised, and what the first-launch form must contain.
// Pure TypeScript so it can be unit-tested without React or a database.

import { startOfWeek } from 'date-fns';

import { toDateKey } from './dates';
import { PROGRAMME_START } from './programme';
import type { SavageLevel } from './types';

export const SAVAGE_LEVELS: readonly { value: SavageLevel; label: string; blurb: string }[] = [
  { value: 'mild', label: 'Mild', blurb: 'Friendly nudges.' },
  { value: 'spicy', label: 'Spicy', blurb: 'Firm, with some cheek.' },
  { value: 'savage', label: 'Savage', blurb: 'Roasts your effort. Never your body.' },
];

/** Decision A11: savage by default. */
export const DEFAULT_SAVAGE_LEVEL: SavageLevel = 'savage';

/**
 * Suggested start date on the form. Uses the date the code already assumes
 * (still open in DECISIONS.md) so nothing moves unless Cate changes it.
 */
export const DEFAULT_PROGRAMME_START: Date = PROGRAMME_START;

/** Programme weeks start on Monday: any date snaps back to the Monday of its week. */
export function snapToMonday(date: Date): Date {
  return startOfWeek(date, { weekStartsOn: 1 });
}

/**
 * Onboarding is done once a profile exists and has a name. Builds before
 * S1-04 seeded a placeholder profile with no name; that one still needs
 * onboarding, and is updated in place rather than replaced.
 */
export function isOnboarded(profile: { displayName: string | null } | null | undefined): boolean {
  return Boolean(profile?.displayName?.trim());
}

export interface OnboardingInput {
  displayName: string;
  programmeStart: Date;
  savageLevel: SavageLevel;
}

export interface OnboardingValues {
  displayName: string;
  /** "yyyy-MM-dd" of a Monday */
  programmeStart: string;
  savageLevel: SavageLevel;
}

export type OnboardingResult =
  | { ok: true; values: OnboardingValues }
  | { ok: false; errors: { displayName?: string } };

/** Checks the form and returns the values to store in the profile table. */
export function validateOnboarding(input: OnboardingInput): OnboardingResult {
  const displayName = input.displayName.trim().replace(/\s+/g, ' ');
  if (!displayName) {
    return { ok: false, errors: { displayName: 'What should the app call you?' } };
  }
  const level = SAVAGE_LEVELS.some((l) => l.value === input.savageLevel)
    ? input.savageLevel
    : DEFAULT_SAVAGE_LEVEL;
  return {
    ok: true,
    values: {
      displayName,
      programmeStart: toDateKey(snapToMonday(input.programmeStart)),
      savageLevel: level,
    },
  };
}
