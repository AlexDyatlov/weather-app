import axios from 'axios';

import configFile from '../config.json';

const forecastHttp = axios.create({
  baseURL: configFile.forecastEndpoint
});

const geocodingHttp = axios.create({
  baseURL: configFile.geocodingEndpoint
});

const reverseGeocodingHttp = axios.create({
  baseURL: configFile.reverseGeocodingEndpoint
});

export const forecastHttpService = {
  get: forecastHttp.get
};

export const geocodingHttpService = {
  get: geocodingHttp.get
};

export const reverseGeocodingHttpService = {
  get: reverseGeocodingHttp.get
};
