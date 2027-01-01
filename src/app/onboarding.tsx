// Onboarding (S1-04): shown on first launch until a named profile exists.
// Rules (Monday snapping, defaults, validation) live in src/domain/onboarding.

import DateTimePicker, {
  DateTimePickerAndroid,
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useOnboarding } from '@/db/provider';
import { useTheme } from '@/hooks/use-theme';
import {
  DEFAULT_PROGRAMME_START,
  DEFAULT_SAVAGE_LEVEL,
  SAVAGE_LEVELS,
  snapToMonday,
  validateOnboarding,
} from '@/domain/onboarding';
import type { SavageLevel } from '@/domain/types';

const ACCENT = '#E8572A';

export default function OnboardingScreen() {
  const theme = useTheme();
  const { completeOnboarding } = useOnboarding();

  const [name, setName] = useState('');
  const [nameError, setNameError] = useState<string | undefined>();
  const [start, setStart] = useState<Date>(DEFAULT_PROGRAMME_START);
  const [snapped, setSnapped] = useState(false);
  const [showIosPicker, setShowIosPicker] = useState(false);
  const [level, setLevel] = useState<SavageLevel>(DEFAULT_SAVAGE_LEVEL);
  const [saving, setSaving] = useState(false);

  const pickDate = (picked: Date) => {
    const monday = snapToMonday(picked);
    setSnapped(monday.toDateString() !== picked.toDateString());
    setStart(monday);
  };

  const onPickerChange = (event: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS !== 'android') setShowIosPicker(false);
    if (event.type === 'set' && date) pickDate(date);
  };

  const openPicker = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({ value: start, mode: 'date', onChange: onPickerChange });
    } else {
      setShowIosPicker((v) => !v);
    }
  };

  const submit = async () => {
    const result = validateOnboarding({ displayName: name, programmeStart: start, savageLevel: level });
    if (!result.ok) {
      setNameError(result.errors.displayName);
      return;
    }
    setSaving(true);
    try {
      // The root layout switches to the Today screen once this is stored.
      await completeOnboarding(result.values);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView style={styles.safeArea} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
            <ThemedText type="title">Sofa So Good</ThemedText>
            <ThemedText themeColor="textSecondary">Three quick things and you're in.</ThemedText>

            <ThemedView type="backgroundElement" style={styles.card}>
              <ThemedText type="smallBold">Your name</ThemedText>
              <TextInput
                value={name}
                onChangeText={(t) => {
                  setName(t);
                  if (nameError) setNameError(undefined);
                }}
                placeholder="e.g. Cate"
                placeholderTextColor={theme.textSecondary}
                autoCapitalize="words"
                autoComplete="name"
                returnKeyType="done"
                accessibilityLabel="Your name"
                style={[
                  styles.input,
                  {
                    color: theme.text,
                    backgroundColor: theme.background,
                    borderColor: nameError ? ACCENT : theme.backgroundSelected,
                  },
                ]}
              />
              {nameError && (
                <ThemedText type="small" style={styles.error}>
                  {nameError}
                </ThemedText>
              )}
            </ThemedView>

            <ThemedView type="backgroundElement" style={styles.card}>
              <ThemedText type="smallBold">Programme start (week 1)</ThemedText>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Change programme start date"
                onPress={openPicker}
                style={({ pressed }) => [
                  styles.input,
                  styles.dateRow,
                  { backgroundColor: theme.background, borderColor: theme.backgroundSelected },
                  pressed && styles.pressed,
                ]}>
                <ThemedText>{format(start, 'EEEE d MMMM yyyy')}</ThemedText>
                <ThemedText type="small" style={styles.link}>
                  Change
                </ThemedText>
              </Pressable>
              <ThemedText type="small" themeColor="textSecondary">
                {snapped
                  ? 'Moved to the Monday of that week. Weeks always start on Monday.'
                  : 'Weeks start on Monday. Pick any day and it moves to its Monday.'}
              </ThemedText>
              {showIosPicker && Platform.OS !== 'android' && (
                <DateTimePicker value={start} mode="date" display="inline" onChange={onPickerChange} />
              )}
            </ThemedView>

            <ThemedView type="backgroundElement" style={styles.card}>
              <ThemedText type="smallBold">Reminder tone</ThemedText>
              {SAVAGE_LEVELS.map((l) => {
                const selected = l.value === level;
                return (
                  <Pressable
                    key={l.value}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    onPress={() => setLevel(l.value)}
                    style={({ pressed }) => [
                      styles.option,
                      {
                        backgroundColor: selected ? theme.backgroundSelected : theme.background,
                        borderColor: selected ? ACCENT : theme.backgroundSelected,
                      },
                      pressed && styles.pressed,
                    ]}>
                    <ThemedText type={selected ? 'smallBold' : 'small'}>{l.label}</ThemedText>
                    <ThemedText type="small" themeColor="textSecondary">
                      {l.blurb}
                    </ThemedText>
                  </Pressable>
                );
              })}
              <ThemedText type="small" themeColor="textSecondary">
                Always mild on period days and for weigh-ins.
              </ThemedText>
            </ThemedView>

            <Pressable
              accessibilityRole="button"
              disabled={saving}
              onPress={submit}
              style={({ pressed }) => [styles.button, (pressed || saving) && styles.pressed]}>
              <ThemedText style={styles.buttonText}>{saving ? 'Saving…' : "Let's go"}</ThemedText>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  scroll: { padding: Spacing.four, gap: Spacing.three },
  card: { padding: Spacing.three, borderRadius: Spacing.three, gap: Spacing.two },
  input: {
    borderWidth: 1,
    borderRadius: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    fontSize: 16,
  },
  dateRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  link: { color: ACCENT },
  error: { color: ACCENT },
  option: { borderWidth: 1, borderRadius: Spacing.two, padding: Spacing.three, gap: Spacing.half },
  button: {
    backgroundColor: ACCENT,
    borderRadius: Spacing.three,
    paddingVertical: Spacing.three,
    alignItems: 'center',
  },
  pressed: { opacity: 0.8 },
  buttonText: { color: '#ffffff' },
});
