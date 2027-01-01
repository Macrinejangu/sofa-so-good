// Small data-access layer. Screens call these instead of writing queries.

import { and, asc, desc, eq, lt } from 'drizzle-orm';
import { randomUUID } from 'expo-crypto';

import type { OnboardingValues } from '@/domain/onboarding';
import { PROFILE_DEFAULTS } from '@/domain/programme';
import type { DayPlan } from '@/domain/progression';

import type { DB } from './client';
import { profile, setLog, workoutSession } from './schema';

export type Profile = typeof profile.$inferSelect;
export type WorkoutSession = typeof workoutSession.$inferSelect;
export type SetLog = typeof setLog.$inferSelect;

// ---------- Profile ----------

export async function getProfile(db: DB): Promise<Profile | undefined> {
  return db.select().from(profile).limit(1).get();
}

/**
 * Stores what Cate entered on the onboarding screen (S1-04). Creates the
 * single profile row, or fills in the nameless placeholder that builds
 * before S1-04 created on launch, keeping its id.
 */
export async function saveOnboarding(db: DB, values: OnboardingValues): Promise<Profile> {
  const existing = await getProfile(db);
  if (existing) {
    await db.update(profile).set(values).where(eq(profile.id, existing.id));
  } else {
    await db.insert(profile).values({
      id: randomUUID(),
      ...values,
      heightCm: PROFILE_DEFAULTS.heightCm,
      targetWeightMinKg: PROFILE_DEFAULTS.targetWeightKg.min,
      targetWeightMaxKg: PROFILE_DEFAULTS.targetWeightKg.max,
    });
  }
  return (await getProfile(db))!;
}

// ---------- Workout sessions ----------

export async function getSessionByDate(
  db: DB,
  dateKey: string,
): Promise<WorkoutSession | undefined> {
  return db.select().from(workoutSession).where(eq(workoutSession.date, dateKey)).get();
}

export async function getOrCreateSession(
  db: DB,
  dateKey: string,
  plan: DayPlan,
): Promise<WorkoutSession> {
  const existing = await getSessionByDate(db, dateKey);
  if (existing) return existing;
  await db.insert(workoutSession).values({
    id: randomUUID(),
    date: dateKey,
    blockId: plan.location.block.id,
    week: plan.week,
    weekday: plan.day.weekday,
    startedAt: new Date().toISOString(),
  });
  return (await getSessionByDate(db, dateKey))!;
}

export async function finishSession(db: DB, sessionId: string): Promise<void> {
  await db
    .update(workoutSession)
    .set({ finishedAt: new Date().toISOString() })
    .where(eq(workoutSession.id, sessionId));
}

// ---------- Sets ----------

export async function getSets(db: DB, sessionId: string): Promise<SetLog[]> {
  return db
    .select()
    .from(setLog)
    .where(eq(setLog.sessionId, sessionId))
    .orderBy(asc(setLog.exerciseId), asc(setLog.setNumber))
    .all();
}

/** Insert or update one set. Called every time a field loses focus. */
export async function saveSet(
  db: DB,
  input: {
    sessionId: string;
    exerciseId: string;
    setNumber: number;
    weightKg: number | null;
    reps: number | null;
  },
): Promise<void> {
  const existing = await db
    .select({ id: setLog.id })
    .from(setLog)
    .where(
      and(
        eq(setLog.sessionId, input.sessionId),
        eq(setLog.exerciseId, input.exerciseId),
        eq(setLog.setNumber, input.setNumber),
      ),
    )
    .get();

  if (existing) {
    await db
      .update(setLog)
      .set({ weightKg: input.weightKg, reps: input.reps })
      .where(eq(setLog.id, existing.id));
  } else {
    await db.insert(setLog).values({ id: randomUUID(), ...input });
  }
}

/**
 * Sets from the most recent earlier session that logged this exercise, used
 * to prefill today's rows ("last time: 5 kg × 12").
 */
export async function getPreviousSets(
  db: DB,
  exerciseId: string,
  beforeDateKey: string,
): Promise<SetLog[]> {
  const last = await db
    .select({ sessionId: workoutSession.id })
    .from(setLog)
    .innerJoin(workoutSession, eq(setLog.sessionId, workoutSession.id))
    .where(and(eq(setLog.exerciseId, exerciseId), lt(workoutSession.date, beforeDateKey)))
    .orderBy(desc(workoutSession.date))
    .limit(1)
    .get();
  if (!last) return [];
  return db
    .select()
    .from(setLog)
    .where(and(eq(setLog.sessionId, last.sessionId), eq(setLog.exerciseId, exerciseId)))
    .orderBy(asc(setLog.setNumber))
    .all();
}

/** A set counts as logged once it has reps (weight can be blank for bodyweight). */
export function isSetLogged(s: Pick<SetLog, 'reps'>): boolean {
  return s.reps != null && s.reps > 0;
}
