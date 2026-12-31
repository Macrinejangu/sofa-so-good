// The accountability rules: passes, exemptions, penalties, planned breaks,
// rescheduling and home workouts. Agreed in Sprint 0 (see docs/DECISIONS.md).

import {
  addDays,
  addHours,
  differenceInCalendarDays,
  format,
  isSameDay,
  set,
  startOfDay,
  startOfISOWeek,
} from 'date-fns';

import type { ExemptionReason } from './types';

export const RULES = {
  penaltyKes: 5000,
  /** Hours after the missed day ends to upload deposit proof */
  penaltyProofHours: 48,
  freePassesPerWeek: 1,
  homeWorkoutsPerWeek: 1,
  reschedulesPerWeek: 1,
  /** A move must be made before this hour on the original day */
  rescheduleCutoffHour: 6,
  plannedBreakMinNoticeDays: 3,
  plannedBreakMaxDaysPerYear: 14,
  /** Share of the day's planned sets that must be logged */
  completionThreshold: 0.8,
} as const;

/** Monday of the ISO week, e.g. "2026-12-07". Passes reset on this boundary. */
export function weekKey(date: Date): string {
  return format(startOfISOWeek(date), 'yyyy-MM-dd');
}

function countInWeek(dates: Date[], date: Date): number {
  const key = weekKey(date);
  return dates.filter((d) => weekKey(d) === key).length;
}

// ---------- Session completion ----------

export interface SessionEvidence {
  hasCheckinPhoto: boolean;
  setsLogged: number;
  setsPlanned: number;
}

export function isSessionComplete(e: SessionEvidence): boolean {
  if (!e.hasCheckinPhoto) return false;
  if (e.setsPlanned === 0) return true;
  return e.setsLogged >= Math.ceil(e.setsPlanned * RULES.completionThreshold);
}

// ---------- Exemptions and the weekly pass ----------

export const EXEMPTION_LABELS: Record<ExemptionReason, string> = {
  illness: 'Illness',
  injury: 'Injury',
  period_symptoms: 'Severe period symptoms',
  travel_emergency: 'Travel or genuine emergency',
};

export type ExemptionOutcome =
  /** Uses this week's free pass; no penalty */
  | { kind: 'free_pass' }
  /** Pass already used: the accountability partner decides, otherwise penalty */
  | { kind: 'needs_partner_approval' };

/** @param passesUsed dates on which a free pass was used (any week) */
export function evaluateExemption(date: Date, passesUsed: Date[]): ExemptionOutcome {
  return countInWeek(passesUsed, date) < RULES.freePassesPerWeek
    ? { kind: 'free_pass' }
    : { kind: 'needs_partner_approval' };
}

// ---------- Rescheduling and home workouts ----------

export function canReschedule(originalDate: Date, now: Date, movesMade: Date[]): boolean {
  if (countInWeek(movesMade, originalDate) >= RULES.reschedulesPerWeek) return false;
  const cutoff = set(startOfDay(originalDate), { hours: RULES.rescheduleCutoffHour });
  return now < cutoff;
}

export function canCountHomeWorkout(date: Date, homeSessions: Date[]): boolean {
  return countInWeek(homeSessions, date) < RULES.homeWorkoutsPerWeek;
}

// ---------- Planned breaks ----------

export type BreakCheck =
  | { ok: true; days: number }
  | { ok: false; reason: 'too_soon' | 'over_allowance' | 'invalid_range'; daysLeft: number };

/** @param daysUsedThisYear planned-break days already booked this calendar year */
export function checkPlannedBreak(
  start: Date,
  end: Date,
  now: Date,
  daysUsedThisYear: number,
): BreakCheck {
  const daysLeft = Math.max(0, RULES.plannedBreakMaxDaysPerYear - daysUsedThisYear);
  const days = differenceInCalendarDays(end, start) + 1;
  if (days < 1) return { ok: false, reason: 'invalid_range', daysLeft };
  if (differenceInCalendarDays(start, now) < RULES.plannedBreakMinNoticeDays) {
    return { ok: false, reason: 'too_soon', daysLeft };
  }
  if (days > daysLeft) return { ok: false, reason: 'over_allowance', daysLeft };
  return { ok: true, days };
}

// ---------- Penalties ----------

/** Proof is due 48h after the missed day ends (midnight). */
export function penaltyDueAt(missedDate: Date): Date {
  return addHours(addDays(startOfDay(missedDate), 1), RULES.penaltyProofHours);
}

// ---------- Day status ----------

export type DayStatus =
  | 'not_training_day'
  | 'done'
  | 'exempt'
  | 'awaiting_partner'
  | 'planned_break'
  | 'pending'
  | 'missed';

export interface DayFacts {
  date: Date;
  now: Date;
  isTrainingDay: boolean;
  onPlannedBreak: boolean;
  evidence: SessionEvidence;
  exemption?: ExemptionOutcome & { partnerApproved?: boolean };
}

export function resolveDayStatus(f: DayFacts): DayStatus {
  if (!f.isTrainingDay) return 'not_training_day';
  if (f.onPlannedBreak) return 'planned_break';
  if (isSessionComplete(f.evidence)) return 'done';
  if (f.exemption?.kind === 'free_pass') return 'exempt';
  if (f.exemption?.kind === 'needs_partner_approval') {
    if (f.exemption.partnerApproved === true) return 'exempt';
    if (f.exemption.partnerApproved === undefined) return 'awaiting_partner';
    // partner declined → falls through to missed once the day is over
  }
  const dayOver = !isSameDay(f.date, f.now) && f.now > f.date;
  return dayOver ? 'missed' : 'pending';
}
