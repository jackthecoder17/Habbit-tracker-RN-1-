import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  DEFAULT_REMINDER_SETTINGS,
  HABITS_SCHEMA_VERSION,
  type HabitsState,
  type Habit,
  type ReminderSettings,
} from '@/types/habit';

const STORAGE_KEY = '@daily-habit/data';

const emptyState: HabitsState = {
  habits: [],
  settings: { ...DEFAULT_REMINDER_SETTINGS },
};

function normalizeSettings(raw: unknown): ReminderSettings {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_REMINDER_SETTINGS };
  const s = raw as Record<string, unknown>;
  return {
    dailyReminderEnabled: Boolean(s.dailyReminderEnabled),
    reminderHour: clampHour(s.reminderHour),
    reminderMinute: clampMinute(s.reminderMinute),
  };
}

function clampHour(v: unknown): number {
  const n = typeof v === 'number' ? v : Number(v);
  if (!Number.isFinite(n)) return DEFAULT_REMINDER_SETTINGS.reminderHour;
  return Math.max(0, Math.min(23, Math.floor(n)));
}

function clampMinute(v: unknown): number {
  const n = typeof v === 'number' ? v : Number(v);
  if (!Number.isFinite(n)) return DEFAULT_REMINDER_SETTINGS.reminderMinute;
  return Math.max(0, Math.min(59, Math.floor(n)));
}

function normalizeHabit(raw: unknown): Habit {
  const h = raw as Record<string, unknown>;
  const notes = h.notesByDate;
  let notesByDate: Record<string, string> = {};
  if (notes && typeof notes === 'object' && !Array.isArray(notes)) {
    notesByDate = Object.fromEntries(
      Object.entries(notes as Record<string, unknown>).map(([k, v]) => [k, String(v ?? '')])
    );
  }
  return {
    id: String(h.id),
    title: String(h.title),
    createdAt: String(h.createdAt),
    completedDates: Array.isArray(h.completedDates) ? h.completedDates.map(String) : [],
    archived: Boolean(h.archived),
    notesByDate,
  };
}

function migrateToV2(habits: Habit[]): Habit[] {
  const active = habits
    .filter((h) => !h.archived)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const archived = habits.filter((h) => h.archived);
  return [...active, ...archived];
}

export async function loadHabitsState(): Promise<HabitsState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState;
    const parsed = JSON.parse(raw) as HabitsState & { schemaVersion?: number };
    if (!parsed || !Array.isArray(parsed.habits)) return emptyState;

    let habits = parsed.habits.map(normalizeHabit);
    const version = parsed.schemaVersion ?? 1;
    if (version < HABITS_SCHEMA_VERSION) {
      habits = migrateToV2(habits);
    }

    return {
      habits,
      settings: normalizeSettings(parsed.settings),
    };
  } catch {
    return emptyState;
  }
}

export async function saveHabitsState(state: HabitsState): Promise<void> {
  const payload = { ...state, schemaVersion: HABITS_SCHEMA_VERSION };
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}
