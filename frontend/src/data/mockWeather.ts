import type { WeatherData } from '../types/weather';

/**
 * MOCK DATA ONLY — For Stage 3 UI development.
 * This is NOT live weather information. Live Open-Meteo data will be
 * connected through the FastAPI backend in Stages 5 and 6.
 */
export const MOCK_WEATHER_DATA: WeatherData = {
  isMockData: true,
  location: {
    city: 'Chennai',
    country: 'India',
    dateLabel: 'Monday, 28 December',
    localTime: '02:30 PM',
  },
  current: {
    temperature: 29,
    feelsLike: 32,
    condition: 'Partly Cloudy',
    icon: 'partly-cloudy',
  },
  details: {
    humidity: 72,
    windSpeed: 14,
    windDirection: 'NE',
    precipitation: 0,
    sunrise: '06:20 AM',
    sunset: '05:55 PM',
  },
  hourly: [
    { time: 'Now', temperature: 29, condition: 'Partly Cloudy', icon: 'partly-cloudy' },
    { time: '3 PM', temperature: 30, condition: 'Sunny', icon: 'sun' },
    { time: '4 PM', temperature: 29, condition: 'Partly Cloudy', icon: 'partly-cloudy' },
    { time: '5 PM', temperature: 28, condition: 'Cloudy', icon: 'cloudy' },
    { time: '6 PM', temperature: 27, condition: 'Cloudy', icon: 'cloud-moon' },
    { time: '7 PM', temperature: 26, condition: 'Light Rain', icon: 'rain' },
    { time: '8 PM', temperature: 26, condition: 'Clear Night', icon: 'moon' },
    { time: '9 PM', temperature: 25, condition: 'Clear Night', icon: 'moon' },
  ],
  weekly: [
    { day: 'Today', date: 'Dec 28', condition: 'Partly Cloudy', icon: 'partly-cloudy', maxTemp: 30, minTemp: 24 },
    { day: 'Tue', date: 'Dec 29', condition: 'Sunny', icon: 'sun', maxTemp: 31, minTemp: 24 },
    { day: 'Wed', date: 'Dec 30', condition: 'Partly Cloudy', icon: 'partly-cloudy', maxTemp: 29, minTemp: 23 },
    { day: 'Thu', date: 'Dec 31', condition: 'Light Rain', icon: 'rain', maxTemp: 27, minTemp: 22 },
    { day: 'Fri', date: 'Jan 1', condition: 'Cloudy', icon: 'cloudy', maxTemp: 28, minTemp: 23 },
    { day: 'Sat', date: 'Jan 2', condition: 'Sunny', icon: 'sun', maxTemp: 30, minTemp: 24 },
    { day: 'Sun', date: 'Jan 3', condition: 'Thunderstorm', icon: 'storm', maxTemp: 26, minTemp: 22 },
  ],
};
