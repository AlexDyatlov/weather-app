const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function toLocalDate(timestamp: string) {
  // Строки вида "YYYY-MM-DD" JS парсит как UTC-полночь, из-за чего в поясах западнее
  // UTC дата на экране может сместиться на день назад. Принудительно парсим как локальное время.
  return DATE_ONLY_PATTERN.test(timestamp)
    ? new Date(`${timestamp}T00:00:00`)
    : new Date(timestamp);
}

function isValidTimestamp(timestamp: string) {
  return !isNaN(toLocalDate(timestamp).getTime());
}

export function displayFullDate(timestamp: string) {
  if (!isValidTimestamp(timestamp)) {
    return 'Некорректный timestamp';
  }

  const date = toLocalDate(timestamp);
  const options: Intl.DateTimeFormatOptions = {
    month: 'long',
    day: 'numeric',
    weekday: 'short',
    hour: 'numeric',
    minute: 'numeric'
  };

  return date.toLocaleString('ru', options);
}

export function displayDate(timestamp: string) {
  if (!isValidTimestamp(timestamp)) {
    return 'Некорректный timestamp';
  }

  const date = toLocalDate(timestamp);
  const options: Intl.DateTimeFormatOptions = {
    month: 'long',
    day: 'numeric',
    weekday: 'short'
  };

  return date.toLocaleString('ru', options);
}
