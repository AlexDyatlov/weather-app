import { IconName } from '../@types/icons';

interface IWeatherCodeInfo {
  description: string;
  icon: IconName;
  nightIcon?: IconName;
}

const weatherCodeTable: Record<number, IWeatherCodeInfo> = {
  0: { description: 'ясно', icon: 'weather-clear-day', nightIcon: 'weather-clear-night' },
  1: {
    description: 'малооблачно',
    icon: 'weather-partly-cloudy-day',
    nightIcon: 'weather-partly-cloudy-night'
  },
  2: {
    description: 'переменная облачность',
    icon: 'weather-partly-cloudy-day',
    nightIcon: 'weather-partly-cloudy-night'
  },
  3: { description: 'пасмурно', icon: 'weather-cloudy' },
  45: { description: 'туман', icon: 'weather-fog' },
  48: { description: 'туман с изморозью', icon: 'weather-fog' },
  51: { description: 'лёгкая морось', icon: 'weather-drizzle' },
  53: { description: 'морось', icon: 'weather-drizzle' },
  55: { description: 'сильная морось', icon: 'weather-drizzle' },
  56: { description: 'лёгкая ледяная морось', icon: 'weather-drizzle' },
  57: { description: 'ледяная морось', icon: 'weather-drizzle' },
  61: { description: 'небольшой дождь', icon: 'weather-rain' },
  63: { description: 'дождь', icon: 'weather-rain' },
  65: { description: 'сильный дождь', icon: 'weather-rain' },
  66: { description: 'лёгкий ледяной дождь', icon: 'weather-rain' },
  67: { description: 'ледяной дождь', icon: 'weather-rain' },
  71: { description: 'небольшой снег', icon: 'weather-snow' },
  73: { description: 'снег', icon: 'weather-snow' },
  75: { description: 'сильный снег', icon: 'weather-snow' },
  77: { description: 'снежная крупа', icon: 'weather-snow' },
  80: { description: 'кратковременный дождь', icon: 'weather-rain' },
  81: { description: 'ливень', icon: 'weather-rain' },
  82: { description: 'сильный ливень', icon: 'weather-rain' },
  85: { description: 'снегопад', icon: 'weather-snow' },
  86: { description: 'сильный снегопад', icon: 'weather-snow' },
  95: { description: 'гроза', icon: 'weather-thunderstorm' },
  96: { description: 'гроза с градом', icon: 'weather-thunderstorm' },
  99: { description: 'сильная гроза с градом', icon: 'weather-thunderstorm' }
};

const fallbackWeatherCodeInfo: IWeatherCodeInfo = {
  description: 'нет данных',
  icon: 'weather-cloudy'
};

function getWeatherCodeInfo(code: number): IWeatherCodeInfo {
  return weatherCodeTable[code] ?? fallbackWeatherCodeInfo;
}

export function getWeatherIcon(code: number, isDay: boolean): IconName {
  const info = getWeatherCodeInfo(code);
  return (!isDay && info.nightIcon) || info.icon;
}

export function getWeatherDescription(code: number): string {
  return getWeatherCodeInfo(code).description;
}
