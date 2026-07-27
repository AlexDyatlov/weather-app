import { useEffect, useState } from 'react';

export interface ICoordinates {
  lat: null | number;
  lon: null | number;
}

interface IUseGeoLocationOptions {
  selectedCoordinates?: ICoordinates;
}

const DEFAULT_COORDINATES: ICoordinates = { lat: null, lon: null };

export default function useGeoLocation({
  selectedCoordinates = DEFAULT_COORDINATES
}: IUseGeoLocationOptions) {
  const [geoCoordinates, setGeoCoordinates] = useState<ICoordinates>(DEFAULT_COORDINATES);
  const [error, setError] = useState<string | null>(null);
  const geolocationAPI = navigator.geolocation;

  useEffect(() => {
    if (!geolocationAPI) {
      setError('API геолокации не поддерживается в вашем браузере!');
      return;
    }

    function handleSuccess(position: GeolocationPosition) {
      const { latitude, longitude } = position.coords;
      setGeoCoordinates({ lat: latitude, lon: longitude });
    }

    function handleError(error: GeolocationPositionError) {
      setError(error.message);
    }

    geolocationAPI.getCurrentPosition(handleSuccess, handleError);
  }, [geolocationAPI]);

  const coordinates =
    selectedCoordinates.lat !== null && selectedCoordinates.lon !== null
      ? selectedCoordinates
      : geoCoordinates;

  return { coordinates, error };
}
