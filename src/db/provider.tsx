// Runs migrations on launch, makes sure the profile exists, then exposes it.

import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { fromDateKey } from '@/domain/dates';

import migrations from '../../drizzle/migrations';
import { db } from './client';
import { ensureProfile, type Profile } from './repo';

interface DataContextValue {
  profile: Profile;
  programmeStart: Date;
  refreshProfile: () => Promise<void>;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const { success, error } = useMigrations(db, migrations);
  const [profile, setProfile] = useState<Profile | null>(null);

  const refreshProfile = useCallback(async () => {
    setProfile(await ensureProfile(db));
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

  if (!profile) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <DataContext.Provider
      value={{ profile, programmeStart: fromDateKey(profile.programmeStart), refreshProfile }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside <DataProvider>');
  return ctx;
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 8 },
});
