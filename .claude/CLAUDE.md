# CLAUDE.md

Этот файл содержит инструкции для Claude Code (claude.ai/code) при работе с кодом в данном репозитории.

## Обзор проекта

Приложение прогноза погоды на React + TypeScript (Vite), использующее API Open-Meteo. Пользователь ищет город (или использует геолокацию браузера) и видит текущую погоду, а также аккордеон с прогнозом на 7 дней вперёд. Текст интерфейса и сообщения об ошибках — на русском языке.

## Команды

Пакетный менеджер — Yarn (в репозитории есть yarn.lock).

- `yarn` — установка зависимостей
- `yarn start` — запуск dev-сервера (Vite, порт берётся из переменной окружения `VITE_PORT`, по умолчанию 8080)
- `yarn build` — проверка типов (`tsc`), затем production-сборка
- `yarn lint` — ESLint по каталогу `src` (файлы `.ts`/`.tsx`), предупреждения не допускаются (`--max-warnings 0`)
- `yarn format` — форматирование Prettier по всем файлам `.ts`/`.tsx`
- `yarn test` — запуск тестов Jest
- `yarn test <pattern>` — запуск одного тестового файла/набора, например `yarn test textField` или `yarn test -t "test name"`

Docker (dev-режим, дублирует команды yarn выше внутри контейнера):
- `docker compose build`
- `docker compose run --rm node yarn`
- `docker compose up`
- `docker compose run --rm node yarn lint|format|test`

### Настройка окружения

Скопировать `.env.example` в `.env`. API-ключ не требуется — Open-Meteo бесплатен и не запрашивает регистрацию. В `.env.example` заданы `EXPOSE_PORT`/`VITE_PORT`, используемые Docker'ом.

## Архитектура

**Поток данных централизован в `src/App.tsx`.** Библиотека управления состоянием и роутер отсутствуют — всё состояние верхнего уровня (текст поиска, координаты, текущая погода, прогноз на неделю, состояние выпадающего списка/аккордеона, ошибки) хранится в `App.tsx` через `useState`/`useEffect`/`useRef` и передаётся вниз через пропсы. При изменении потока данных в первую очередь нужно смотреть в `App.tsx`.

**Сервисы (`src/services/`)** — тонкие асинхронные обёртки над Axios:
- `http.service.ts` создаёт три экземпляра Axios с `baseURL` из `src/config.json` — по одному на каждый домен Open-Meteo/BigDataCloud (`forecastHttpService`, `geocodingHttpService`, `reverseGeocodingHttpService`); единого `baseURL`, как раньше у OWM, больше нет.
- `weather.service.ts` — один запрос к `v1/forecast` (Open-Meteo), который отдаёт текущую погоду и прогноз на 7 дней (`current`+`hourly`+`daily`) за один HTTP-вызов; отдельного сервиса для недельного прогноза больше нет.
- `coordinates.service.ts` — геокодинг города по имени (`v1/search`), мапит ответ Open-Meteo (`results[]`, `latitude/longitude`, `country_code`) в существующий формат `ICity` (`lat/lon`, `country`).
- `reverseGeocoding.service.ts` — обратное геокодирование координат в имя города/страны через BigDataCloud (нужно, т.к. у Open-Meteo `v1/forecast` не возвращает имя города для введённых координат); вызывается в `App.tsx` только при автогеолокации, не при ручном выборе из `Dropdown`.
- Каждый сервис предоставляет метод `get(payload)`, который добавляет query-строку, собранную вызывающим кодом. Query-строки (без ключей — Open-Meteo и BigDataCloud бесплатны и keyless) собираются вручную в `App.tsx`, а не внутри сервисов.
- `src/utils/mapForecastResponse.ts` преобразует сырой ответ `v1/forecast` в типы `ICurrentWeather`/`IWeekWeather`, включая агрегацию часовых данных (`hourly`) в утро/день/вечер/ночь для каждого дня. `src/utils/weatherCode.ts` мапит числовой WMO `weather_code` в русское описание и имя SVG-иконки из `public/sprite.svg`.

**Кастомные хуки (`src/hooks/`)**:
- `useGeoLocation` оборачивает Geolocation API браузера, возвращает `{ coordinates, error }` и принимает `selectedCoordinates`, чтобы ручной выбор города пользователем мог переопределить местоположение устройства.
- `useDebounce` добавляет задержку (debounce, 500 мс) для поля поиска города перед запросом координат.

**Компоненты (`src/components/`)** разделены на два уровня:
- `common/` — универсальные, переиспользуемые презентационные UI-примитивы (Container, Title, TextField, Dropdown, Alert/AlertMessage, AccordionItem, SvgIcon).
- `ui/` — компоненты отображения погоды, специфичные для предметной области (CurrentWeather, Description, FullDescriptionWeather), которые напрямую используют форму данных API погоды.

**Типы (`src/@types/`)** (`ICity`, `ICurrentWeather`, `IWeekWeather`, `ITemperature`) описывают внутреннюю форму данных приложения, используемую компонентами; сырой ответ Open-Meteo в них не совпадает напрямую и приводится к этой форме в `mapForecastResponse.ts`/сервисах геокодинга — их нужно проверять при изменении формата ответа API или логики маппинга.

## Тестирование

Jest + `ts-jest` + `jest-environment-jsdom`, с использованием React Testing Library (`@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom` через `jest.setup.ts`). Тестовые файлы располагаются рядом с покрываемым кодом (например, `src/components/common/textField/TextField.test.tsx`, `src/utils/DisplayDate.test.ts`) и включают как unit-, так и snapshot-тесты (см. `fullDescriptionWeather/__snapshots__/`).
