import {
  canCountHomeWorkout,
  canReschedule,
  checkPlannedBreak,
  evaluateExemption,
  isSessionComplete,
  penaltyDueAt,
  resolveDayStatus,
  weekKey,
} from '../accountability';
import { buildReminders, effectiveTone } from '../reminders';
import { reminderText } from '../messages';

const d = (m: number, day: number, h = 12, min = 0) => new Date(2026, m - 1, day, h, min);

describe('weekly pass', () => {
  it('resets on Monday', () => {
    expect(weekKey(d(12, 13))).toBe('2026-12-07'); // Sunday belongs to the week of Mon 7th
    expect(weekKey(d(12, 14))).toBe('2026-12-14');
  });
  it('allows one free pass per week, then needs the partner', () => {
    expect(evaluateExemption(d(12, 8), [])).toEqual({ kind: 'free_pass' });
    expect(evaluateExemption(d(12, 10), [d(12, 8)])).toEqual({ kind: 'needs_partner_approval' });
    expect(evaluateExemption(d(12, 15), [d(12, 8)])).toEqual({ kind: 'free_pass' }); // new week
  });
});

describe('session completion', () => {
  it('needs a photo and 80% of sets', () => {
    expect(isSessionComplete({ hasCheckinPhoto: true, setsLogged: 14, setsPlanned: 17 })).toBe(
      true,
    );
    expect(isSessionComplete({ hasCheckinPhoto: true, setsLogged: 13, setsPlanned: 17 })).toBe(
      false,
    );
    expect(isSessionComplete({ hasCheckinPhoto: false, setsLogged: 17, setsPlanned: 17 })).toBe(
      false,
    );
  });
});

describe('reschedule and home workouts', () => {
  it('allows one move per week before 6am on the original day', () => {
    expect(canReschedule(d(12, 14), d(12, 14, 5, 59), [])).toBe(true);
    expect(canReschedule(d(12, 14), d(12, 14, 6, 0), [])).toBe(false);
    expect(canReschedule(d(12, 17), d(12, 15), [d(12, 14)])).toBe(false);
  });
  it('allows one home workout per week', () => {
    expect(canCountHomeWorkout(d(12, 15), [])).toBe(true);
    expect(canCountHomeWorkout(d(12, 17), [d(12, 15)])).toBe(false);
  });
});

describe('planned breaks', () => {
  const now = d(12, 9);
  it('needs 3 days notice', () => {
    expect(checkPlannedBreak(d(12, 11), d(12, 13), now, 0)).toMatchObject({
      ok: false,
      reason: 'too_soon',
    });
    expect(checkPlannedBreak(d(12, 23), d(12, 28), now, 0)).toEqual({ ok: true, days: 6 });
  });
  it('caps at 14 days a year', () => {
    expect(checkPlannedBreak(d(12, 20), d(12, 29), now, 6)).toMatchObject({
      ok: false,
      reason: 'over_allowance',
      daysLeft: 8,
    });
  });
});

describe('penalties and day status', () => {
  it('is due 48h after the missed day ends', () => {
    expect(penaltyDueAt(d(12, 14, 9))).toEqual(new Date(2026, 11, 17, 0, 0));
  });

  const base = {
    date: d(12, 14, 0),
    isTrainingDay: true,
    onPlannedBreak: false,
    evidence: { hasCheckinPhoto: false, setsLogged: 0, setsPlanned: 17 },
  };
  it('is pending during the day and missed after it', () => {
    expect(resolveDayStatus({ ...base, now: d(12, 14, 19) })).toBe('pending');
    expect(resolveDayStatus({ ...base, now: d(12, 15, 0, 1) })).toBe('missed');
  });
  it('waits for the partner when over the weekly pass', () => {
    const exemption = { kind: 'needs_partner_approval' as const };
    expect(resolveDayStatus({ ...base, now: d(12, 15), exemption })).toBe('awaiting_partner');
    expect(
      resolveDayStatus({ ...base, now: d(12, 15), exemption: { ...exemption, partnerApproved: false } }),
    ).toBe('missed');
  });
});

describe('reminders', () => {
  it('nags every 30 min in both windows on training days, plus a final call', () => {
    const r = buildReminders(d(12, 14), 'strength'); // Monday
    const times = r.map((x) => `${x.at.getHours()}:${String(x.at.getMinutes()).padStart(2, '0')}`);
    expect(times[0]).toBe('6:00');
    expect(times).toContain('9:30');
    expect(times).not.toContain('10:00');
    expect(times).toContain('19:30');
    expect(r[r.length - 1]).toMatchObject({ kind: 'final_call', intensity: 3 });
    expect(r.filter((x) => x.kind === 'workout')).toHaveLength(16);
  });
  it('only sends a steps reminder on rest days, plus the Sunday check-in', () => {
    const sunday = buildReminders(d(12, 13), 'active_recovery');
    expect(sunday.map((x) => x.kind)).toEqual(['weekly_checkin', 'steps']);
  });
  it('softens savage mode on period days and for the weigh-in', () => {
    expect(effectiveTone('savage', { periodLogged: true, kind: 'workout' })).toBe('mild');
    expect(effectiveTone('savage', { periodLogged: false, kind: 'weekly_checkin' })).toBe('mild');
    expect(effectiveTone('savage', { periodLogged: false, kind: 'workout' })).toBe('savage');
  });
  it('fills in the message template', () => {
    expect(reminderText('savage', 'final_call', 3, {})).toMatch(/pay up/);
    expect(reminderText('spicy', 'workout', 0, { day: 'Back' })).toBe("Back day. Let's go.");
  });
});
