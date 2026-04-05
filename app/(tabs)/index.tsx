import * as Haptics from 'expo-haptics';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Platform, StyleSheet, View } from 'react-native';
import DraggableFlatList, { ScaleDecorator } from 'react-native-draggable-flatlist';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AddHabit } from '@/components/add-habit';
import { DayNoteModal } from '@/components/day-note-modal';
import { EditHabitModal } from '@/components/edit-habit-modal';
import { HabitRow } from '@/components/habit-row';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, Fonts } from '@/constants/theme';
import { useHabits } from '@/context/HabitsContext';
import { useToast } from '@/context/ToastContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { isStreakMilestone } from '@/lib/milestones';
import { todayLocal } from '@/lib/dates';
import { computeStreak } from '@/lib/streak';
import type { Habit } from '@/types/habit';

export default function HabitsScreen() {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const {
    habits,
    ready,
    addHabit,
    toggleToday,
    deleteHabit,
    updateHabitTitle,
    setHabitArchived,
    reorderActiveHabits,
    setDayNote,
  } = useHabits();
  const { showToast } = useToast();
  const today = todayLocal();

  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [noteForHabit, setNoteForHabit] = useState<Habit | null>(null);

  const activeHabits = useMemo(
    () => habits.filter((h) => !h.archived),
    [habits]
  );

  const doneCount = activeHabits.filter((h) => h.completedDates.includes(today)).length;
  const total = activeHabits.length;
  const pct = total === 0 ? 0 : Math.round((doneCount / total) * 100);

  const handleToggle = useCallback(
    (habit: Habit) => {
      const day = todayLocal();
      const wasDone = habit.completedDates.includes(day);
      const nextDates = wasDone
        ? habit.completedDates.filter((d) => d !== day)
        : [...habit.completedDates, day].sort();
      const nextStreak = computeStreak(nextDates);

      toggleToday(habit.id);

      if (!wasDone) {
        if (isStreakMilestone(nextStreak)) {
          showToast(`${nextStreak} days — milestone unlocked · ${habit.title}`);
        } else {
          showToast(`${habit.title} · ${nextStreak} day streak`);
        }
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        showToast('Marked undone for today');
        Haptics.selectionAsync();
      }
    },
    [showToast, toggleToday]
  );

  const renderItem = useCallback(
    ({ item, drag, isActive }: { item: Habit; drag: () => void; isActive: boolean }) => (
      <ScaleDecorator>
        <View style={{ opacity: isActive ? 0.95 : 1 }}>
          <HabitRow
            habit={item}
            onToggleToday={() => handleToggle(item)}
            onDelete={() => deleteHabit(item.id)}
            onEdit={() => setEditingHabit(item)}
            onNote={() => setNoteForHabit(item)}
            drag={drag}
          />
        </View>
      </ScaleDecorator>
    ),
    [handleToggle, deleteHabit]
  );

  if (!ready) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator size="large" color={c.tint} />
      </ThemedView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ThemedView style={styles.container}>
        <View style={styles.headerBlock}>
          <ThemedText style={[styles.kicker, { color: c.textSecondary }]}>Today</ThemedText>
          <ThemedText
            type="title"
            style={[styles.heading, Platform.OS === 'ios' && { fontFamily: Fonts.rounded }]}>
            Habits
          </ThemedText>
          <ThemedText style={[styles.sub, { color: c.textSecondary }]}>
            {total === 0
              ? 'Stack small wins — add your first habit below.'
              : doneCount === total
                ? 'All done. That’s a clean sweep.'
                : `${doneCount} of ${total} complete`}
          </ThemedText>

          {total > 0 ? (
            <View style={styles.progressBlock}>
              <View style={[styles.track, { backgroundColor: c.cardMuted }]}>
                <View
                  style={[
                    styles.fill,
                    {
                      width: `${pct}%`,
                      backgroundColor: c.tint,
                    },
                  ]}
                />
              </View>
              <ThemedText style={[styles.pctLabel, { color: c.textSecondary }]}>{pct}%</ThemedText>
            </View>
          ) : null}

          <AddHabit onAdd={addHabit} />
        </View>

        {/*
          Wrapper needs minHeight: 0 so the flex:1 list gets a bounded height inside the column.
          Without it, DraggableFlatList / FlatList can collapse to 0px tall on iOS/Android.
        */}
        <View style={styles.listWrap}>
          {Platform.OS === 'web' ? (
            <FlatList<Habit>
              style={styles.listScroll}
              data={activeHabits}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <HabitRow
                  habit={item}
                  onToggleToday={() => handleToggle(item)}
                  onDelete={() => deleteHabit(item.id)}
                  onEdit={() => setEditingHabit(item)}
                  onNote={() => setNoteForHabit(item)}
                />
              )}
              ListEmptyComponent={
                <View style={styles.emptyWrap}>
                  <ThemedText style={[styles.emptyText, { color: c.textSecondary }]}>
                    No habits yet — use the field above to add one.
                  </ThemedText>
                </View>
              }
              contentContainerStyle={activeHabits.length === 0 ? styles.listEmpty : styles.list}
              showsVerticalScrollIndicator={false}
            />
          ) : (
            <DraggableFlatList<Habit>
              containerStyle={styles.listScroll}
              style={styles.listScroll}
              data={activeHabits}
              keyExtractor={(item) => item.id}
              renderItem={renderItem}
              onDragEnd={({ data }) => reorderActiveHabits(data)}
              activationDistance={12}
              ListEmptyComponent={
                <View style={styles.emptyWrap}>
                  <ThemedText style={[styles.emptyText, { color: c.textSecondary }]}>
                    No habits yet — use the field above to add one.
                  </ThemedText>
                </View>
              }
              contentContainerStyle={activeHabits.length === 0 ? styles.listEmpty : styles.list}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>

        {activeHabits.length > 1 && Platform.OS !== 'web' ? (
          <ThemedText style={[styles.dragHint, { color: c.textSecondary }]}>
            Long-press the grip to reorder
          </ThemedText>
        ) : null}

        <EditHabitModal
          visible={editingHabit !== null}
          habit={editingHabit}
          onClose={() => setEditingHabit(null)}
          onSaveTitle={(title) => {
            if (editingHabit) updateHabitTitle(editingHabit.id, title);
          }}
          onArchive={() => {
            if (editingHabit) setHabitArchived(editingHabit.id, !editingHabit.archived);
          }}
          onDelete={() => {
            if (editingHabit) deleteHabit(editingHabit.id);
          }}
        />

        <DayNoteModal
          visible={noteForHabit !== null}
          initialText={noteForHabit ? (noteForHabit.notesByDate[today] ?? '') : ''}
          title={noteForHabit ? `Note · ${noteForHabit.title}` : ''}
          onClose={() => setNoteForHabit(null)}
          onSave={(text) => {
            if (noteForHabit) setDayNote(noteForHabit.id, today, text);
          }}
        />
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  headerBlock: {
    paddingTop: 8,
    marginBottom: 12,
  },
  dragHint: {
    fontSize: 12,
    marginTop: 8,
    marginBottom: 4,
    paddingHorizontal: 2,
  },
  listWrap: {
    flex: 1,
    minHeight: 0,
    width: '100%',
  },
  listScroll: {
    flex: 1,
  },
  kicker: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  heading: {
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  sub: {
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 16,
  },
  progressBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 4,
  },
  track: {
    flex: 1,
    height: 8,
    borderRadius: 999,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
  pctLabel: {
    fontSize: 13,
    fontWeight: '700',
    minWidth: 36,
    textAlign: 'right',
  },
  list: {
    paddingBottom: 32,
  },
  listEmpty: {
    flexGrow: 1,
  },
  emptyWrap: {
    paddingVertical: 28,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 15,
    lineHeight: 22,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
