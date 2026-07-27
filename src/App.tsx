import { useCallback, useEffect, useRef, useState } from 'react';

import weatherService from './services/weather.service';
import coordinatesService from './services/coordinates.service';
import reverseGeocodingService from './services/reverseGeocoding.service';

import useGeoLocation, { ICoordinates } from './hooks/useGeoLocation';
import useDebounce from './hooks/useDebounce';

import { mapCurrentWeather, mapWeeklyForecast } from './utils/mapForecastResponse';

import { ICity } from './@types/city.interface';
import { IWeekWeather } from './@types/weekWeather.interface';
import { ICurrentWeather } from './@types/currentWeather.interface';

import AccordionItem from './components/common/accordionItem/accordionItem';
import Container from './components/common/container/container';
import Title from './components/common/title/title';
import Header from './components/ui/header/header';
import FullDescriptionWeather from './components/ui/fullDescriptionWeather/fullDescriptionWeather';
import Alert from './components/common/alert/alert';
import AlertMessage from './components/common/alert/alertMessage';

const WEATHER_PARAMS_COMMON =
  '&timezone=auto&forecast_days=7&temperature_unit=celsius&wind_speed_unit=ms' +
  '&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,cloud_cover' +
  '&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,wind_speed_10m_max' +
  '&hourly=temperature_2m,apparent_temperature,relative_humidity_2m,cloud_cover';

function App() {
  const [getCoordinates, setGetCoordinates] = useState<ICoordinates>();
  const [city, setCity] = useState({ city: '' });
  const [data, setData] = useState<ICurrentWeather>();
  const [dataWeek, setDataWeek] = useState<{ daily: IWeekWeather[] }>();
  const [errorData, setErrorData] = useState<string | null>(null);
  const [location, setLocation] = useState<ICity[]>();
  const [selectedCityLabel, setSelectedCityLabel] = useState<Pick<ICity, 'name' | 'country'>>();
  const { coordinates, error } = useGeoLocation({ selectedCoordinates: getCoordinates });
  const [accordion, setAccordion] = useState(0);
  const [showPopUp, setShowPopUp] = useState(false);
  const [spinner, setSpinner] = useState(false);
  const popUpRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const skipSearchRef = useRef(false);
  const searchCity = useDebounce(city.city, 500);
  const coordinatesParams = `?name=${searchCity}&count=5&language=ru&format=json`;
  const weatherParams = `?latitude=${coordinates.lat}&longitude=${coordinates.lon}${WEATHER_PARAMS_COMMON}`;
  const reverseGeocodingParams = `?latitude=${coordinates.lat}&longitude=${coordinates.lon}&localityLanguage=ru`;

  const handleGetCities = useCallback(async () => {
    setSpinner(true);
    const objLocation = await coordinatesService.get(coordinatesParams);
    setLocation(objLocation);
    setSpinner(false);
  }, [coordinatesParams]);

  const handleGetPositionCity = (target: ICity) => {
    skipSearchRef.current = true;
    setGetCoordinates({ lat: target.lat, lon: target.lon });
    setSelectedCityLabel({ name: target.name, country: target.country });
    setCity({ city: target.name });
    setShowPopUp(false);
  };

  const handleToggleAccordion = (index: number) => {
    if (accordion === index) {
      return setAccordion(0);
    }

    return setAccordion(index);
  };

  const handleChange = (target: { name: string; value: string }) => {
    skipSearchRef.current = false;
    setCity((prevState) => ({
      ...prevState,
      [target.name]: target.value
    }));
    setShowPopUp(true);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (coordinates.lat && coordinates.lon) {
          const [raw, cityLabel] = await Promise.all([
            weatherService.get(weatherParams),
            getCoordinates
              ? Promise.resolve(selectedCityLabel)
              : reverseGeocodingService.get(reverseGeocodingParams)
          ]);
          const currentWeather = mapCurrentWeather(raw);

          setData({
            ...currentWeather,
            name: cityLabel?.name ?? '',
            sys: { country: cityLabel?.country ?? '' }
          });
          setDataWeek(mapWeeklyForecast(raw));
        }
      } catch (error) {
        if (error instanceof Error) {
          setErrorData(error.message);
        }
      }
    };

    fetchData();
  }, [coordinates, getCoordinates, weatherParams, reverseGeocodingParams, selectedCityLabel]);

  useEffect(() => {
    if (skipSearchRef.current) {
      skipSearchRef.current = false;
      return;
    }

    if (searchCity) handleGetCities();
  }, [searchCity, handleGetCities]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        popUpRef.current &&
        inputRef.current &&
        !popUpRef.current.contains(e.target as Node) &&
        !inputRef.current.contains(e.target as Node)
      ) {
        setShowPopUp(false);
      }
    };
    document.addEventListener('click', handleClickOutside, true);

    return () => {
      document.removeEventListener('click', handleClickOutside, true);
    };
  }, []);

  if (error) {
    return (
      <Container>
        Ошибка: {error}
        <Alert>
          <AlertMessage type="error" message={error} />
        </Alert>
      </Container>
    );
  }

  if (!coordinates.lat && !coordinates.lon) {
    return (
      <Container>
        <div>Загрузка...</div>
      </Container>
    );
  }

  return (
    <>
      <Header
        city={city.city}
        onCityChange={handleChange}
        onSearchFocus={() => setShowPopUp(true)}
        spinner={spinner}
        inputRef={inputRef}
        location={location}
        showPopUp={showPopUp}
        popUpRef={popUpRef}
        onSelectCity={handleGetPositionCity}
        data={data}
      />
      <main>
        <section>
          <Container>
            <Title className="mb-7 text-2xl font-medium" tag="h2">
              Прогноз погоды на неделю
            </Title>

            {dataWeek && (
              <>
                <ul className="max-w-[700px] border-t border-t-black">
                  {dataWeek.daily.map((item, index) => (
                    <AccordionItem
                      item={item}
                      visible={accordion === index}
                      key={index}
                      onToggle={() => handleToggleAccordion(index)}
                    >
                      <FullDescriptionWeather {...item} />
                    </AccordionItem>
                  ))}
                </ul>
              </>
            )}
            <Alert>
              <AlertMessage type="success" message="Геолокация включена" />
              {errorData && <AlertMessage type="error" message={errorData} />}
            </Alert>
          </Container>
        </section>
      </main>
    </>
  );
}

export default App;
