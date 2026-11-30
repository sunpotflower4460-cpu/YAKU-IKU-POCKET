import { formatRecordedAt } from '../relativeTime';

describe('formatRecordedAt', () => {
  const now = new Date(2026, 10, 30, 21, 0, 0);
  const ago = (milliseconds: number) => new Date(now.getTime() - milliseconds).toISOString();
  const minute = 60_000;
  const hour = 60 * minute;
  const day = 24 * hour;

  it.each([
    [30_000, 'たった今'],
    [minute, '1分前'],
    [59 * minute, '59分前'],
    [hour, '1時間前'],
    [23 * hour, '23時間前'],
    [day, '1日前'],
    [6 * day, '6日前'],
    [7 * day, '11/23'],
  ])('describes a record %d ms old as %s', (elapsed, text) => {
    expect(formatRecordedAt(ago(elapsed), now)).toBe(text);
  });

  it('counts calendar days once a full day has passed', () => {
    // Late on the 28th seen on the morning of the 30th is two days ago.
    expect(formatRecordedAt(new Date(2026, 10, 28, 23).toISOString(), new Date(2026, 10, 30, 8))).toBe('2日前');
  });

  it('names the year for records from another year', () => {
    expect(formatRecordedAt(new Date(2025, 11, 1, 12).toISOString(), now)).toBe('2025/12/1');
  });

  it('shows the day for a clock that moved back, and says when the time is unreadable', () => {
    expect(formatRecordedAt(ago(-day), now)).toBe('12/1');
    expect(formatRecordedAt('not a date', now)).toBe('日時不明');
  });
});
