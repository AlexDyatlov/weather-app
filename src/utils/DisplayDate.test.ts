import { displayDate, displayFullDate } from './displayDate';

const isoDateTime = '2026-07-20T15:30';
const isoDate = '2026-07-20';
const invalidTimestamp = 'invalid-timestamp';

describe('displayFullDate', () => {
  it('should return full date and time for a valid ISO datetime', () => {
    const options: Intl.DateTimeFormatOptions = {
      month: 'long',
      day: 'numeric',
      weekday: 'short',
      hour: 'numeric',
      minute: 'numeric'
    };

    const expectedDate = new Date(isoDateTime).toLocaleString('ru', options);
    expect(displayFullDate(isoDateTime)).toBe(expectedDate);
  });

  it('should handle an invalid timestamp', () => {
    expect(displayFullDate(invalidTimestamp)).toBe('Некорректный timestamp');
  });
});

describe('displayDate', () => {
  it('should return only month, day, weekday for a valid ISO date', () => {
    const options: Intl.DateTimeFormatOptions = {
      month: 'long',
      day: 'numeric',
      weekday: 'short'
    };

    const expectedDate = new Date(`${isoDate}T00:00:00`).toLocaleString('ru', options);
    expect(displayDate(isoDate)).toBe(expectedDate);
  });

  it('should handle an invalid timestamp', () => {
    expect(displayDate(invalidTimestamp)).toBe('Некорректный timestamp');
  });
});
