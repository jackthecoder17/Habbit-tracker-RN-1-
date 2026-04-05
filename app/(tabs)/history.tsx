import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HabitHeatmap } from '@/components/habit-heatmap';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useHabits } from '@/context/HabitsContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { Habit } from '@/types/habit';

export default function HistoryScreen() {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const { habits, ready } = useHabits();

  const active = useMemo(() => habits.filter((h) => !h.archived), [habits]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected: Habit | null = useMemo(() => {
    if (active.length === 0) return null;
    const id = selectedId ?? active[0].id;
    return active.find((h) => h.id === id) ?? active[0];
  }, [active, selectedId]);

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
        <ThemedText style={[styles.kicker, { color: c.textSecondary }]}>Activity</ThemedText>
        <ThemedText type="title" style={styles.heading}>
          History
        </ThemedText>
        <ThemedText style={[styles.lead, { color: c.textSecondary }]}>
          Last 14 weeks — one square per day. Darker means you checked in that day.
        </ThemedText>

        {active.length === 0 ? (
          <ThemedText style={[styles.empty, { color: c.textSecondary }]}>
            Add habits on the Habits tab to see your heatmap here.
          </ThemedText>
        ) : (
          <>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chips}>
              {active.map((h) => {
                const on = selected?.id === h.id;
                return (
                  <Pressable
                    key={h.id}
                    onPress={() => setSelectedId(h.id)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: on ? c.tint : c.cardMuted,
                        borderColor: on ? c.tint : c.border,
                      },
                    ]}>
                    <ThemedText
                      style={[styles.chipLabel, { color: on ? '#FFFFFF' : c.text }]}
                      numberOfLines={1}>
                      {h.title}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </ScrollView>

            {selected ? (
              <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }]}>
                <HabitHeatmap completedDates={selected.completedDates} />
              </View>
            ) : null}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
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
    marginBottom: 16,
    lineHeight: 22,
    fontSize: 15,
  },
  empty: {
    fontSize: 15,
    lineHeight: 22,
  },
  chips: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
    paddingVertical: 4,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    maxWidth: 200,
  },
  chipLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
