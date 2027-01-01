import { adviceCopy, adviceForExercise, isWeighted } from '../load-advice';

const range = { min: 10, max: 12, unit: 'reps' as const };

describe('adviceForExercise', () => {
  it('stays hidden until every planned set has reps', () => {
    expect(adviceForExercise(3, range, [])).toBeNull();
    expect(
      adviceForExercise(3, range, [
        { weightKg: 5, reps: 12 },
        { weightKg: 5, reps: 12 },
      ]),
    ).toBeNull();
    expect(
      adviceForExercise(3, range, [
        { weightKg: 5, reps: 12 },
        undefined,
        { weightKg: 5, reps: 12 },
      ]),
    ).toBeNull();
    expect(
      adviceForExercise(2, range, [
        { weightKg: 5, reps: 12 },
        { weightKg: 5, reps: null },
      ]),
    ).toBeNull();
  });

  it('says increase when every set hits the top at one weight', () => {
    const sets = [1, 2, 3].map(() => ({ weightKg: 5, reps: 12 }));
    expect(adviceForExercise(3, range, sets)).toBe('increase');
  });

  it('holds when the weight changed between sets', () => {
    expect(
      adviceForExercise(2, range, [
        { weightKg: 5, reps: 12 },
        { weightKg: 6, reps: 12 },
      ]),
    ).toBe('hold');
  });

  it('says reduce when every set is below the bottom', () => {
    expect(
      adviceForExercise(2, range, [
        { weightKg: 8, reps: 7 },
        { weightKg: 8, reps: 8 },
      ]),
    ).toBe('reduce');
  });

  it('treats blank weight as bodyweight (planks)', () => {
    const plank = { min: 30, max: 45, unit: 'seconds' as const };
    expect(
      adviceForExercise(2, plank, [
        { weightKg: null, reps: 45 },
        { weightKg: null, reps: 50 },
      ]),
    ).toBe('increase');
  });

  it('ignores extra sets beyond the plan', () => {
    expect(
      adviceForExercise(2, range, [
        { weightKg: 5, reps: 12 },
        { weightKg: 5, reps: 12 },
        { weightKg: 5, reps: 4 },
      ]),
    ).toBe('increase');
  });
});

describe('adviceCopy', () => {
  it('has a symbol and explanation for each state', () => {
    expect(adviceCopy('increase', range, true)).toEqual({
      symbol: '↑',
      label: 'Increase',
      explanation: 'Every set hit 12 reps. Go a step heavier next time.',
    });
    expect(adviceCopy('hold', range, true).symbol).toBe('=');
    expect(adviceCopy('reduce', range, true).explanation).toBe(
      'Every set fell short of 10 reps. Go a little lighter next time.',
    );
  });

  it('talks about harder / easier for bodyweight and seconds for holds', () => {
    const plank = { min: 30, max: 45, unit: 'seconds' as const };
    expect(adviceCopy('increase', plank, false).explanation).toBe(
      'Every set hit 45 s. Make it a bit harder next time.',
    );
    expect(adviceCopy('reduce', range, false).explanation).toContain('easier');
  });
});

describe('isWeighted', () => {
  it('is true only when some set has added weight', () => {
    expect(isWeighted([{ weightKg: null, reps: 10 }, { weightKg: 0, reps: 10 }])).toBe(false);
    expect(isWeighted([undefined, { weightKg: 2.5, reps: 10 }])).toBe(true);
  });
});
