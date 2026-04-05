import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from 'react';
import { Platform } from 'react-native';

import { loadHabitsState, saveHabitsState } from '@/lib/habitStorage';
import { syncDailyReminder } from '@/lib/notifications';
import { todayLocal } from '@/lib/dates';
import {
  DEFAULT_REMINDER_SETTINGS,
  type Habit,
  type HabitsState,
  type ReminderSettings,
} from '@/types/habit';

type HabitsAction =
  | { type: 'hydrate'; payload: HabitsState }
  | { type: 'add'; title: string }
  | { type: 'toggleToday'; habitId: string }
  | { type: 'delete'; habitId: string }
  | { type: 'updateSettings'; payload: Partial<ReminderSettings> }
  | { type: 'updateTitle'; habitId: string; title: string }
  | { type: 'setArchived'; habitId: string; archived: boolean }
  | { type: 'reorderActive'; payload: Habit[] }
  | { type: 'setDayNote'; habitId: string; date: string; text: string };

const initialState: HabitsState = {
  habits: [],
  settings: { ...DEFAULT_REMINDER_SETTINGS },
};

function habitsReducer(state: HabitsState, action: HabitsAction): HabitsState {
  switch (action.type) {
    case 'hydrate':
      return action.payload;
    case 'add': {
      const title = action.title.trim();
      if (!title) return state;
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
      const habit: Habit = {
        id,
        title,
        createdAt: new Date().toISOString(),
        completedDates: [],
        archived: false,
        notesByDate: {},
      };
      const active = state.habits.filter((h) => !h.archived);
      const archived = state.habits.filter((h) => h.archived);
      return { ...state, habits: [habit, ...active, ...archived] };
    }
    case 'toggleToday': {
      const day = todayLocal();
      return {
        ...state,
        habits: state.habits.map((h) => {
          if (h.id !== action.habitId) return h;
          const set = new Set(h.completedDates);
          const notes = { ...h.notesByDate };
          if (set.has(day)) {
            set.delete(day);
            delete notes[day];
          } else {
            set.add(day);
          }
          return {
            ...h,
            completedDates: Array.from(set).sort(),
            notesByDate: notes,
          };
        }),
      };
    }
    case 'delete':
      return {
        ...state,
        habits: state.habits.filter((h) => h.id !== action.habitId),
      };
    case 'updateSettings':
      return {
        ...state,
        settings: { ...state.settings, ...action.payload },
      };
    case 'updateTitle': {
      const title = action.title.trim();
      if (!title) return state;
      return {
        ...state,
        habits: state.habits.map((h) =>
          h.id === action.habitId ? { ...h, title } : h
        ),
      };
    }
    case 'setArchived': {
      const { habitId, archived } = action;
      const h = state.habits.find((x) => x.id === habitId);
      if (!h) return state;
      const rest = state.habits.filter((x) => x.id !== habitId);
      if (archived) {
        return { ...state, habits: [...rest, { ...h, archived: true }] };
      }
      const act = rest.filter((x) => !x.archived);
      const arc = rest.filter((x) => x.archived);
      return { ...state, habits: [{ ...h, archived: false }, ...act, ...arc] };
    }
    case 'reorderActive':
      return {
        ...state,
        habits: [...action.payload, ...state.habits.filter((h) => h.archived)],
      };
    case 'setDayNote': {
      const { habitId, date, text } = action;
      const trimmed = text.trim();
      return {
        ...state,
        habits: state.habits.map((h) => {
          if (h.id !== habitId) return h;
          const notes = { ...h.notesByDate };
          if (!trimmed) delete notes[date];
          else notes[date] = trimmed;
          return { ...h, notesByDate: notes };
        }),
      };
    }
    default:
      return state;
  }
}

type HabitsContextValue = {
  habits: Habit[];
  settings: ReminderSettings;
  ready: boolean;
  addHabit: (title: string) => void;
  toggleToday: (habitId: string) => void;
  deleteHabit: (habitId: string) => void;
  updateReminderSettings: (patch: Partial<ReminderSettings>) => void;
  updateHabitTitle: (habitId: string, title: string) => void;
  setHabitArchived: (habitId: string, archived: boolean) => void;
  reorderActiveHabits: (ordered: Habit[]) => void;
  setDayNote: (habitId: string, date: string, text: string) => void;
};

const HabitsContext = createContext<HabitsContextValue | null>(null);

export function HabitsProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(habitsReducer, initialState);
  const [ready, setReady] = React.useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const loaded = await loadHabitsState();
      if (!cancelled) {
        dispatch({ type: 'hydrate', payload: loaded });
        setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    saveHabitsState(state).catch(() => {});
  }, [state, ready]);

  useEffect(() => {
    if (!ready || Platform.OS === 'web') return;
    syncDailyReminder({
      enabled: state.settings.dailyReminderEnabled,
      hour: state.settings.reminderHour,
      minute: state.settings.reminderMinute,
      habits: state.habits.filter((h) => !h.archived),
    }).catch(() => {});
  }, [ready, state.settings, state.habits]);

  const addHabit = useCallback((title: string) => {
    dispatch({ type: 'add', title });
  }, []);

  const toggleToday = useCallback((habitId: string) => {
    dispatch({ type: 'toggleToday', habitId });
  }, []);

  const deleteHabit = useCallback((habitId: string) => {
    dispatch({ type: 'delete', habitId });
  }, []);

  const updateReminderSettings = useCallback((patch: Partial<ReminderSettings>) => {
    dispatch({ type: 'updateSettings', payload: patch });
  }, []);

  const updateHabitTitle = useCallback((habitId: string, title: string) => {
    dispatch({ type: 'updateTitle', habitId, title });
  }, []);

  const setHabitArchived = useCallback((habitId: string, archived: boolean) => {
    dispatch({ type: 'setArchived', habitId, archived });
  }, []);

  const reorderActiveHabits = useCallback((ordered: Habit[]) => {
    dispatch({ type: 'reorderActive', payload: ordered });
  }, []);

  const setDayNote = useCallback((habitId: string, date: string, text: string) => {
    dispatch({ type: 'setDayNote', habitId, date, text });
  }, []);

  const value = useMemo<HabitsContextValue>(
    () => ({
      habits: state.habits,
      settings: state.settings,
      ready,
      addHabit,
      toggleToday,
      deleteHabit,
      updateReminderSettings,
      updateHabitTitle,
      setHabitArchived,
      reorderActiveHabits,
      setDayNote,
    }),
    [
      state.habits,
      state.settings,
      ready,
      addHabit,
      toggleToday,
      deleteHabit,
      updateReminderSettings,
      updateHabitTitle,
      setHabitArchived,
      reorderActiveHabits,
      setDayNote,
    ]
  );

  return <HabitsContext.Provider value={value}>{children}</HabitsContext.Provider>;
}

export function useHabits(): HabitsContextValue {
  const ctx = useContext(HabitsContext);
  if (!ctx) {
    throw new Error('useHabits must be used within HabitsProvider');
  }
  return ctx;
}
