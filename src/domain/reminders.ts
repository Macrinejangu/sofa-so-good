// Builds the day's reminder schedule. Sprint 2 hands these to
// expo-notifications as local notifications and cancels them on check-in.

import { set, startOfDay } from 'date-fns';

import { weekdayOf } from './progression';
import type { DayType, SavageLevel } from './types';

export const REMINDER_WINDOWS = [
  { startHour: 6, endHour: 10 },
  { startHour: 16, endHour: 20 },
] as const;
export const REMINDER_INTERVAL_MIN = 30;
export const REST_DAY_STEPS_REMINDER_HOUR = 18;
export const WEEKLY_CHECKIN_REMINDER_HOUR = 7;

export type ReminderKind = 'workout' | 'final_call' | 'steps' | 'weekly_checkin';

export interface Reminder {
  at: Date;
  kind: ReminderKind;
  /** 0 = first nudge … 3 = last call. Drives the message tone. */
  intensity: 0 | 1 | 2 | 3;
}

const at = (day: Date, hours: number, minutes = 0) =>
  set(startOfDay(day), { hours, minutes, seconds: 0, milliseconds: 0 });

export function buildReminders(day: Date, dayType: DayType): Reminder[] {
  const out: Reminder[] = [];

  if (dayType === 'strength') {
    REMINDER_WINDOWS.forEach((w, windowIndex) => {
      for (let m = w.startHour * 60; m < w.endHour * 60; m += REMINDER_INTERVAL_MIN) {
        const progress = (m - w.startHour * 60) / ((w.endHour - w.startHour) * 60);
        // Morning tops out at 1–2; evening starts at 1 and climbs to 3.
        const base = windowIndex === 0 ? 0 : 1;
        const intensity = Math.min(3, base + Math.floor(progress * 2)) as Reminder['intensity'];
        out.push({ at: at(day, Math.floor(m / 60), m % 60), kind: 'workout', intensity });
      }
    });
    out.push({ at: at(day, 20), kind: 'final_call', intensity: 3 });
  } else {
    out.push({ at: at(day, REST_DAY_STEPS_REMINDER_HOUR), kind: 'steps', intensity: 0 });
  }

  if (weekdayOf(day) === 'sun') {
    out.push({ at: at(day, WEEKLY_CHECKIN_REMINDER_HOUR), kind: 'weekly_checkin', intensity: 0 });
  }

  return out.sort((a, b) => a.at.getTime() - b.at.getTime());
}

/**
 * Tone actually used. Savage mode backs off on period days, exempt days and
 * around the weekly weigh-in — it roasts effort, never the body.
 */
export function effectiveTone(
  chosen: SavageLevel,
  ctx: { periodLogged: boolean; kind: ReminderKind },
): SavageLevel {
  if (ctx.periodLogged || ctx.kind === 'weekly_checkin') return 'mild';
  return chosen;
}
