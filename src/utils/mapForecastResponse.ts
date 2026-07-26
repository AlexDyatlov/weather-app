import { getWeatherDescription, getWeatherIcon } from './weatherCode';

import { ICurrentWeather } from '../@types/currentWeather.interface';
import { IWeekWeather } from '../@types/weekWeather.interface';

interface IOpenMeteoCurrent {
  time: string;
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  is_day: number;
  weather_code: number;
  cloud_cover: number;
}

interface IOpenMeteoDaily {
  time: string[];
  weather_code: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  apparent_temperature_max: number[];
  apparent_temperature_min: number[];
  wind_speed_10m_max: number[];
}

interface IOpenMeteoHourly {
  time: string[];
  temperature_2m: number[];
  apparent_temperature: number[];
  relative_humidity_2m: number[];
  cloud_cover: number[];
}

export interface IOpenMeteoForecastResponse {
  current: IOpenMeteoCurrent;
  daily: IOpenMeteoDaily;
  hourly: IOpenMeteoHourly;
}

const DAY_PART_HOURS = { morn: 6, day: 13, eve: 19, night: 1 } as const;

export function mapCurrentWeather(raw: IOpenMeteoForecastResponse): ICurrentWeather {
  const { current } = raw;

  return {
    dt: current.time,
    name: '',
    sys: { country: '' },
    weather: [
      {
        description: getWeatherDescription(current.weather_code),
        icon: getWeatherIcon(current.weather_code, current.is_day === 1)
      }
    ],
    clouds: { all: Math.round(current.cloud_cover) },
    main: { humidity: Math.round(current.relative_humidity_2m), temp: current.temperature_2m }
  };
}

function average(values: number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function buildHourlyIndexByTime(hourly: IOpenMeteoHourly): Map<string, number> {
  const indexByTime = new Map<string, number>();
  hourly.time.forEach((time, index) => indexByTime.set(time, index));
  return indexByTime;
}

function buildHourlyIndicesByDate(hourly: IOpenMeteoHourly): Map<string, number[]> {
  const indicesByDate = new Map<string, number[]>();

  hourly.time.forEach((time, index) => {
    const date = time.slice(0, 10);
    const indices = indicesByDate.get(date) ?? [];
    indices.push(index);
    indicesByDate.set(date, indices);
  });

  return indicesByDate;
}

function pickDayPartValues(
  date: string,
  indexByTime: Map<string, number>,
  values: number[]
): { morn: number; day: number; eve: number; night: number } {
  const valueAt = (hour: number) => {
    const paddedHour = String(hour).padStart(2, '0');
    const index = indexByTime.get(`${date}T${paddedHour}:00`);
    return index !== undefined ? values[index] : 0;
  };

  return {
    morn: valueAt(DAY_PART_HOURS.morn),
    day: valueAt(DAY_PART_HOURS.day),
    eve: valueAt(DAY_PART_HOURS.eve),
    night: valueAt(DAY_PART_HOURS.night)
  };
}

export function mapWeeklyForecast(raw: IOpenMeteoForecastResponse): { daily: IWeekWeather[] } {
  const { daily, hourly } = raw;
  const indexByTime = buildHourlyIndexByTime(hourly);
  const indicesByDate = buildHourlyIndicesByDate(hourly);

  const dailyWeather = daily.time.map((date, dayIndex) => {
    const hourlyIndices = indicesByDate.get(date) ?? [];
    const temp = pickDayPartValues(date, indexByTime, hourly.temperature_2m);
    const feelsLike = pickDayPartValues(date, indexByTime, hourly.apparent_temperature);
    const weatherCode = daily.weather_code[dayIndex];

    const weekWeather: IWeekWeather = {
      dt: date,
      clouds: Math.round(
        average(hourlyIndices.map((index) => hourly.cloud_cover[index]))
      ),
      humidity: Math.round(
        average(hourlyIndices.map((index) => hourly.relative_humidity_2m[index]))
      ),
      temp: {
        min: daily.temperature_2m_min[dayIndex],
        max: daily.temperature_2m_max[dayIndex],
        ...temp
      },
      feels_like: {
        min: daily.apparent_temperature_min[dayIndex],
        max: daily.apparent_temperature_max[dayIndex],
        ...feelsLike
      },
      weather: [
        {
          description: getWeatherDescription(weatherCode),
          icon: getWeatherIcon(weatherCode, true)
        }
      ],
      wind_speed: daily.wind_speed_10m_max[dayIndex]
    };

    return weekWeather;
  });

  return { daily: dailyWeather };
}
