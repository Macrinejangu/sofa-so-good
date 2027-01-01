// Bottom sheet with an exercise's name, focus, trial load and home alternative
// (S1-06). Opened by tapping an exercise on Today or in the logger. The data
// comes from exerciseDetail() in src/domain/exercise-detail.ts.

import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { exerciseDetail } from '@/domain/exercise-detail';

export function ExerciseDetailSheet({
  exerciseId,
  onClose,
}: {
  /** Exercise to show; null keeps the sheet closed */
  exerciseId: string | null;
  onClose: () => void;
}) {
  const detail = exerciseId ? exerciseDetail(exerciseId) : null;

  return (
    <Modal
      visible={detail != null}
      transparent
      animationType="slide"
      statusBarTranslucent
      // Android back button closes the sheet.
      onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable
          testID="exercise-detail-backdrop"
          accessibilityLabel="Close exercise details"
          style={StyleSheet.absoluteFill}
          onPress={onClose}
        />
        {detail && (
          <ThemedView testID={`exercise-detail-${detail.id}`} style={styles.sheet}>
            <View style={styles.handle} />
            <ThemedText type="subtitle" style={styles.title}>
              {detail.name}
            </ThemedText>

            <Row label="Focus" value={detail.focus} />
            {detail.trialLoad && <Row label="Trial load" value={detail.trialLoad} />}
            {detail.homeAlternative && <Row label="At home" value={detail.homeAlternative} />}

            <Pressable
              accessibilityRole="button"
              onPress={onClose}
              style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
              <ThemedText style={styles.buttonText}>Got it</ThemedText>
            </Pressable>
          </ThemedView>
        )}
      </View>
    </Modal>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <ThemedView type="backgroundElement" style={styles.row}>
      <ThemedText type="smallBold" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText>{value}</ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.45)' },
  sheet: {
    padding: Spacing.four,
    paddingBottom: Spacing.six,
    gap: Spacing.three,
    borderTopLeftRadius: Spacing.four,
    borderTopRightRadius: Spacing.four,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#8A8F98',
  },
  title: { fontSize: 26, lineHeight: 32 },
  row: { padding: Spacing.three, borderRadius: Spacing.three, gap: Spacing.half },
  button: {
    backgroundColor: '#E8572A',
    borderRadius: Spacing.three,
    paddingVertical: Spacing.three,
    alignItems: 'center',
  },
  pressed: { opacity: 0.8 },
  buttonText: { color: '#ffffff' },
});
