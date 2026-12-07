import { parseLocalDay, toLocalDateStr } from './date';

/** How long ago something was recorded, in the words shown in the history lists. */
export function formatRecordedAt(iso: string, now: Date = new Date()): string {
  const date = new Date(iso);
  if (!Number.isFinite(date.getTime())) return '日時不明';

  const calendarDay = `${date.getMonth() + 1}/${date.getDate()}`;
  const elapsed = now.getTime() - date.getTime();
  if (elapsed < 0) return calendarDay;

  const minutes = Math.floor(elapsed / 60_000);
  if (minutes < 1) return 'たった今';
  if (minutes < 60) return `${minutes}分前`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}時間前`;
  // From a full day on, count calendar days so the words agree with the calendar.
  const startOfDay = (value: Date) => parseLocalDay(toLocalDateStr(value)).getTime();
  const days = Math.round((startOfDay(now) - startOfDay(date)) / 86_400_000);
  if (days < 7) return `${days}日前`;
  // A bare month and day would read as this year.
  return date.getFullYear() === now.getFullYear() ? calendarDay : `${date.getFullYear()}/${calendarDay}`;
}
