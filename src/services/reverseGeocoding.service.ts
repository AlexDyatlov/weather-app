import { reverseGeocodingHttpService } from './http.service';

interface IBigDataCloudReverseGeocode {
  city: string;
  countryCode: string;
}

const reverseGeocodingEndpoint = 'data/reverse-geocode-client';

const reverseGeocodingService = {
  get: async (payload: string): Promise<{ name: string; country: string }> => {
    const { data }: { data: IBigDataCloudReverseGeocode } = await reverseGeocodingHttpService.get(
      reverseGeocodingEndpoint + payload
    );

    return { name: data.city, country: data.countryCode };
  }
};

export default reverseGeocodingService;
