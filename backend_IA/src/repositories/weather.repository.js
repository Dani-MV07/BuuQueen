import fetchJson from './fetch-json.js';
import { getCoordinates } from '../utils/location.js';

const OPEN_METEO_URL = 'https://api.open-meteo.com/v1/forecast';
const MAX_FORECAST_DAYS = 16;
const WEATHER_CODES = {
  0: 'Despejado',
  1: 'Mayormente despejado',
  2: 'Parcialmente nuboso',
  3: 'Nuboso',
  45: 'Niebla',
  48: 'Niebla con escarcha',
  51: 'Llovizna ligera',
  53: 'Llovizna moderada',
  55: 'Llovizna intensa',
  56: 'Llovizna helada ligera',
  57: 'Llovizna helada intensa',
  61: 'Lluvia ligera',
  63: 'Lluvia moderada',
  65: 'Lluvia intensa',
  66: 'Lluvia helada ligera',
  67: 'Lluvia helada intensa',
  71: 'Nieve ligera',
  73: 'Nieve moderada',
  75: 'Nieve intensa',
  77: 'Granos de nieve',
  80: 'Chubascos ligeros',
  81: 'Chubascos moderados',
  82: 'Chubascos intensos',
  85: 'Chubascos de nieve ligeros',
  86: 'Chubascos de nieve intensos',
  95: 'Tormenta',
  96: 'Tormenta con granizo ligero',
  99: 'Tormenta con granizo intenso'
};

function getUtcDate(offsetDays = 0) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

function getForecastRange(checkInDate, checkOutDate) {
  const startDate = checkInDate || getUtcDate();
  const endDate = checkOutDate || getUtcDate(6);
  const latestDate = getUtcDate(MAX_FORECAST_DAYS - 1);

  if (startDate < getUtcDate() || endDate > latestDate) {
    return null;
  }
  return { startDate, endDate };
}

const weatherRepository = {
  async getForecast(coordinates, checkInDate, checkOutDate) {
    const point = getCoordinates(coordinates);
    if (!point) {
      return {
        available: false,
        reason: 'El alojamiento no tiene coordenadas registradas.'
      };
    }

    const range = getForecastRange(checkInDate, checkOutDate);
    if (!range) {
      return {
        available: false,
        reason: 'Las fechas seleccionadas están fuera del horizonte disponible del pronóstico.'
      };
    }

    const url = new URL(OPEN_METEO_URL);
    url.search = new URLSearchParams({
      latitude: String(point.latitude),
      longitude: String(point.longitude),
      daily: 'weather_code,precipitation_probability_max,temperature_2m_max,temperature_2m_min',
      timezone: 'auto',
      start_date: range.startDate,
      end_date: range.endDate
    });
    const result = await fetchJson(url, {}, 'Open-Meteo');
    const days = (result.daily?.time || []).map((date, index) => ({
      date,
      conditions: WEATHER_CODES[result.daily.weather_code[index]] || 'Condiciones no especificadas',
      precipitationProbability: result.daily.precipitation_probability_max[index],
      maximumTemperatureC: result.daily.temperature_2m_max[index],
      minimumTemperatureC: result.daily.temperature_2m_min[index]
    }));

    return {
      available: true,
      source: 'Open-Meteo',
      location: {
        latitude: result.latitude,
        longitude: result.longitude,
        timezone: result.timezone
      },
      days
    };
  }
};

export default weatherRepository;
