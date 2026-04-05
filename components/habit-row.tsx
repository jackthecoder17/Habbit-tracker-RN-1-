import { Ionicons } from '@expo/vector-icons';
import { Platform, Pressable, StyleSheet, Switch, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { todayLocal } from '@/lib/dates';
import { computeStreak } from '@/lib/streak';
import type { Habit } from '@/types/habit';

type Props = {
  habit: Habit;
  onToggleToday: () => void;
  onDelete: () => void;
  onEdit: () => void;
  onNote: () => void;
  drag?: () => void;
};

export function HabitRow({ habit, onToggleToday, onDelete, onEdit, onNote, drag }: Props) {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const day = todayLocal();
  const doneToday = habit.completedDates.includes(day);
  const streak = computeStreak(habit.completedDates);
  const noteToday = habit.notesByDate[day];

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: c.card,
          borderColor: doneToday ? `${c.tint}55` : c.border,
        },
        scheme === 'light' ? styles.shadowLight : styles.shadowDark,
      ]}>
      <View style={styles.topRow}>
        {drag ? (
          <Pressable
            onLongPress={drag}
            delayLongPress={180}
            style={({ pressed }) => [styles.grip, { opacity: pressed ? 0.6 : 1 }]}
            accessibilityLabel="Reorder habit">
            <Ionicons name="reorder-three" size={22} color={c.textSecondary} />
          </Pressable>
        ) : null}
        <View style={styles.titleBlock}>
          <View
            style={[
              styles.statusDot,
              {
                backgroundColor: doneToday ? c.tint : 'transparent',
                borderColor: doneToday ? c.tint : c.border,
              },
            ]}>
            {doneToday ? (
              <Ionicons
                name="checkmark"
                size={16}
                color={scheme === 'dark' ? '#0C0F0E' : '#fff'}
                style={{ fontWeight: 'bold' }}
              />
            ) : null}
          </View>
          <ThemedText
            type="defaultSemiBold"
            style={[styles.title, doneToday && styles.titleDone]}
            numberOfLines={2}>
            {habit.title}
          </ThemedText>
        </View>
        <View style={styles.actions}>
          <Pressable
            onPress={onEdit}
            hitSlop={10}
            style={({ pressed }) => [
              styles.iconBtn,
              { backgroundColor: c.cardMuted, opacity: pressed ? 0.75 : 1 },
            ]}
            accessibilityLabel={`Edit ${habit.title}`}>
            <Ionicons name="pencil" size={17} color={c.icon} />
          </Pressable>
          <Pressable
            onPress={onDelete}
            hitSlop={10}
            style={({ pressed }) => [
              styles.iconBtn,
              { backgroundColor: c.cardMuted, opacity: pressed ? 0.75 : 1 },
            ]}
            accessibilityLabel={`Delete ${habit.title}`}>
            <Ionicons name="trash-outline" size={18} color={c.icon} />
          </Pressable>
        </View>
      </View>

      <View style={styles.bottomRow}>
        <View style={[styles.streakPill, { backgroundColor: c.streakMuted }]}>
          <Ionicons name="flame" size={16} color={c.streak} />
          <ThemedText type="defaultSemiBold" style={[styles.streakNum, { color: c.streak }]}>
            {streak}
          </ThemedText>
          <ThemedText style={[styles.streakLabel, { color: c.textSecondary }]}>streak</ThemedText>
        </View>
        <View style={styles.toggleRow}>
          <ThemedText style={[styles.todayLabel, { color: c.textSecondary }]}>Today</ThemedText>
          <Switch
            value={doneToday}
            onValueChange={onToggleToday}
            trackColor={{ false: c.cardMuted, true: `${c.tint}66` }}
            thumbColor={doneToday ? c.tint : '#f0f0f0'}
            ios_backgroundColor={c.cardMuted}
          />
        </View>
      </View>

      {doneToday ? (
        <Pressable
          onPress={onNote}
          style={({ pressed }) => [
            styles.noteRow,
            { backgroundColor: c.cardMuted, opacity: pressed ? 0.92 : 1 },
          ]}>
          <Ionicons name="document-text-outline" size={16} color={c.tint} />
          <ThemedText
            style={[styles.noteText, { color: noteToday ? c.text : c.textSecondary }]}
            numberOfLines={noteToday ? 2 : 1}>
            {noteToday || 'Add a note for today…'}
          </ThemedText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  shadowLight: Platform.select({
    ios: {
      shadowColor: '#1A1D1C',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.07,
      shadowRadius: 12,
    },
    android: { elevation: 3 },
    default: {},
  }),
  shadowDark: Platform.select({
    ios: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.35,
      shadowRadius: 10,
    },
    android: { elevation: 4 },
    default: {},
  }),
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 14,
  },
  grip: {
    paddingVertical: 4,
    paddingRight: 2,
    marginTop: 2,
  },
  titleBlock: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  actions: {
    flexDirection: 'row',
    gap: 6,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    marginTop: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    fontSize: 17,
    lineHeight: 24,
  },
  titleDone: {
    opacity: 0.88,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  streakNum: {
    fontSize: 17,
    letterSpacing: -0.3,
  },
  streakLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  todayLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  noteRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginTop: 12,
    padding: 10,
    borderRadius: 10,
  },
  noteText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
});
