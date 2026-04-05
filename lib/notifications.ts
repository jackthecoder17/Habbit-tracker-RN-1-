import {
  AndroidImportance,
  SchedulableTriggerInputTypes,
  cancelScheduledNotificationAsync,
  getPermissionsAsync,
  requestPermissionsAsync,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
} from 'expo-notifications';
import { Platform } from 'react-native';

import { todayLocal } from '@/lib/dates';
import type { Habit } from '@/types/habit';

export const REMINDER_NOTIFICATION_ID = 'daily-habit-reminder';

const ANDROID_CHANNEL_ID = 'habits';

let androidChannelReady = false;

async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android' || androidChannelReady) return;
  await setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
    name: 'Habit reminders',
    importance: AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
  });
  androidChannelReady = true;
}

export async function ensureNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const { status: existing } = await getPermissionsAsync();
  if (existing === 'granted') return true;
  const { status } = await requestPermissionsAsync();
  return status === 'granted';
}

function buildReminderBody(habits: Habit[]): string {
  if (habits.length === 0) {
    return 'Add habits in the app and build your streaks.';
  }
  const today = todayLocal();
  const remaining = habits.filter((h) => !h.completedDates.includes(today)).length;
  if (remaining === 0) {
    return "You're all caught up — open the app to see your streaks.";
  }
  if (remaining === 1) {
    return '1 habit left today — check in before the day ends.';
  }
  return `${remaining} habits waiting — tap to log your progress.`;
}

/**
 * Schedules or clears the daily local reminder (iOS / Android). No-op on web.
 */
export async function syncDailyReminder(params: {
  enabled: boolean;
  hour: number;
  minute: number;
  habits: Habit[];
}): Promise<void> {
  if (Platform.OS === 'web') return;

  await cancelScheduledNotificationAsync(REMINDER_NOTIFICATION_ID).catch(() => {});

  if (!params.enabled || params.habits.length === 0) {
    return;
  }

  await ensureAndroidChannel();

  await scheduleNotificationAsync({
    identifier: REMINDER_NOTIFICATION_ID,
    content: {
      title: 'Habit check-in',
      body: buildReminderBody(params.habits),
      sound: true,
    },
    trigger: {
      type: SchedulableTriggerInputTypes.DAILY,
      hour: params.hour,
      minute: params.minute,
      channelId: Platform.OS === 'android' ? ANDROID_CHANNEL_ID : undefined,
    },
  });
}
