import DateTimePicker from '@react-native-community/datetimepicker';
import * as Haptics from 'expo-haptics';
import { useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Switch,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useHabits } from '@/context/HabitsContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ensureNotificationPermissions } from '@/lib/notifications';

export function ReminderSettingsCard() {
  const { settings, updateReminderSettings } = useHabits();
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];

  const [iosPickerOpen, setIosPickerOpen] = useState(false);
  const [androidPickerOpen, setAndroidPickerOpen] = useState(false);
  const [tempDate, setTempDate] = useState(() => timeToDate(settings.reminderHour, settings.reminderMinute));

  const timeLabel = useMemo(
    () =>
      new Date(2000, 0, 1, settings.reminderHour, settings.reminderMinute).toLocaleTimeString(undefined, {
        hour: 'numeric',
        minute: '2-digit',
      }),
    [settings.reminderHour, settings.reminderMinute]
  );

  const openPicker = () => {
    setTempDate(timeToDate(settings.reminderHour, settings.reminderMinute));
    if (Platform.OS === 'ios') {
      setIosPickerOpen(true);
    } else {
      setAndroidPickerOpen(true);
    }
    Haptics.selectionAsync();
  };

  const onToggleEnabled = async (value: boolean) => {
    if (value) {
      const ok = await ensureNotificationPermissions();
      if (!ok) {
        Alert.alert(
          'Notifications disabled',
          'Turn on notifications for this app in system Settings to get daily reminders.'
        );
        return;
      }
    }
    updateReminderSettings({ dailyReminderEnabled: value });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const applyTime = (d: Date) => {
    updateReminderSettings({
      reminderHour: d.getHours(),
      reminderMinute: d.getMinutes(),
    });
  };

  const onAndroidTimeChange = (_: unknown, selected?: Date) => {
    setAndroidPickerOpen(Platform.OS === 'ios');
    if (selected) {
      applyTime(selected);
    }
  };

  const onIosTimeChange = (_: unknown, selected?: Date) => {
    if (selected) setTempDate(selected);
  };

  const confirmIosTime = () => {
    applyTime(tempDate);
    setIosPickerOpen(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  if (Platform.OS === 'web') {
    return (
      <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }]}>
        <ThemedText type="subtitle" style={styles.cardTitle}>
          Daily reminder
        </ThemedText>
        <ThemedText style={[styles.hint, { color: c.textSecondary }]}>
          Install the iOS or Android app for local daily reminders. Web preview doesn&apos;t support
          scheduled notifications.
        </ThemedText>
      </View>
    );
  }

  return (
    <>
      <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }]}>
        <ThemedText type="subtitle" style={styles.cardTitle}>
          Daily reminder
        </ThemedText>
        <ThemedText style={[styles.hint, { color: c.textSecondary }]}>
          Local notification at the same time each day. Message updates based on how many habits you
          still owe today.
        </ThemedText>

        <View style={styles.row}>
          <ThemedText style={[styles.rowLabel, { color: c.text }]}>Enable</ThemedText>
          <Switch
            value={settings.dailyReminderEnabled}
            onValueChange={onToggleEnabled}
            trackColor={{ false: c.cardMuted, true: `${c.tint}99` }}
            thumbColor={settings.dailyReminderEnabled ? c.tint : '#f0f0f0'}
            ios_backgroundColor={c.cardMuted}
          />
        </View>

        <Pressable
          onPress={openPicker}
          disabled={!settings.dailyReminderEnabled}
          style={({ pressed }) => [
            styles.timeButton,
            {
              borderColor: c.border,
              backgroundColor: c.cardMuted,
              opacity: settings.dailyReminderEnabled ? (pressed ? 0.85 : 1) : 0.45,
            },
          ]}>
          <ThemedText style={[styles.timeLabel, { color: c.textSecondary }]}>Time</ThemedText>
          <ThemedText type="defaultSemiBold">{timeLabel}</ThemedText>
        </Pressable>
      </View>

      {Platform.OS === 'android' && androidPickerOpen ? (
        <DateTimePicker
          value={timeToDate(settings.reminderHour, settings.reminderMinute)}
          mode="time"
          display="default"
          onChange={onAndroidTimeChange}
        />
      ) : null}

      <Modal visible={iosPickerOpen} animationType="slide" transparent>
        <Pressable style={styles.modalBackdrop} onPress={() => setIosPickerOpen(false)}>
          <View style={[styles.modalSheet, { backgroundColor: c.card }]}>
            <DateTimePicker
              value={tempDate}
              mode="time"
              display="spinner"
              onChange={onIosTimeChange}
              themeVariant={scheme === 'dark' ? 'dark' : 'light'}
            />
            <Pressable
              onPress={confirmIosTime}
              style={({ pressed }) => [styles.doneBtn, { opacity: pressed ? 0.85 : 1 }]}>
              <ThemedText type="defaultSemiBold" style={{ color: c.tint }}>
                Done
              </ThemedText>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

function timeToDate(hour: number, minute: number): Date {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  return d;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
    marginBottom: 20,
    gap: 12,
  },
  cardTitle: {
    marginBottom: 0,
  },
  hint: {
    lineHeight: 20,
    fontSize: 14,
    marginBottom: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowLabel: {
    fontSize: 16,
  },
  timeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  timeLabel: {
    fontSize: 16,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  modalSheet: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingBottom: 28,
    paddingTop: 8,
  },
  doneBtn: {
    alignItems: 'center',
    paddingVertical: 14,
  },
});
