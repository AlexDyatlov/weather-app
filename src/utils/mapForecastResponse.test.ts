import {
  mapCurrentWeather,
  mapWeeklyForecast,
  IOpenMeteoForecastResponse
} from './mapForecastResponse';

const hours = Array.from({ length: 24 }, (_, hour) => hour);
const paddedHour = (hour: number) => String(hour).padStart(2, '0');

const raw: IOpenMeteoForecastResponse = {
  current: {
    time: '2026-07-20T14:00',
    temperature_2m: 25,
    relative_humidity_2m: 55,
    apparent_temperature: 26,
    is_day: 1,
    weather_code: 0,
    cloud_cover: 10
  },
  daily: {
    time: ['2026-07-20'],
    weather_code: [61],
    temperature_2m_max: [28],
    temperature_2m_min: [15],
    apparent_temperature_max: [29],
    apparent_temperature_min: [14],
    wind_speed_10m_max: [5.5]
  },
  hourly: {
    time: hours.map((hour) => `2026-07-20T${paddedHour(hour)}:00`),
    temperature_2m: hours.map((hour) => hour),
    apparent_temperature: hours.map((hour) => hour + 0.5),
    relative_humidity_2m: hours.map(() => 50),
    cloud_cover: hours.map(() => 20)
  }
};

describe('mapCurrentWeather', () => {
  it('maps the Open-Meteo current block to ICurrentWeather', () => {
    expect(mapCurrentWeather(raw)).toEqual({
      dt: '2026-07-20T14:00',
      name: '',
      sys: { country: '' },
      weather: [{ description: 'ясно', icon: 'weather-clear-day' }],
      clouds: { all: 10 },
      main: { humidity: 55, temp: 25 }
    });
  });
});

describe('mapWeeklyForecast', () => {
  it('aggregates hourly values into morn/day/eve/night per day', () => {
    const { daily } = mapWeeklyForecast(raw);

    expect(daily).toHaveLength(1);
    expect(daily[0]).toEqual({
      dt: '2026-07-20',
      clouds: 20,
      humidity: 50,
      temp: { min: 15, max: 28, morn: 6, day: 13, eve: 19, night: 1 },
      feels_like: { min: 14, max: 29, morn: 6.5, day: 13.5, eve: 19.5, night: 1.5 },
      weather: [{ description: 'небольшой дождь', icon: 'weather-rain' }],
      wind_speed: 5.5
    });
  });
});
