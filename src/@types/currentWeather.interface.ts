import { IconName } from './icons';

export interface IWeather {
  description: string;
  icon: IconName;
}

export interface ICurrentWeather {
  dt: string;
  name: string;
  sys: { country: string };
  weather: IWeather[];
  clouds: { all: number };
  main: { humidity: number; temp: number };
}
