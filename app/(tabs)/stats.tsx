import { useMemo } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ReminderSettingsCard } from '@/components/reminder-settings';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useHabits } from '@/context/HabitsContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { todayLocal } from '@/lib/dates';
import { computeStreak } from '@/lib/streak';

export default function StatsScreen() {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const { habits, ready, setHabitArchived } = useHabits();
  const today = todayLocal();

  const active = useMemo(() => habits.filter((h) => !h.archived), [habits]);
  const archived = useMemo(() => habits.filter((h) => h.archived), [habits]);

  const totalHabits = active.length;
  const completedToday = active.filter((h) => h.completedDates.includes(today)).length;
  const bestStreak =
    active.length === 0 ? 0 : Math.max(...active.map((h) => computeStreak(h.completedDates)));
  const totalCompletions = habits.reduce((acc, h) => acc + h.completedDates.length, 0);

  if (!ready) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator size="large" color={c.tint} />
      </ThemedView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ThemedText style={[styles.kicker, { color: c.textSecondary }]}>Insights</ThemedText>
        <ThemedText type="title" style={styles.heading}>
          Stats
        </ThemedText>
        <ThemedText style={[styles.lead, { color: c.textSecondary }]}>
          Streaks count consecutive local days; you can anchor on today or yesterday if you haven’t
          checked in yet. Overview counts active habits only.
        </ThemedText>

        <ReminderSettingsCard />

        <ThemedText style={[styles.sectionLabel, { color: c.textSecondary }]}>Overview</ThemedText>
        <View style={styles.grid}>
          <StatTile
            label="Active habits"
            value={String(totalHabits)}
            sub="on your list"
            bg={c.card}
            border={c.border}
            muted={c.textSecondary}
          />
          <StatTile
            label="Today"
            value={`${completedToday}/${totalHabits || 0}`}
            sub="done"
            bg={c.card}
            border={c.border}
            muted={c.textSecondary}
          />
          <StatTile
            label="Best streak"
            value={String(bestStreak)}
            sub="days (active)"
            bg={c.card}
            border={c.border}
            muted={c.textSecondary}
          />
          <StatTile
            label="Check-ins"
            value={String(totalCompletions)}
            sub="all time"
            bg={c.card}
            border={c.border}
            muted={c.textSecondary}
          />
        </View>

        {archived.length > 0 ? (
          <>
            <ThemedText style={[styles.sectionLabel, { color: c.textSecondary, marginTop: 8 }]}>
              Archived
            </ThemedText>
            <ThemedText style={[styles.archivedHint, { color: c.textSecondary }]}>
              Tap restore to move a habit back to your main list.
            </ThemedText>
            <View style={[styles.archivedCard, { backgroundColor: c.card, borderColor: c.border }]}>
              {archived.map((h) => (
                <View key={h.id} style={styles.archivedRow}>
                  <ThemedText style={styles.archivedTitle} numberOfLines={2}>
                    {h.title}
                  </ThemedText>
                  <Pressable
                    onPress={() => setHabitArchived(h.id, false)}
                    style={({ pressed }) => [
                      styles.restoreBtn,
                      { backgroundColor: c.cardMuted, opacity: pressed ? 0.85 : 1 },
                    ]}>
                    <ThemedText type="defaultSemiBold" style={{ color: c.tint, fontSize: 14 }}>
                      Restore
                    </ThemedText>
                  </Pressable>
                </View>
              ))}
            </View>
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function StatTile({
  label,
  value,
  sub,
  bg,
  border,
  muted,
}: {
  label: string;
  value: string;
  sub: string;
  bg: string;
  border: string;
  muted: string;
}) {
  return (
    <View style={[styles.tile, { backgroundColor: bg, borderColor: border }]}>
      <ThemedText style={[styles.tileLabel, { color: muted }]}>{label}</ThemedText>
      <ThemedText type="title" style={[styles.tileValue, { letterSpacing: -1 }]}>
        {value}
      </ThemedText>
      <ThemedText style={[styles.tileSub, { color: muted }]}>{sub}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  kicker: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    marginTop: 8,
    marginBottom: 6,
  },
  heading: {
    marginBottom: 10,
    letterSpacing: -0.5,
  },
  lead: {
    marginBottom: 22,
    lineHeight: 22,
    fontSize: 15,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  archivedHint: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 10,
  },
  archivedCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 4,
    gap: 0,
  },
  archivedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  archivedTitle: {
    flex: 1,
    fontSize: 16,
  },
  restoreBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  tile: {
    width: '47%',
    flexGrow: 1,
    minWidth: '45%',
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
  },
  tileLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  tileValue: {
    fontSize: 28,
    lineHeight: 34,
    marginBottom: 2,
  },
  tileSub: {
    fontSize: 12,
    fontWeight: '500',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
