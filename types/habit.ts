export type Habit = {
  id: string;
  title: string;
  createdAt: string;
  completedDates: string[];
  /** When true, hidden from main list; stored at end of habits array */
  archived: boolean;
  /** Optional reflection per local calendar day (YYYY-MM-DD) */
  notesByDate: Record<string, string>;
};

export type ReminderSettings = {
  dailyReminderEnabled: boolean;
  reminderHour: number;
  reminderMinute: number;
};

export const DEFAULT_REMINDER_SETTINGS: ReminderSettings = {
  dailyReminderEnabled: false,
  reminderHour: 9,
  reminderMinute: 0,
};

export const HABITS_SCHEMA_VERSION = 2;

export type HabitsState = {
  habits: Habit[];
  settings: ReminderSettings;
};
