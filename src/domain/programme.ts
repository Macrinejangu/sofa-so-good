// Block 1 of the programme, taken from the original 12-week plan.
// Blocks 2–4 will be added (and become editable in-app) in v1.1.

import type { Block, Exercise, NutritionTargets, PrescribedExercise, RepRange } from './types';

const reps = (min: number, max: number, perSide = false): RepRange => ({
  min,
  max,
  unit: 'reps',
  perSide,
});
const seconds = (min: number, max: number): RepRange => ({ min, max, unit: 'seconds' });
const ex = (exerciseId: string, sets: number, r: RepRange): PrescribedExercise => ({
  exerciseId,
  sets,
  reps: r,
});

export const EXERCISES: Record<string, Exercise> = {
  lat_pulldown: {
    id: 'lat_pulldown',
    name: 'Lat pulldowns',
    muscles: ['back'],
    focus: 'Lats and upper back',
    trialLoad: '10–20 kg',
    homeAlternative: 'Resistance band pulldown',
    equipment: 'cable',
  },
  seated_cable_row: {
    id: 'seated_cable_row',
    name: 'Seated cable rows',
    muscles: ['back'],
    focus: 'Middle back and shoulder blades',
    trialLoad: '10–15 kg',
    homeAlternative: 'Bent-over dumbbell row',
    equipment: 'cable',
  },
  db_shoulder_press: {
    id: 'db_shoulder_press',
    name: 'Dumbbell shoulder press',
    muscles: ['shoulders'],
    focus: 'Shoulders',
    trialLoad: '3–5 kg each',
    equipment: 'dumbbell',
  },
  lateral_raise: {
    id: 'lateral_raise',
    name: 'Dumbbell lateral raises',
    muscles: ['shoulders'],
    focus: 'Side deltoids',
    trialLoad: '1–3 kg each',
    equipment: 'dumbbell',
  },
  face_pull: {
    id: 'face_pull',
    name: 'Face pulls',
    muscles: ['shoulders', 'back'],
    focus: 'Rear shoulders and upper back',
    homeAlternative: 'Resistance band face pulls',
    equipment: 'cable',
  },
  back_extension: {
    id: 'back_extension',
    name: 'Back extensions',
    muscles: ['back'],
    focus: 'Spinal muscles',
    homeAlternative: 'Bird dogs',
    equipment: 'machine',
  },
  dead_bug: {
    id: 'dead_bug',
    name: 'Dead bugs',
    muscles: ['core'],
    focus: 'Deep core',
    equipment: 'bodyweight',
  },
  hip_thrust: {
    id: 'hip_thrust',
    name: 'Hip thrusts',
    muscles: ['glutes'],
    focus: 'Glute development',
    trialLoad: 'Bodyweight, then 10–20 kg',
    equipment: 'barbell',
  },
  romanian_deadlift: {
    id: 'romanian_deadlift',
    name: 'Romanian deadlifts',
    muscles: ['hamstrings', 'glutes'],
    focus: 'Hamstrings, glutes and spinal stability',
    trialLoad: '5–8 kg each',
    equipment: 'dumbbell',
  },
  bulgarian_split_squat: {
    id: 'bulgarian_split_squat',
    name: 'Bulgarian split squats',
    muscles: ['glutes', 'quads'],
    focus: 'Glutes, thighs and balance',
    trialLoad: 'Bodyweight initially',
    equipment: 'bodyweight',
  },
  hamstring_curl: {
    id: 'hamstring_curl',
    name: 'Hamstring curls',
    muscles: ['hamstrings'],
    focus: 'Back of the thighs',
    trialLoad: 'Lowest comfortable setting',
    homeAlternative: 'Sliding towel leg curls',
    equipment: 'machine',
  },
  hip_abduction: {
    id: 'hip_abduction',
    name: 'Hip abductions',
    muscles: ['glutes'],
    focus: 'Side glutes',
    homeAlternative: 'Banded lateral walks',
    equipment: 'machine',
  },
  single_arm_db_row: {
    id: 'single_arm_db_row',
    name: 'Single-arm dumbbell rows',
    muscles: ['back'],
    focus: 'Lats and mid back',
    trialLoad: '4–8 kg each',
    equipment: 'dumbbell',
  },
  incline_db_press: {
    id: 'incline_db_press',
    name: 'Incline dumbbell chest press',
    muscles: ['chest', 'shoulders'],
    focus: 'Upper chest',
    equipment: 'dumbbell',
  },
  reverse_fly: {
    id: 'reverse_fly',
    name: 'Reverse flys',
    muscles: ['shoulders', 'back'],
    focus: 'Rear shoulders',
    equipment: 'dumbbell',
  },
  bicep_curl: {
    id: 'bicep_curl',
    name: 'Bicep curls',
    muscles: ['arms'],
    focus: 'Biceps',
    trialLoad: '3–5 kg each',
    equipment: 'dumbbell',
  },
  tricep_pushdown: {
    id: 'tricep_pushdown',
    name: 'Tricep pushdowns',
    muscles: ['arms'],
    focus: 'Triceps',
    homeAlternative: 'Overhead dumbbell extensions',
    equipment: 'cable',
  },
  forearm_plank: {
    id: 'forearm_plank',
    name: 'Forearm planks',
    muscles: ['core'],
    focus: 'Core stability',
    equipment: 'bodyweight',
  },
  squat: {
    id: 'squat',
    name: 'Goblet or barbell squats',
    muscles: ['quads', 'glutes'],
    focus: 'Quads and glutes',
    trialLoad: '5–10 kg',
    equipment: 'dumbbell',
  },
  leg_press: {
    id: 'leg_press',
    name: 'Leg press',
    muscles: ['quads', 'glutes'],
    focus: 'Quads and glutes',
    trialLoad: 'Empty sled initially',
    homeAlternative: 'Goblet squats or step-ups',
    equipment: 'machine',
  },
  reverse_lunge: {
    id: 'reverse_lunge',
    name: 'Reverse lunges',
    muscles: ['quads', 'glutes'],
    focus: 'Quads, glutes and balance',
    equipment: 'bodyweight',
  },
  leg_extension: {
    id: 'leg_extension',
    name: 'Leg extensions',
    muscles: ['quads'],
    focus: 'Front of the thighs',
    trialLoad: 'Lowest comfortable setting',
    homeAlternative: 'Banded seated leg extensions',
    equipment: 'machine',
  },
  weighted_glute_bridge: {
    id: 'weighted_glute_bridge',
    name: 'Weighted glute bridges',
    muscles: ['glutes'],
    focus: 'Glutes',
    equipment: 'dumbbell',
  },
  calf_raise: {
    id: 'calf_raise',
    name: 'Calf raises',
    muscles: ['calves'],
    focus: 'Calves',
    equipment: 'bodyweight',
  },
};

