// Works out where you are in the year and what today's session looks like.

import { differenceInCalendarDays, getISODay } from 'date-fns';

import type { Block, PrescribedExercise, ProgrammeDay, Weekday } from './types';

const WEEKDAYS: Weekday[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export function weekdayOf(date: Date): Weekday {
  return WEEKDAYS[getISODay(date) - 1];
}

/** 1-based week number since the programme start date. Day 0–6 = week 1. */
export function programmeWeek(start: Date, date: Date): number {
  const days = differenceInCalendarDays(date, start);
  if (days < 0) return 0; // before the programme starts
  return Math.floor(days / 7) + 1;
}

export interface WeekLocation {
  block: Block;
  /** 1-based week within the block */
  weekInBlock: number;
  /** 0 the first time through the block list, 1 on the first repeat, ... */
  cycle: number;
}

/**
 * Finds which block a programme week falls in. If the year runs past the
 * defined blocks, the last block repeats until new blocks are added.
 */
export function locateWeek(blocks: Block[], week: number): WeekLocation | null {
  if (week < 1 || blocks.length === 0) return null;
  let remaining = week;
  for (const block of blocks) {
    if (remaining <= block.weeks) return { block, weekInBlock: remaining, cycle: 0 };
    remaining -= block.weeks;
  }
  const last = blocks[blocks.length - 1];
  const repeatIndex = Math.floor((remaining - 1) / last.weeks);
  return { block: last, weekInBlock: ((remaining - 1) % last.weeks) + 1, cycle: repeatIndex + 1 };
}

/** Sets to actually do this week, after reconditioning / recovery adjustments. */
export function effectiveSets(prescribed: PrescribedExercise, loc: WeekLocation): number {
  // Reconditioning only applies the very first time through a block.
  if (loc.cycle === 0 && loc.block.reconditioningWeeks.includes(loc.weekInBlock)) {
    return Math.min(prescribed.sets, 2);
  }
  if (loc.block.recoveryWeeks.includes(loc.weekInBlock)) {
    return Math.max(1, prescribed.sets - 1);
  }
  return prescribed.sets;
}

export interface DayPlan {
  week: number;
  location: WeekLocation;
  day: ProgrammeDay;
  exercises: (PrescribedExercise & { setsThisWeek: number })[];
  isReconditioning: boolean;
  isRecoveryWeek: boolean;
}

export function planForDate(blocks: Block[], start: Date, date: Date): DayPlan | null {
  const week = programmeWeek(start, date);
  const location = locateWeek(blocks, week);
  if (!location) return null;
  const weekday = weekdayOf(date);
  const day = location.block.days.find((d) => d.weekday === weekday);
  if (!day) return null;
  return {
    week,
    location,
    day,
    exercises: day.exercises.map((e) => ({ ...e, setsThisWeek: effectiveSets(e, location) })),
    isReconditioning:
      location.cycle === 0 && location.block.reconditioningWeeks.includes(location.weekInBlock),
    isRecoveryWeek: location.block.recoveryWeeks.includes(location.weekInBlock),
  };
}

export interface LoggedSet {
  weightKg: number;
  reps: number;
}

export type LoadAdvice = 'increase' | 'hold' | 'reduce';

/**
 * Double progression: once every planned set hits the top of the rep range at
 * the same weight, move up. If every set falls short of the bottom, go lighter.
 * (Programme §6: "work towards all three sets of 12 before heavier dumbbells".)
 */
export function loadAdvice(
  plannedSets: number,
  range: { min: number; max: number },
  logged: LoggedSet[],
): LoadAdvice {
  if (logged.length === 0) return 'hold';
  const allBelowMin = logged.every((s) => s.reps < range.min);
  if (allBelowMin) return 'reduce';
  const sameWeight = logged.every((s) => s.weightKg === logged[0].weightKg);
  const allAtTop = logged.length >= plannedSets && logged.every((s) => s.reps >= range.max);
  return sameWeight && allAtTop ? 'increase' : 'hold';
}
