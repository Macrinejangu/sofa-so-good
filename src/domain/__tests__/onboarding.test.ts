import { toDateKey } from '../dates';
import {
  DEFAULT_PROGRAMME_START,
  DEFAULT_SAVAGE_LEVEL,
  SAVAGE_LEVELS,
  isOnboarded,
  snapToMonday,
  validateOnboarding,
} from '../onboarding';
import type { SavageLevel } from '../types';

describe('snapToMonday', () => {
  it('keeps a Monday as it is', () => {
    expect(toDateKey(snapToMonday(new Date(2026, 11, 7)))).toBe('2026-12-07');
  });

  it('moves mid-week and Sunday dates back to their Monday', () => {
    expect(toDateKey(snapToMonday(new Date(2026, 11, 10)))).toBe('2026-12-07'); // Thu
    expect(toDateKey(snapToMonday(new Date(2026, 11, 13)))).toBe('2026-12-07'); // Sun
  });

  it('crosses month and year boundaries', () => {
    expect(toDateKey(snapToMonday(new Date(2027, 0, 1)))).toBe('2026-12-28'); // Fri 1 Jan
  });

  it('ignores the time of day', () => {
    expect(toDateKey(snapToMonday(new Date(2026, 11, 14, 23, 59)))).toBe('2026-12-14');
  });
});

describe('isOnboarded', () => {
  it('is false with no profile', () => {
    expect(isOnboarded(undefined)).toBe(false);
    expect(isOnboarded(null)).toBe(false);
  });

  it('is false for the old placeholder profile with no name', () => {
    expect(isOnboarded({ displayName: null })).toBe(false);
    expect(isOnboarded({ displayName: '   ' })).toBe(false);
  });

  it('is true once a name is stored', () => {
    expect(isOnboarded({ displayName: 'Cate' })).toBe(true);
  });
});

describe('validateOnboarding', () => {
  const base = { displayName: 'Cate', programmeStart: new Date(2026, 11, 7), savageLevel: 'savage' as SavageLevel };

  it('requires a name', () => {
    const r = validateOnboarding({ ...base, displayName: '  ' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.displayName).toBeDefined();
  });

  it('trims and tidies the name', () => {
    const r = validateOnboarding({ ...base, displayName: '  Cate   N. ' });
    expect(r).toEqual({ ok: true, values: expect.objectContaining({ displayName: 'Cate N.' }) });
  });

  it('stores the start date as the Monday of the chosen week', () => {
    const r = validateOnboarding({ ...base, programmeStart: new Date(2026, 11, 17) }); // Thu
    expect(r.ok && r.values.programmeStart).toBe('2026-12-14');
  });

  it('keeps each savage level', () => {
    for (const { value } of SAVAGE_LEVELS) {
      const r = validateOnboarding({ ...base, savageLevel: value });
      expect(r.ok && r.values.savageLevel).toBe(value);
    }
  });

  it('falls back to the default level for an unknown value', () => {
    const r = validateOnboarding({ ...base, savageLevel: 'nuclear' as SavageLevel });
    expect(r.ok && r.values.savageLevel).toBe('savage');
  });
});

describe('defaults', () => {
  it('defaults to savage (decision A11)', () => {
    expect(DEFAULT_SAVAGE_LEVEL).toBe('savage');
  });

  it('suggests a Monday as the start date', () => {
    expect(DEFAULT_PROGRAMME_START.getDay()).toBe(1);
  });

  it('offers exactly mild, spicy and savage', () => {
    expect(SAVAGE_LEVELS.map((l) => l.value)).toEqual(['mild', 'spicy', 'savage']);
  });
});
