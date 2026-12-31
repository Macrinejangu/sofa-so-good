// Core domain types for Sofa So Good.
// Everything here is plain TypeScript: no React, no database. That keeps the
// rules easy to unit-test and lets the programme be edited as data later.

export type Weekday = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export type MuscleGroup =
  | 'back'
  | 'shoulders'
  | 'chest'
  | 'arms'
  | 'core'
  | 'glutes'
  | 'hamstrings'
  | 'quads'
  | 'calves';

/** A rep target. For timed holds (planks) the unit is seconds. */
export interface RepRange {
  min: number;
  max: number;
  unit: 'reps' | 'seconds';
  /** true for "per leg" / "per arm" / "per side" exercises */
  perSide?: boolean;
}

export interface Exercise {
  id: string;
  name: string;
  muscles: MuscleGroup[];
  /** Short note on what it targets, shown under the exercise name */
  focus: string;
  /** Suggested first-session load, e.g. "3–5 kg each" */
  trialLoad?: string;
  /** Exercise id or free text to use when training at home */
  homeAlternative?: string;
  /** Equipment needed, used to filter home vs gym */
  equipment: 'machine' | 'cable' | 'dumbbell' | 'barbell' | 'bodyweight' | 'band';
}

export interface PrescribedExercise {
  exerciseId: string;
  /** Working sets at full volume (week 3 onwards in Block 1) */
  sets: number;
  reps: RepRange;
}

export type DayType = 'strength' | 'walk_mobility' | 'rest_walk' | 'active_recovery';

export interface ProgrammeDay {
  weekday: Weekday;
  type: DayType;
  title: string;
  durationMin: { min: number; max: number };
  exercises: PrescribedExercise[];
  /** e.g. "15–20 min brisk treadmill walk" */
  finisher?: string;
}

export interface Block {
  id: string;
  name: string;
  /** Length in weeks */
  weeks: number;
  /** Phase drives calorie targets and messaging */
  phase: 'recondition_fat_loss' | 'fat_loss' | 'maintenance' | 'muscle_gain';
  days: ProgrammeDay[];
  /** Weeks (1-based, within the block) where sets are reduced for recovery */
  recoveryWeeks: number[];
  /** Weeks (1-based) where every exercise is done at reduced "reconditioning" volume */
  reconditioningWeeks: number[];
}

export interface NutritionTargets {
  kcal: number;
  kcalRange: { min: number; max: number };
  proteinG: number;
  carbsG: number;
  fatG: number;
  fibreG: { min: number; max: number };
  waterL: { min: number; max: number };
}

export type ExemptionReason = 'illness' | 'injury' | 'period_symptoms' | 'travel_emergency';

export type SavageLevel = 'mild' | 'spicy' | 'savage';
