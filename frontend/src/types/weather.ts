export type WeatherIconKey =
  | 'sun'
  | 'partly-cloudy'
  | 'cloudy'
  | 'rain'
  | 'storm'
  | 'moon'
  | 'cloud-moon';

export interface WeatherDetailsData {
  humidity: number;
  windSpeed: number;
  windDirection: string;
  precipitation: number;
  sunrise: string;
  sunset: string;
}

export interface HourlyForecastItem {
  time: string;
  temperature: number;
  condition: string;
  icon: WeatherIconKey;
}

export interface DailyForecastItem {
  day: string;
  date: string;
  condition: string;
  icon: WeatherIconKey;
  maxTemp: number;
  minTemp: number;
}

export interface WeatherData {
  isMockData: boolean;
  attribution?: string;
  location: {
    city: string;
    country: string;
    dateLabel: string;
    localTime: string;
  };
  current: {
    temperature: number;
    feelsLike: number;
    condition: string;
    icon: WeatherIconKey;
  };
  details: WeatherDetailsData;
  hourly: HourlyForecastItem[];
  weekly: DailyForecastItem[];
}

/* Backend API schemas matching backend/app/schemas.py */

export interface CityResult {
  id: number | null;
  name: string;
  country: string | null;
  country_code: string | null;
  admin1: string | null;
  latitude: number;
  longitude: number;
  timezone: string | null;
}

export interface CitySearchResponse {
  query: string;
  count: number;
  results: CityResult[];
  attribution: string;
}

export interface ApiCurrentWeather {
  time: string;
  temperature: number;
  apparent_temperature: number;
  relative_humidity: number;
  weather_code: number;
  condition: string;
  wind_speed: number;
  wind_direction: number;
  wind_direction_label: string;
  precipitation: number;
}

export interface ApiHourlyWeatherItem {
  time: string;
  temperature: number;
  weather_code: number;
  condition: string;
}

export interface ApiDailyWeatherItem {
  date: string;
  weather_code: number;
  condition: string;
  temperature_max: number;
  temperature_min: number;
  sunrise: string;
  sunset: string;
}

export interface CompleteWeatherResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  current: ApiCurrentWeather;
  sunrise: string | null;
  sunset: string | null;
  hourly: ApiHourlyWeatherItem[];
  daily: ApiDailyWeatherItem[];
  attribution: string;
}
