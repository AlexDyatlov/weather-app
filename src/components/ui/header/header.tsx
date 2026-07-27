import { Ref } from 'react';

import { ICity } from '../../../@types/city.interface';
import { ICurrentWeather } from '../../../@types/currentWeather.interface';

import Container from '../../common/container/container';
import Title from '../../common/title/title';
import TextField from '../../common/textField/textField';
import Dropdown from '../../common/dropdown/dropdown';

import Description from '../description/description';
import CurrentWeather from '../currentWeather/currentWeather';

interface HeaderProps {
  city: string;
  onCityChange: (target: { name: string; value: string }) => void;
  onSearchFocus: () => void;
  spinner: boolean;
  inputRef: Ref<HTMLInputElement>;
  location?: ICity[];
  showPopUp: boolean;
  popUpRef: Ref<HTMLDivElement>;
  onSelectCity: (target: ICity) => void;
  data?: ICurrentWeather;
}

const Header = ({
  city,
  onCityChange,
  onSearchFocus,
  spinner,
  inputRef,
  location,
  showPopUp,
  popUpRef,
  onSelectCity,
  data
}: HeaderProps) => {
  return (
    <header>
      <Container>
        <Title className="mb-7 text-3xl font-medium" tag="h1">
          Приложение Погода — онлайн-прогноз
        </Title>
        <Description />
        <div className="relative mb-8 max-w-xl">
          <TextField
            label="Введите название города"
            name="city"
            value={city}
            onChange={onCityChange}
            onFocus={onSearchFocus}
            placeholder="Город"
            ref={inputRef}
            loader={spinner}
          />
          {location && (
            <Dropdown
              show={showPopUp}
              ref={popUpRef}
              options={location}
              onGetPosition={onSelectCity}
            />
          )}
        </div>
        {data && <CurrentWeather {...data} />}
      </Container>
    </header>
  );
};

export default Header;
