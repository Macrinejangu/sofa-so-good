// Runs migrations on launch, loads the profile, then exposes it. When there
// is no (named) profile yet, the root layout shows onboarding instead of the
// app (S1-04).

import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { fromDateKey } from '@/domain/dates';
import { isOnboarded, type OnboardingValues } from '@/domain/onboarding';

import migrations from '../../drizzle/migrations';
import { db } from './client';
import { getProfile, saveOnboarding, type Profile } from './repo';

interface DataContextValue {
  profile: Profile | null;
  onboarded: boolean;
  refreshProfile: () => Promise<void>;
  completeOnboarding: (values: OnboardingValues) => Promise<void>;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const { success, error } = useMigrations(db, migrations);
  const [loaded, setLoaded] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);

  const refreshProfile = useCallback(async () => {
    setProfile((await getProfile(db)) ?? null);
    setLoaded(true);
  }, []);

  const completeOnboarding = useCallback(async (values: OnboardingValues) => {
    setProfile(await saveOnboarding(db, values));
  }, []);

  useEffect(() => {
    if (success) refreshProfile();
  }, [success, refreshProfile]);

  if (error) {
    return (
      <ThemedView style={styles.center}>
        <ThemedText type="smallBold">Database error</ThemedText>
        <ThemedText type="small">{error.message}</ThemedText>
      </ThemedView>
    );
  }

  if (!loaded) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <DataContext.Provider
      value={{ profile, onboarded: isOnboarded(profile), refreshProfile, completeOnboarding }}>
      {children}
    </DataContext.Provider>
  );
}

function useDataContext(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside <DataProvider>');
  return ctx;
}

/** Onboarding state, for the root layout and the onboarding screen. */
export function useOnboarding() {
  const { onboarded, completeOnboarding } = useDataContext();
  return { onboarded, completeOnboarding };
}

/** The stored profile. Only for screens behind onboarding. */
export function useData(): { profile: Profile; programmeStart: Date; refreshProfile: () => Promise<void> } {
  const { profile, onboarded, refreshProfile } = useDataContext();
  if (!profile || !onboarded) throw new Error('useData used before onboarding finished');
  return { profile, programmeStart: fromDateKey(profile.programmeStart), refreshProfile };
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 8 },
});
