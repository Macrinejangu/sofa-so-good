// Today screen (S1-02): what's on today, progress so far, and the way into
// the workout logger.

import { format } from 'date-fns';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ExerciseDetailSheet } from '@/components/exercise-detail-sheet';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { db } from '@/db/client';
import { useData } from '@/db/provider';
import { getSessionByDate, getSets, isSetLogged } from '@/db/repo';
import { toDateKey } from '@/domain/dates';
import { BLOCKS, EXERCISES, stepTargetForWeek } from '@/domain/programme';
import { planForDate } from '@/domain/progression';
import { repsLabel } from '@/domain/format';

export default function TodayScreen() {
  const { programmeStart } = useData();
  const today = useMemo(() => new Date(), []);
  const dateKey = toDateKey(today);
  const plan = planForDate(BLOCKS, programmeStart, today);

  const [setsDone, setSetsDone] = useState(0);
  const [finished, setFinished] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);

  // Reload progress every time the tab comes back into view.
  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      (async () => {
        const session = await getSessionByDate(db, dateKey);
        const sets = session ? await getSets(db, session.id) : [];
        if (cancelled) return;
        setSetsDone(sets.filter(isSetLogged).length);
        setFinished(Boolean(session?.finishedAt));
      })();
      return () => {
        cancelled = true;
      };
    }, [dateKey]),
  );

  const isStrength = plan?.day.type === 'strength';
  const setsPlanned = plan?.exercises.reduce((n, e) => n + e.setsThisWeek, 0) ?? 0;
  const buttonLabel = finished ? 'View workout' : setsDone > 0 ? 'Continue workout' : 'Start workout';

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <ThemedText type="small" themeColor="textSecondary">
            {format(today, 'EEEE d MMMM')}
          </ThemedText>
          <ThemedText type="title">Sofa So Good</ThemedText>

          {!plan ? (
            <ThemedText>The programme starts on {format(programmeStart, 'EEEE d MMMM')}.</ThemedText>
          ) : (
            <>
              <ThemedText type="subtitle">{plan.day.title}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Week {plan.week} · {plan.location.block.name}
              </ThemedText>

              {isStrength && plan.isReconditioning && (
                <ThemedView type="backgroundElement" style={styles.banner}>
                  <ThemedText type="smallBold">Reconditioning week</ThemedText>
                  <ThemedText type="small">2 sets per exercise, light weights.</ThemedText>
                </ThemedView>
              )}

              <ThemedText type="small">
                Step target: {stepTargetForWeek(plan.week).toLocaleString('en-KE')}
              </ThemedText>

              {isStrength ? (
                <>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() =>
                      router.push({ pathname: '/workout/[date]', params: { date: dateKey } })
                    }
                    style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
                    <ThemedText style={styles.buttonText}>{buttonLabel}</ThemedText>
                    <ThemedText type="small" style={styles.buttonText}>
                      {setsDone} of {setsPlanned} sets logged
                    </ThemedText>
                  </Pressable>

                  {plan.exercises.map((e) => {
                    const info = EXERCISES[e.exerciseId];
                    return (
                      <Pressable
                        key={e.exerciseId}
                        accessibilityRole="button"
                        accessibilityHint="Shows focus, trial load and home alternative"
                        onPress={() => setDetailId(e.exerciseId)}
                        style={({ pressed }) => pressed && styles.pressed}>
                        <ThemedView type="backgroundElement" style={styles.card}>
                          <ThemedView type="backgroundElement" style={styles.cardHeader}>
                            <ThemedText style={styles.flex}>{info.name}</ThemedText>
                            <ThemedText themeColor="textSecondary">ⓘ</ThemedText>
                          </ThemedView>
                          <ThemedText type="small" themeColor="textSecondary">
                            {e.setsThisWeek} × {repsLabel(e.reps)}
                            {info.trialLoad ? `  ·  start: ${info.trialLoad}` : ''}
                          </ThemedText>
                        </ThemedView>
                      </Pressable>
                    );
                  })}

                  {plan.day.finisher && (
                    <ThemedText type="small">Finish with: {plan.day.finisher}</ThemedText>
                  )}
                </>
              ) : (
                <ThemedView type="backgroundElement" style={styles.card}>
                  <ThemedText>No lifting today.</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    {plan.day.durationMin.min === plan.day.durationMin.max
                      ? `${plan.day.durationMin.min}`
                      : `${plan.day.durationMin.min}–${plan.day.durationMin.max}`}{' '}
                    min of {plan.day.title.toLowerCase()}.
                  </ThemedText>
                </ThemedView>
              )}
            </>
          )}
        </ScrollView>
      </SafeAreaView>
      <ExerciseDetailSheet exerciseId={detailId} onClose={() => setDetailId(null)} />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  scroll: {
    padding: Spacing.four,
    gap: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.four,
  },
  banner: { padding: Spacing.three, borderRadius: Spacing.three, gap: Spacing.half },
  card: { padding: Spacing.three, borderRadius: Spacing.three, gap: Spacing.one },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  button: {
    backgroundColor: '#E8572A',
    borderRadius: Spacing.three,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.four,
    alignItems: 'center',
  },
  pressed: { opacity: 0.8 },
  buttonText: { color: '#ffffff' },
});
