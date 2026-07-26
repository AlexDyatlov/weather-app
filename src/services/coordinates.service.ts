import { geocodingHttpService } from './http.service';

import { ICity } from '../@types/city.interface';

interface IOpenMeteoGeocodingResult {
  name: string;
  latitude: number;
  longitude: number;
  country_code: string;
}

const coordinatesEndpoint = 'v1/search';

const coordinatesService = {
  get: async (payload: string): Promise<ICity[]> => {
    const { data } = await geocodingHttpService.get(coordinatesEndpoint + payload);
    const results: IOpenMeteoGeocodingResult[] = data.results ?? [];

    return results.map((result) => ({
      name: result.name,
      country: result.country_code,
      lat: result.latitude,
      lon: result.longitude
    }));
  }
};

export default coordinatesService;
