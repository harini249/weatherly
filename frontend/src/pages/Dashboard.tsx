import axios from 'axios';
import { AlertCircle, CloudSun, Info, Loader2, MapPin, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { CurrentWeather } from '../components/CurrentWeather';
import { Header } from '../components/Header';
import { HourlyForecast } from '../components/HourlyForecast';
import { TemperatureChart } from '../components/TemperatureChart';
import { WeatherDetails } from '../components/WeatherDetails';
import { WeeklyForecast } from '../components/WeeklyForecast';
import {
  getCompleteWeather,
  mapCompleteWeatherToDashboard,
  searchCities,
} from '../services/weatherApi';
import type { CityResult, WeatherData } from '../types/weather';

const DEFAULT_CITY: CityResult = {
  id: 1264527,
  name: 'Chennai',
  country: 'India',
  country_code: 'IN',
  admin1: 'Tamil Nadu',
  latitude: 13.08784,
  longitude: 80.27847,
  timezone: 'Asia/Kolkata',
};

function getReadableError(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const detail = (err.response?.data as { detail?: string } | undefined)?.detail;
    if (detail) return detail;
    if (err.code === 'ERR_NETWORK') {
      return 'Cannot reach the Weatherly backend server. Make sure FastAPI is running on http://127.0.0.1:8000.';
    }
    if (err.code === 'ECONNABORTED') {
      return 'The request timed out. Please try again.';
    }
  }
  return fallback;
}

export function Dashboard() {
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<CityResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [isLoadingWeather, setIsLoadingWeather] = useState(true);
  const [isLocating, setIsLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadWeatherForCity = useCallback(async (city: CityResult) => {
    setIsLoadingWeather(true);
    setError(null);
    setNotice(null);
    try {
      const apiData = await getCompleteWeather(city.latitude, city.longitude);
      setWeather(mapCompleteWeatherToDashboard(city, apiData));
      setSearchResults([]);
      setHasSearched(false);
    } catch (err) {
      setError(
        getReadableError(
          err,
          `Failed to load weather for ${city.name}. Please try again.`,
        ),
      );
    } finally {
      setIsLoadingWeather(false);
    }
  }, []);

  useEffect(() => {
    void loadWeatherForCity(DEFAULT_CITY);
  }, [loadWeatherForCity]);

  const handleSearch = async () => {
    const trimmed = query.trim();
    if (!trimmed) {
      setError('Please enter a city name before searching.');
      setSearchResults([]);
      setHasSearched(false);
      return;
    }

    setIsSearching(true);
    setError(null);
    setNotice(null);
    setHasSearched(false);
    try {
      const data = await searchCities(trimmed);
      setSearchResults(data.results);
      setHasSearched(true);
      if (data.results.length === 0) {
        setNotice(`No cities found matching "${trimmed}". Try a different spelling.`);
      }
    } catch (err) {
      setSearchResults([]);
      setError(getReadableError(err, 'City search failed. Please try again.'));
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectCity = (city: CityResult) => {
    setQuery(city.name);
    void loadWeatherForCity(city);
  };

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser. Please search for a city instead.');
      return;
    }

    setIsLocating(true);
    setError(null);
    setNotice(null);
    setSearchResults([]);
    setHasSearched(false);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const currentLocation: CityResult = {
          id: null,
          name: 'Current Location',
          country: `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`,
          country_code: null,
          admin1: null,
          latitude,
          longitude,
          timezone: null,
        };
        setIsLocating(false);
        void loadWeatherForCity(currentLocation);
      },
      (geoError) => {
        setIsLocating(false);
        switch (geoError.code) {
          case geoError.PERMISSION_DENIED:
            setError(
              'Location permission was denied. Allow location access in your browser settings or search for a city.',
            );
            break;
          case geoError.POSITION_UNAVAILABLE:
            setError(
              'Your current location is unavailable. Please try again or search for a city.',
            );
            break;
          case geoError.TIMEOUT:
            setError('Getting your location timed out. Please try again.');
            break;
          default:
            setError('Unable to determine your location. Please search for a city.');
            break;
        }
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000,
      },
    );
  };

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden">
      <Header
        query={query}
        isSearching={isSearching}
        isLocating={isLocating}
        onQueryChange={setQuery}
        onSearch={() => void handleSearch()}
        onUseLocation={handleUseLocation}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-4 px-4 py-4 sm:space-y-6 sm:px-6 sm:py-8">
        {hasSearched && searchResults.length > 0 && (
          <section className="rounded-2xl border border-sky-200/80 bg-white/95 p-4 shadow-md backdrop-blur-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-800">
                Select a city ({searchResults.length} found)
              </h2>
              <button
                type="button"
                onClick={() => {
                  setSearchResults([]);
                  setHasSearched(false);
                }}
                className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                aria-label="Close search results"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {searchResults.map((city) => {
                const subtitle = [city.admin1, city.country]
                  .filter(Boolean)
                  .join(', ');
                return (
                  <button
                    key={`${city.id ?? city.name}-${city.latitude}-${city.longitude}`}
                    type="button"
                    onClick={() => handleSelectCity(city)}
                    className="flex items-start gap-2.5 rounded-xl border border-slate-200/70 bg-slate-50/70 px-3.5 py-2.5 text-left transition hover:border-sky-300 hover:bg-sky-50"
                  >
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {city.name}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {subtitle || 'Coordinates available'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {error && (
          <div className="flex items-start justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50/95 px-4 py-3 text-sm text-rose-900 shadow-sm">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => setError(null)}
              className="text-xs font-semibold text-rose-700 transition hover:text-rose-900"
            >
              Dismiss
            </button>
          </div>
        )}

        {notice && (
          <div className="flex items-start justify-between gap-3 rounded-2xl border border-sky-200 bg-sky-50/90 px-4 py-3 text-sm text-sky-900 shadow-sm">
            <div className="flex items-start gap-2.5">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
              <span>{notice}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="text-xs font-semibold text-sky-700 transition hover:text-sky-900"
            >
              Dismiss
            </button>
          </div>
        )}

        {isLoadingWeather && (
          <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-sky-100 bg-white/80 py-20 text-slate-600 shadow-sm">
            <Loader2 className="h-8 w-8 animate-spin text-sky-600" />
            <p className="text-sm font-medium">Loading live weather data…</p>
          </div>
        )}

        {!isLoadingWeather && !weather && (
          <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-slate-200/80 bg-white/85 px-6 py-20 text-center shadow-sm">
            <CloudSun className="h-10 w-10 text-sky-500" />
            <h2 className="text-lg font-semibold text-slate-900">
              No weather data loaded yet
            </h2>
            <p className="max-w-md text-sm text-slate-500">
              Search for a city above to fetch live forecasts from Open-Meteo via
              your FastAPI backend.
            </p>
          </div>
        )}

        {!isLoadingWeather && weather && (
          <>
            <CurrentWeather data={weather} />

            <WeatherDetails details={weather.details} />

            <HourlyForecast hourly={weather.hourly} />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <TemperatureChart hourly={weather.hourly} />
              </div>
              <div className="lg:col-span-5">
                <WeeklyForecast weekly={weather.weekly} />
              </div>
            </div>
          </>
        )}
      </main>

      <footer className="border-t border-sky-100/80 bg-white/70 py-5 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:px-6">
          <p>
            <span className="font-semibold text-slate-700">Weatherly</span> —
            Live Weather Dashboard
          </p>
          <p>
            Weather data by{' '}
            <a
              href="https://open-meteo.com/"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-sky-700 underline underline-offset-2 hover:text-sky-900"
            >
              Open-Meteo.com
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
