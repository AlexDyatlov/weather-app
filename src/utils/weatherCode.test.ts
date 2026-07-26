import { getWeatherDescription, getWeatherIcon } from './weatherCode';

describe('getWeatherIcon', () => {
  it('returns the day icon for a known code when isDay is true', () => {
    expect(getWeatherIcon(0, true)).toBe('weather-clear-day');
  });

  it('returns the night icon for a known code when isDay is false', () => {
    expect(getWeatherIcon(0, false)).toBe('weather-clear-night');
  });

  it('falls back to the day icon when a code has no night variant', () => {
    expect(getWeatherIcon(3, false)).toBe('weather-cloudy');
  });

  it('falls back to a default icon for an unknown code', () => {
    expect(getWeatherIcon(9999, true)).toBe('weather-cloudy');
  });
});

describe('getWeatherDescription', () => {
  it('returns the Russian description for a known code', () => {
    expect(getWeatherDescription(61)).toBe('небольшой дождь');
  });

  it('falls back to a default description for an unknown code', () => {
    expect(getWeatherDescription(9999)).toBe('нет данных');
  });
});
