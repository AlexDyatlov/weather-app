import { forecastHttpService } from './http.service';

const weatherEndpoint = 'v1/forecast';

const weatherService = {
  get: async (payload: string) => {
    const { data } = await forecastHttpService.get(weatherEndpoint + payload);
    return data;
  }
};

export default weatherService;
