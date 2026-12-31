import { BLOCKS, BLOCK_1, stepTargetForWeek } from '../programme';
import { loadAdvice, locateWeek, planForDate, programmeWeek } from '../progression';

// Programme starts Monday 7 Dec 2026 (local time).
const START = new Date(2026, 11, 7);
const d = (y: number, m: number, day: number) => new Date(y, m - 1, day);

describe('programmeWeek', () => {
  it('counts the start week as week 1', () => {
    expect(programmeWeek(START, d(2026, 12, 7))).toBe(1);
    expect(programmeWeek(START, d(2026, 12, 13))).toBe(1);
    expect(programmeWeek(START, d(2026, 12, 14))).toBe(2);
  });
  it('returns 0 before the start', () => {
    expect(programmeWeek(START, d(2026, 12, 6))).toBe(0);
  });
});

describe('locateWeek', () => {
  it('repeats the last block after it runs out, without reconditioning again', () => {
    expect(locateWeek(BLOCKS, 12)).toMatchObject({ weekInBlock: 12, cycle: 0 });
    expect(locateWeek(BLOCKS, 13)).toMatchObject({ weekInBlock: 1, cycle: 1 });
  });
});

describe('planForDate', () => {
  it('uses 2 sets per exercise in weeks 1–2', () => {
    const plan = planForDate(BLOCKS, START, d(2026, 12, 7))!; // Monday, week 1
    expect(plan.day.title).toBe('Back, shoulders and core');
    expect(plan.isReconditioning).toBe(true);
    expect(plan.exercises.every((e) => e.setsThisWeek <= 2)).toBe(true);
  });

  it('uses full sets from week 3', () => {
    const plan = planForDate(BLOCKS, START, d(2026, 12, 21))!; // Monday, week 3
    expect(plan.exercises[0].setsThisWeek).toBe(3);
  });

  it('does not recondition on the repeat of block 1 (week 13)', () => {
    const plan = planForDate(BLOCKS, START, d(2027, 3, 1))!; // Monday, week 13
    expect(plan.isReconditioning).toBe(false);
    expect(plan.exercises[0].setsThisWeek).toBe(3);
  });

  it('has 4 strength days', () => {
    expect(BLOCK_1.days.filter((x) => x.type === 'strength').map((x) => x.weekday)).toEqual([
      'mon',
      'tue',
      'thu',
      'sat',
    ]);
  });
});

describe('loadAdvice', () => {
  const range = { min: 10, max: 12 };
  it('says increase when every set hits the top of the range at one weight', () => {
    const sets = [1, 2, 3].map(() => ({ weightKg: 5, reps: 12 }));
    expect(loadAdvice(3, range, sets)).toBe('increase');
  });
  it('holds when not every planned set is logged', () => {
    expect(loadAdvice(3, range, [{ weightKg: 5, reps: 12 }])).toBe('hold');
  });
  it('says reduce when every set is below the bottom of the range', () => {
    expect(loadAdvice(3, range, [{ weightKg: 8, reps: 7 }, { weightKg: 8, reps: 6 }])).toBe(
      'reduce',
    );
  });
});

describe('stepTargetForWeek', () => {
  it('follows the programme progression', () => {
    expect([1, 3, 5, 9, 30].map(stepTargetForWeek)).toEqual([5000, 6500, 7500, 8500, 8500]);
  });
});
