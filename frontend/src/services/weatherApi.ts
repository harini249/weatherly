import axios from 'axios';
import type {
  CityResult,
  CitySearchResponse,
  CompleteWeatherResponse,
  WeatherData,
  WeatherIconKey,
} from '../types/weather';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || 'http://127.0.0.1:8000';

export const weatherApiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
});

export async function searchCities(
  city: string,
  count = 8,
): Promise<CitySearchResponse> {
  const response = await weatherApiClient.get<CitySearchResponse>(
    '/api/weather/search',
    {
      params: { city, count },
    },
  );
  return response.data;
}

export async function getCompleteWeather(
  latitude: number,
  longitude: number,
): Promise<CompleteWeatherResponse> {
  const response = await weatherApiClient.get<CompleteWeatherResponse>(
    '/api/weather/complete',
    {
      params: { latitude, longitude },
    },
  );
  return response.data;
}

function wmoCodeToIcon(code: number, isNight = false): WeatherIconKey {
  if (code === 0 || code === 1) return isNight ? 'moon' : 'sun';
  if (code === 2) return isNight ? 'cloud-moon' : 'partly-cloudy';
  if (code === 3 || code === 45 || code === 48) return 'cloudy';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if (code >= 95) return 'storm';
  return isNight ? 'cloud-moon' : 'cloudy';
}

function isNightIsoTime(isoTime: string): boolean {
  const timePart = isoTime.split('T')[1];
  if (!timePart) return false;
  const hour = Number.parseInt(timePart.split(':')[0] ?? '', 10);
  if (Number.isNaN(hour)) return false;
  return hour < 6 || hour >= 19;
}

function formatTime12h(isoTime: string | null): string {
  if (!isoTime) return '—';
  const timePart = isoTime.split('T')[1];
  if (!timePart) return isoTime;
  const [hStr, mStr] = timePart.split(':');
  const h = Number.parseInt(hStr ?? '', 10);
  const m = Number.parseInt(mStr ?? '', 10);
  if (Number.isNaN(h) || Number.isNaN(m)) return timePart;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(hour12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
}

function formatShortHour(isoTime: string, index: number): string {
  if (index === 0) return 'Now';
  const timePart = isoTime.split('T')[1];
  if (!timePart) return isoTime;
  const h = Number.parseInt(timePart.split(':')[0] ?? '', 10);
  if (Number.isNaN(h)) return timePart;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12} ${period}`;
}

function formatDateLabel(dateIso: string): string {
  const parsed = new Date(`${dateIso.split('T')[0]}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateIso;
  return parsed.toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

function formatDayAndDate(dateStr: string, index: number): { day: string; date: string } {
  const parsed = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return { day: index === 0 ? 'Today' : dateStr, date: '' };
  }
  const day =
    index === 0 ? 'Today' : parsed.toLocaleDateString('en-US', { weekday: 'short' });
  const date = parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
  return { day, date };
}

export function mapCompleteWeatherToDashboard(
  city: CityResult,
  apiData: CompleteWeatherResponse,
): WeatherData {
  const country = city.country || city.country_code || '';
  const currentIsNight = isNightIsoTime(apiData.current.time);

  const currentHourPrefix = apiData.current.time.slice(0, 13);
  const startIndex = apiData.hourly.findIndex(
    (item) => item.time.slice(0, 13) >= currentHourPrefix,
  );
  const upcomingHourly =
    startIndex >= 0
      ? apiData.hourly.slice(startIndex, startIndex + 12)
      : apiData.hourly.slice(0, 12);

  return {
    isMockData: false,
    attribution: apiData.attribution,
    location: {
      city: city.name,
      country,
      dateLabel: formatDateLabel(apiData.current.time),
      localTime: formatTime12h(apiData.current.time),
    },
    current: {
      temperature: Math.round(apiData.current.temperature),
      feelsLike: Math.round(apiData.current.apparent_temperature),
      condition: apiData.current.condition,
      icon: wmoCodeToIcon(apiData.current.weather_code, currentIsNight),
    },
    details: {
      humidity: Math.round(apiData.current.relative_humidity),
      windSpeed: Math.round(apiData.current.wind_speed),
      windDirection: apiData.current.wind_direction_label,
      precipitation: Number(apiData.current.precipitation.toFixed(1)),
      sunrise: formatTime12h(apiData.sunrise),
      sunset: formatTime12h(apiData.sunset),
    },
    hourly: upcomingHourly.map((item, index) => ({
      time: formatShortHour(item.time, index),
      temperature: Math.round(item.temperature),
      condition: item.condition,
      icon: wmoCodeToIcon(item.weather_code, isNightIsoTime(item.time)),
    })),
    weekly: apiData.daily.map((item, index) => {
      const { day, date } = formatDayAndDate(item.date, index);
      return {
        day,
        date,
        condition: item.condition,
        icon: wmoCodeToIcon(item.weather_code, false),
        maxTemp: Math.round(item.temperature_max),
        minTemp: Math.round(item.temperature_min),
      };
    }),
  };
}
