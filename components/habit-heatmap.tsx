import { ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { addDays, formatLocalDate, startOfWeekMonday } from '@/lib/dates';
import { heatmapDayLabels } from '@/lib/heatmap-utils';

const NUM_WEEKS = 14;

function buildWeekColumns(numWeeks: number): string[][] {
  const thisMonday = startOfWeekMonday(new Date());
  const oldestMonday = new Date(thisMonday);
  oldestMonday.setDate(thisMonday.getDate() - (numWeeks - 1) * 7);
  const oldestYmd = formatLocalDate(oldestMonday);
  const cols: string[][] = [];
  for (let w = 0; w < numWeeks; w++) {
    const mon = addDays(oldestYmd, w * 7);
    const week: string[] = [];
    for (let d = 0; d < 7; d++) {
      week.push(addDays(mon, d));
    }
    cols.push(week);
  }
  return cols;
}

type Props = {
  completedDates: string[];
};

export function HabitHeatmap({ completedDates }: Props) {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const done = new Set(completedDates);
  const cols = buildWeekColumns(NUM_WEEKS);
  const labels = heatmapDayLabels();

  return (
    <View style={styles.wrap}>
      <View style={styles.labelCol}>
        {labels.map((label, i) => (
          <ThemedText key={`${label}-${i}`} style={[styles.dayLabel, { color: c.textSecondary }]}>
            {label}
          </ThemedText>
        ))}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {cols.map((week, wi) => (
          <View key={wi} style={[styles.weekCol, { gap: 3 }]}>
            {week.map((ymd) => {
              const filled = done.has(ymd);
              return (
                <View
                  key={ymd}
                  style={[
                    styles.cell,
                    {
                      backgroundColor: filled ? c.tint : c.cardMuted,
                      borderColor: filled ? c.tint : c.border,
                    },
                  ]}
                />
              );
            })}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const CELL = 11;

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  labelCol: {
    justifyContent: 'space-between',
    paddingVertical: 1,
    marginRight: 8,
    minHeight: 7 * CELL + 6 * 3,
  },
  dayLabel: {
    fontSize: 10,
    fontWeight: '600',
    lineHeight: CELL,
    width: 12,
    textAlign: 'center',
  },
  scroll: {
    flexDirection: 'row',
    gap: 3,
    paddingBottom: 4,
  },
  weekCol: {
    flexDirection: 'column',
  },
  cell: {
    width: CELL,
    height: CELL,
    borderRadius: 3,
    borderWidth: 1,
  },
});
