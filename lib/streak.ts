import { addDays, todayLocal } from './dates';

/**
 * Current streak: consecutive local calendar days ending at today or yesterday
 * (if today not done yet but chain is active).
 */
export function computeStreak(completedDates: string[]): number {
  const set = new Set(completedDates);
  const today = todayLocal();
  const yesterday = addDays(today, -1);

  let start: string;
  if (set.has(today)) {
    start = today;
  } else if (set.has(yesterday)) {
    start = yesterday;
  } else {
    return 0;
  }

  let streak = 0;
  let cursor = start;
  while (set.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}
