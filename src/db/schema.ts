// Local SQLite schema (Drizzle). Offline-first: everything is written here
// first and synced to Supabase from Sprint 2. Dates are ISO strings
// ("2026-12-10" for days, full ISO timestamps for moments).

import { sql } from 'drizzle-orm';
import { integer, real, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

const id = () => text('id').primaryKey(); // UUIDs, generated on device
const createdAt = () =>
  text('created_at')
    .notNull()
    .default(sql`(strftime('%Y-%m-%dT%H:%M:%fZ','now'))`);

export const profile = sqliteTable('profile', {
  id: id(),
  displayName: text('display_name'),
  programmeStart: text('programme_start').notNull(), // a Monday
  heightCm: real('height_cm').notNull(),
  targetWeightMinKg: real('target_weight_min_kg').notNull(),
  targetWeightMaxKg: real('target_weight_max_kg').notNull(),
  savageLevel: text('savage_level', { enum: ['mild', 'spicy', 'savage'] })
    .notNull()
    .default('savage'),
  gymLat: real('gym_lat'),
  gymLng: real('gym_lng'),
  gymRadiusM: integer('gym_radius_m').notNull().default(150),
  partnerName: text('partner_name').notNull().default('Accountability Partner'),
  partnerWhatsapp: text('partner_whatsapp'), // e.g. 2547XXXXXXXX
  createdAt: createdAt(),
});

export const workoutSession = sqliteTable(
  'workout_session',
  {
    id: id(),
    date: text('date').notNull(), // the day it counts for (after any reschedule)
    blockId: text('block_id').notNull(),
    week: integer('week').notNull(),
    weekday: text('weekday').notNull(), // programme day being done
    location: text('location', { enum: ['gym', 'home'] })
      .notNull()
      .default('gym'),
    startedAt: text('started_at'),
    finishedAt: text('finished_at'),
    notes: text('notes'),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex('workout_session_date_idx').on(t.date)],
);

export const setLog = sqliteTable('set_log', {
  id: id(),
  sessionId: text('session_id')
    .notNull()
    .references(() => workoutSession.id, { onDelete: 'cascade' }),
  exerciseId: text('exercise_id').notNull(),
  setNumber: integer('set_number').notNull(),
  weightKg: real('weight_kg'),
  reps: integer('reps'), // or seconds for timed holds
  createdAt: createdAt(),
});

export const checkinProof = sqliteTable('checkin_proof', {
  id: id(),
  sessionId: text('session_id')
    .notNull()
    .references(() => workoutSession.id, { onDelete: 'cascade' }),
  photoUri: text('photo_uri').notNull(),
  takenAt: text('taken_at').notNull(),
  lat: real('lat'),
  lng: real('lng'),
  distanceFromGymM: real('distance_from_gym_m'),
  createdAt: createdAt(),
});

export const reschedule = sqliteTable('reschedule', {
  id: id(),
  fromDate: text('from_date').notNull(),
  toDate: text('to_date').notNull(),
  createdAt: createdAt(),
});

export const exemption = sqliteTable('exemption', {
  id: id(),
  date: text('date').notNull(),
  reason: text('reason', {
    enum: ['illness', 'injury', 'period_symptoms', 'travel_emergency'],
  }).notNull(),
  note: text('note'),
  usedFreePass: integer('used_free_pass', { mode: 'boolean' }).notNull(),
  // null = waiting, true/false once the partner has decided
  partnerApproved: integer('partner_approved', { mode: 'boolean' }),
  createdAt: createdAt(),
});

export const penalty = sqliteTable(
  'penalty',
  {
    id: id(),
    missedDate: text('missed_date').notNull(),
    amountKes: integer('amount_kes').notNull().default(5000),
    dueAt: text('due_at').notNull(),
    destination: text('destination', { enum: ['mmf', 'ziidi', 'bank'] }),
    screenshotUri: text('screenshot_uri'),
    ocrAmountKes: integer('ocr_amount_kes'),
    ocrDate: text('ocr_date'),
    txnCode: text('txn_code'),
    verified: integer('verified', { mode: 'boolean' }).notNull().default(false),
    paidAt: text('paid_at'),
    sharedWithPartnerAt: text('shared_with_partner_at'),
    createdAt: createdAt(),
  },
  // A transaction code can only ever settle one penalty.
  (t) => [uniqueIndex('penalty_txn_code_idx').on(t.txnCode)],
);

export const plannedBreak = sqliteTable('planned_break', {
  id: id(),
  startDate: text('start_date').notNull(),
  endDate: text('end_date').notNull(),
  reason: text('reason'),
  createdAt: createdAt(),
});

export const weeklyCheckin = sqliteTable('weekly_checkin', {
  id: id(),
  date: text('date').notNull(),
  weightKg: real('weight_kg'),
  waistIn: real('waist_in'),
  hipsIn: real('hips_in'),
  chestIn: real('chest_in'),
  upperArmIn: real('upper_arm_in'),
  thighIn: real('thigh_in'),
  createdAt: createdAt(),
});

export const progressPhoto = sqliteTable('progress_photo', {
  id: id(),
  checkinId: text('checkin_id')
    .notNull()
    .references(() => weeklyCheckin.id, { onDelete: 'cascade' }),
  pose: text('pose', { enum: ['front', 'side', 'back', 'flexed'] }).notNull(),
  photoUri: text('photo_uri').notNull(),
  createdAt: createdAt(),
});

export const dailyWeight = sqliteTable('daily_weight', {
  id: id(),
  date: text('date').notNull().unique(),
  weightKg: real('weight_kg').notNull(),
});

export const dailyHabits = sqliteTable('daily_habits', {
  id: id(),
  date: text('date').notNull().unique(),
  protein: integer('protein', { mode: 'boolean' }).notNull().default(false),
  eatenEnough: integer('eaten_enough', { mode: 'boolean' }).notNull().default(false),
  activityDone: integer('activity_done', { mode: 'boolean' }).notNull().default(false),
  stepsHit: integer('steps_hit', { mode: 'boolean' }).notNull().default(false),
  water: integer('water', { mode: 'boolean' }).notNull().default(false),
  movementBreaks: integer('movement_breaks', { mode: 'boolean' }).notNull().default(false),
  sleep: integer('sleep', { mode: 'boolean' }).notNull().default(false),
  steps: integer('steps'),
});

export const cycleLog = sqliteTable('cycle_log', {
  id: id(),
  periodStart: text('period_start').notNull(),
  symptoms: text('symptoms'),
  createdAt: createdAt(),
});
