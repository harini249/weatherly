import { Calendar, Clock, MapPin, Thermometer } from 'lucide-react';
import type { WeatherData } from '../types/weather';
import { WeatherIcon } from './WeatherIcon';

interface CurrentWeatherProps {
  data: WeatherData;
}

export function CurrentWeather({ data }: CurrentWeatherProps) {
  const { location, current, isMockData } = data;

  return (
    <section
      id="top"
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-sky-600 via-blue-600 to-indigo-700 p-5 text-white shadow-xl shadow-blue-900/15 sm:p-8"
    >
      <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-sky-300/20 blur-3xl" />

      <div className="relative flex flex-row items-center justify-between gap-3 sm:gap-6">
        <div className="min-w-0 space-y-3 sm:space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-xs font-medium backdrop-blur-sm sm:px-3 sm:text-sm">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-sky-200 sm:h-4 sm:w-4" />
              <span className="truncate">
                {location.city}, {location.country}
              </span>
            </span>

            {isMockData && (
              <span className="hidden rounded-full border border-amber-200/40 bg-amber-300/20 px-2.5 py-1 text-xs font-medium text-amber-100 md:inline-flex">
                Sample UI Data
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-end gap-x-3 gap-y-1 sm:gap-4">
            <span className="text-5xl font-bold tracking-tight sm:text-7xl">
              {current.temperature}°C
            </span>
            <div className="mb-1 space-y-0.5 sm:mb-2 sm:space-y-1">
              <p className="text-base font-semibold text-sky-50 sm:text-lg">
                {current.condition}
              </p>
              <p className="inline-flex items-center gap-1 text-xs text-sky-100/90 sm:text-sm">
                <Thermometer className="h-3.5 w-3.5 text-sky-200 sm:h-4 sm:w-4" />
                Feels like {current.feelsLike}°C
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-sky-100/90 sm:gap-4 sm:text-sm">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-sky-200 sm:h-4 sm:w-4" />
              {location.dateLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-sky-200 sm:h-4 sm:w-4" />
              Local time: {location.localTime}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-end">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white/15 shadow-inner backdrop-blur-md transition duration-300 hover:scale-105 sm:h-36 sm:w-36 sm:rounded-3xl">
            <WeatherIcon icon={current.icon} className="h-12 w-12 sm:h-20 sm:w-20" />
          </div>
        </div>
      </div>
    </section>
  );
}
