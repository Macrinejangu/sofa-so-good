// Workout logger (S1-03). One row per planned set. Every field saves when it
// loses focus, so closing the app mid-workout loses nothing.

import { format } from 'date-fns';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ExerciseDetailSheet } from '@/components/exercise-detail-sheet';
import { LoadAdviceBadge } from '@/components/load-advice-badge';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { db } from '@/db/client';
import { useData } from '@/db/provider';
import {
  finishSession,
  getOrCreateSession,
  getPreviousSets,
  getSessionByDate,
  getSets,
  isSetLogged,
  saveSet,
  type SetLog,
} from '@/db/repo';
import { fromDateKey } from '@/domain/dates';
import { parseNumberInput, repsLabel } from '@/domain/format';
import { adviceForExercise, isWeighted } from '@/domain/load-advice';
import { BLOCKS, EXERCISES } from '@/domain/programme';
import { planForDate, type DayPlan } from '@/domain/progression';
import { useTheme } from '@/hooks/use-theme';

type SetKey = `${string}#${number}`;
const keyOf = (exerciseId: string, setNumber: number): SetKey => `${exerciseId}#${setNumber}`;

export default function WorkoutScreen() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const { programmeStart } = useData();
  const day = fromDateKey(date);
  const plan = planForDate(BLOCKS, programmeStart, day);

  const sessionIdRef = useRef<string | null>(null);
  const [sets, setSets] = useState<Map<SetKey, SetLog>>(new Map());
  const [previous, setPrevious] = useState<Record<string, SetLog[]>>({});
  const [loaded, setLoaded] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);

  useEffect(() => {
    if (!plan) return;
    let cancelled = false;
    (async () => {
      const session = await getSessionByDate(db, date);
      const existing = session ? await getSets(db, session.id) : [];
      const prev: Record<string, SetLog[]> = {};
      for (const e of plan.exercises) {
        prev[e.exerciseId] = await getPreviousSets(db, e.exerciseId, date);
      }
      if (cancelled) return;
      sessionIdRef.current = session?.id ?? null;
      setSets(new Map(existing.map((s) => [keyOf(s.exerciseId, s.setNumber), s])));
      setPrevious(prev);
      setLoaded(true);
    })();
    return () => {
      cancelled = true;
    };
    // plan is derived from date + programmeStart, which are the real inputs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, programmeStart]);

  // The session row is created on the first save, so just opening a day to
  // look at it doesn't count as starting it.
  // Two fields blurring at once must not create two sessions, so share one promise.
  const creatingRef = useRef<Promise<string> | null>(null);
  const ensureSessionId = useCallback(async () => {
    if (sessionIdRef.current) return sessionIdRef.current;
    creatingRef.current ??= getOrCreateSession(db, date, plan as DayPlan).then((s) => {
      sessionIdRef.current = s.id;
      return s.id;
    });
    return creatingRef.current;
  }, [date, plan]);

  const onSave = useCallback(
    async (exerciseId: string, setNumber: number, weightKg: number | null, reps: number | null) => {
      const sessionId = await ensureSessionId();
      await saveSet(db, { sessionId, exerciseId, setNumber, weightKg, reps });
      setSets((old) => {
        const next = new Map(old);
        const prior = old.get(keyOf(exerciseId, setNumber));
        next.set(keyOf(exerciseId, setNumber), {
          ...(prior ?? { id: '', createdAt: '' }),
          sessionId,
          exerciseId,
          setNumber,
          weightKg,
          reps,
        } as SetLog);
        return next;
      });
    },
    [ensureSessionId],
  );

  const onFinish = async () => {
    const sessionId = await ensureSessionId();
    await finishSession(db, sessionId);
    router.back();
  };

  if (!plan || plan.day.type !== 'strength') {
    return (
      <ThemedView style={styles.center}>
        <ThemedText>No lifting planned for this day.</ThemedText>
      </ThemedView>
    );
  }

  const planned = plan.exercises.reduce((n, e) => n + e.setsThisWeek, 0);
  const done = [...sets.values()].filter(isSetLogged).length;

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ title: `${plan.day.title} · ${format(day, 'EEE d MMM')}` }} />
      <SafeAreaView edges={['bottom']} style={styles.container}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <ThemedText type="small" themeColor="textSecondary">
            {done} of {planned} sets logged · saves automatically
          </ThemedText>

          {loaded &&
            plan.exercises.map((e) => {
              const info = EXERCISES[e.exerciseId];
              const prev = previous[e.exerciseId] ?? [];
              const timed = e.reps.unit === 'seconds';
              const exerciseSets = Array.from({ length: e.setsThisWeek }, (_, i) =>
                sets.get(keyOf(e.exerciseId, i + 1)),
              );
              const exerciseDone = exerciseSets.every((s) => s && isSetLogged(s));
              // Shown once the last planned set has reps (S1-05).
              const advice = adviceForExercise(e.setsThisWeek, e.reps, exerciseSets);

              return (
                <ThemedView key={e.exerciseId} type="backgroundElement" style={styles.card}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityHint="Shows focus, trial load and home alternative"
                    onPress={() => setDetailId(e.exerciseId)}
                    hitSlop={Spacing.two}
                    style={({ pressed }) => [styles.cardHeader, pressed && styles.pressed]}>
                    <ThemedText style={styles.flex}>{info.name}</ThemedText>
                    {exerciseDone && <ThemedText>✓ </ThemedText>}
                    <ThemedText themeColor="textSecondary">ⓘ</ThemedText>
                  </Pressable>
                  <ThemedText type="small" themeColor="textSecondary">
                    {e.setsThisWeek} × {repsLabel(e.reps)}
                    {prev.length > 0
                      ? `  ·  last: ${prev.map((p) => `${p.weightKg ?? 'BW'}×${p.reps ?? '–'}`).join(', ')}`
                      : info.trialLoad
                        ? `  ·  start: ${info.trialLoad}`
                        : ''}
                  </ThemedText>

                  <View style={styles.rowHeader}>
                    <ThemedText type="small" themeColor="textSecondary" style={styles.setCol}>
                      Set
                    </ThemedText>
                    <ThemedText type="small" themeColor="textSecondary" style={styles.flex}>
                      kg
                    </ThemedText>
                    <ThemedText type="small" themeColor="textSecondary" style={styles.flex}>
                      {timed ? 'seconds' : 'reps'}
                    </ThemedText>
                  </View>

                  {Array.from({ length: e.setsThisWeek }, (_, i) => i + 1).map((n) => (
                    <SetRow
                      key={n}
                      setNumber={n}
                      saved={sets.get(keyOf(e.exerciseId, n))}
                      // Same set from last session, or the last set if there were fewer.
                      previous={prev[n - 1] ?? prev[prev.length - 1]}
                      onSave={(w, r) => onSave(e.exerciseId, n, w, r)}
                    />
                  ))}

                  {advice && (
                    <LoadAdviceBadge
                      advice={advice}
                      range={e.reps}
                      weighted={isWeighted(exerciseSets)}
                    />
                  )}
                </ThemedView>
              );
            })}

          {plan.day.finisher && (
            <ThemedText type="small">Finish with: {plan.day.finisher}</ThemedText>
          )}

          <Pressable
            accessibilityRole="button"
            onPress={onFinish}
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
            <ThemedText style={styles.buttonText}>Finish workout</ThemedText>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
      <ExerciseDetailSheet exerciseId={detailId} onClose={() => setDetailId(null)} />
    </ThemedView>
  );
}

