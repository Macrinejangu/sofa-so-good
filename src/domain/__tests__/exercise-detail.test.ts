import { exerciseDetail, resolveHomeAlternative } from '../exercise-detail';
import { BLOCKS, EXERCISES } from '../programme';
import type { Exercise } from '../types';

describe('exerciseDetail', () => {
  it('returns name, focus, trial load and home alternative', () => {
    expect(exerciseDetail('lat_pulldown')).toEqual({
      id: 'lat_pulldown',
      name: 'Lat pulldowns',
      focus: 'Lats and upper back',
      trialLoad: '10–20 kg',
      homeAlternative: 'Resistance band pulldown',
    });
  });

  it('uses null when there is no home alternative', () => {
    const d = exerciseDetail('db_shoulder_press');
    expect(d?.trialLoad).toBe('3–5 kg each');
    expect(d?.homeAlternative).toBeNull();
  });

  it('uses null when there is no trial load', () => {
    const d = exerciseDetail('face_pull');
    expect(d?.trialLoad).toBeNull();
    expect(d?.homeAlternative).toBe('Resistance band face pulls');
  });

  it('returns null for an unknown id, including object built-ins', () => {
    expect(exerciseDetail('nope')).toBeNull();
    expect(exerciseDetail('toString')).toBeNull();
  });

  it('has a detail for every exercise the programme prescribes', () => {
    for (const block of BLOCKS) {
      for (const day of block.days) {
        for (const e of day.exercises) {
          expect(exerciseDetail(e.exerciseId)).not.toBeNull();
        }
      }
    }
  });

  it('gives every exercise a name and focus', () => {
    for (const id of Object.keys(EXERCISES)) {
      const d = exerciseDetail(id);
      expect(d?.name).toBeTruthy();
      expect(d?.focus).toBeTruthy();
    }
  });
});

describe('resolveHomeAlternative', () => {
  const catalogue: Record<string, Exercise> = {
    glute_bridge: {
      id: 'glute_bridge',
      name: 'Glute bridges',
      muscles: ['glutes'],
      focus: 'Glutes',
      equipment: 'bodyweight',
    },
  };

  it('shows an exercise id as that exercise name', () => {
    expect(resolveHomeAlternative('glute_bridge', catalogue)).toBe('Glute bridges');
  });

  it('shows free text as written', () => {
    expect(resolveHomeAlternative('Banded lateral walks', catalogue)).toBe('Banded lateral walks');
  });

  it('treats missing or blank as no alternative', () => {
    expect(resolveHomeAlternative(undefined, catalogue)).toBeNull();
    expect(resolveHomeAlternative('   ', catalogue)).toBeNull();
  });
});
