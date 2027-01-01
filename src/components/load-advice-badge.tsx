// ↑ / = / ↓ badge shown under an exercise once its last planned set is logged
// (S1-05). All logic lives in src/domain/load-advice.ts.

import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { adviceCopy } from '@/domain/load-advice';
import type { LoadAdvice } from '@/domain/progression';
import type { RepRange } from '@/domain/types';

const TINT: Record<LoadAdvice, string> = {
  increase: '#2E9E5B',
  hold: '#8A8F98',
  reduce: '#E8572A',
};

export function LoadAdviceBadge({
  advice,
  range,
  weighted,
}: {
  advice: LoadAdvice;
  range: RepRange;
  weighted: boolean;
}) {
  const copy = adviceCopy(advice, range, weighted);
  return (
    <View
      testID={`load-advice-${advice}`}
      accessible
      accessibilityLabel={`${copy.label}. ${copy.explanation}`}
      style={styles.row}>
      <View style={[styles.pill, { backgroundColor: TINT[advice] }]}>
        <ThemedText type="smallBold" style={styles.pillText}>
          {copy.symbol} {copy.label}
        </ThemedText>
      </View>
      <ThemedText type="small" themeColor="textSecondary" style={styles.flex}>
        {copy.explanation}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  pill: { borderRadius: Spacing.three, paddingHorizontal: Spacing.two, paddingVertical: 2 },
  pillText: { color: '#ffffff' },
  flex: { flex: 1 },
});