function SetRow({
  setNumber,
  saved,
  previous,
  onSave,
}: {
  setNumber: number;
  saved?: SetLog;
  previous?: SetLog;
  onSave: (weightKg: number | null, reps: number | null) => void;
}) {
  const theme = useTheme();
  // Weight is prefilled from last time (it usually stays the same); reps are
  // only shown as a hint, so a set never counts as done until you type them.
  const [weight, setWeight] = useState(
    saved?.weightKg != null
      ? String(saved.weightKg)
      : previous?.weightKg != null
        ? String(previous.weightKg)
        : '',
  );
  const [reps, setReps] = useState(saved?.reps != null ? String(saved.reps) : '');

  const commit = () => onSave(parseNumberInput(weight), parseNumberInput(reps));

  const inputStyle = [
    styles.input,
    { color: theme.text, backgroundColor: theme.background, borderColor: theme.backgroundSelected },
  ];

  return (
    <View style={styles.row}>
      <ThemedText style={styles.setCol}>{setNumber}</ThemedText>
      <TextInput
        style={inputStyle}
        value={weight}
        onChangeText={setWeight}
        onBlur={commit}
        keyboardType="decimal-pad"
        placeholder="BW"
        placeholderTextColor={theme.textSecondary}
        accessibilityLabel={`Set ${setNumber} weight in kilograms`}
      />
      <TextInput
        style={inputStyle}
        value={reps}
        onChangeText={setReps}
        onBlur={commit}
        keyboardType="number-pad"
        placeholder={previous?.reps != null ? String(previous.reps) : '–'}
        placeholderTextColor={theme.textSecondary}
        accessibilityLabel={`Set ${setNumber} reps`}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.four },
  scroll: { padding: Spacing.three, gap: Spacing.three, paddingBottom: Spacing.six },
  card: { padding: Spacing.three, borderRadius: Spacing.three, gap: Spacing.two },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  rowHeader: { flexDirection: 'row', gap: Spacing.two },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  setCol: { width: 32 },
  flex: { flex: 1 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: Spacing.two,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.two,
    fontSize: 18,
  },
  button: {
    backgroundColor: '#E8572A',
    borderRadius: Spacing.three,
    paddingVertical: Spacing.three,
    alignItems: 'center',
  },
  pressed: { opacity: 0.8 },
  buttonText: { color: '#ffffff' },
});