export const BLOCK_1: Block = {
  id: 'block-1',
  name: 'Block 1 — Reconditioning & fat loss',
  weeks: 12,
  phase: 'recondition_fat_loss',
  reconditioningWeeks: [1, 2],
  recoveryWeeks: [],
  days: [
    {
      weekday: 'mon',
      type: 'strength',
      title: 'Back, shoulders and core',
      durationMin: { min: 60, max: 75 },
      exercises: [
        ex('lat_pulldown', 3, reps(10, 12)),
        ex('seated_cable_row', 3, reps(10, 12)),
        ex('db_shoulder_press', 3, reps(10, 12)),
        ex('lateral_raise', 3, reps(12, 15)),
        ex('face_pull', 2, reps(12, 15)),
        ex('back_extension', 2, reps(12, 12)),
        ex('dead_bug', 2, reps(10, 10, true)),
      ],
      finisher: '15–20 min brisk treadmill walk',
    },
    {
      weekday: 'tue',
      type: 'strength',
      title: 'Glutes and hamstrings',
      durationMin: { min: 50, max: 65 },
      exercises: [
        ex('hip_thrust', 3, reps(10, 12)),
        ex('romanian_deadlift', 3, reps(8, 12)),
        ex('bulgarian_split_squat', 3, reps(8, 10, true)),
        ex('hamstring_curl', 3, reps(12, 12)),
        ex('hip_abduction', 2, reps(15, 20)),
      ],
    },
    {
      weekday: 'wed',
      type: 'walk_mobility',
      title: 'Brisk walking and mobility',
      durationMin: { min: 30, max: 40 },
      exercises: [],
    },
    {
      weekday: 'thu',
      type: 'strength',
      title: 'Upper body, arms and core',
      durationMin: { min: 60, max: 75 },
      exercises: [
        ex('single_arm_db_row', 3, reps(10, 12, true)),
        ex('lat_pulldown', 3, reps(10, 12)),
        ex('incline_db_press', 3, reps(10, 12)),
        ex('reverse_fly', 2, reps(12, 15)),
        ex('bicep_curl', 2, reps(10, 12)),
        ex('tricep_pushdown', 2, reps(10, 12)),
        ex('forearm_plank', 3, seconds(30, 45)),
      ],
      finisher: '15–20 min moderate cardio',
    },
    {
      weekday: 'fri',
      type: 'rest_walk',
      title: 'Rest and light walking',
      durationMin: { min: 20, max: 30 },
      exercises: [],
    },
    {
      weekday: 'sat',
      type: 'strength',
      title: 'Quads, glutes and calves',
      durationMin: { min: 50, max: 65 },
      exercises: [
        ex('squat', 3, reps(8, 12)),
        ex('leg_press', 3, reps(10, 12)),
        ex('reverse_lunge', 2, reps(10, 10, true)),
        ex('leg_extension', 2, reps(12, 15)),
        ex('weighted_glute_bridge', 3, reps(12, 12)),
        ex('calf_raise', 3, reps(15, 20)),
      ],
    },
    {
      weekday: 'sun',
      type: 'active_recovery',
      title: 'Active recovery',
      durationMin: { min: 30, max: 30 },
      exercises: [],
    },
  ],
};

/** The yearly plan. Blocks 2–4 get filled in before Block 1 ends (v1.1). */
export const BLOCKS: Block[] = [BLOCK_1];

export const NUTRITION_BLOCK_1: NutritionTargets = {
  kcal: 1650,
  kcalRange: { min: 1600, max: 1750 },
  proteinG: 120,
  carbsG: 169,
  fatG: 55,
  fibreG: { min: 25, max: 30 },
  waterL: { min: 2, max: 2.5 },
};

/** Daily step target by programme week (1-based). */
export function stepTargetForWeek(week: number): number {
  if (week <= 2) return 5000;
  if (week <= 4) return 6500;
  if (week <= 8) return 7500;
  return 8500;
}

/**
 * Suggested Monday of programme week 1 on the onboarding screen (S1-04). The
 * app uses the date stored in the profile table, not this constant.
 */
export const PROGRAMME_START = new Date(2026, 11, 7);

export const PROFILE_DEFAULTS = {
  heightCm: 153,
  startWeightKg: 65,
  targetWeightKg: { min: 57, max: 58 },
  startWaistIn: 30,
  startHipsIn: 42,
} as const;
