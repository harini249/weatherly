import {
  CloudRain,
  Compass,
  Droplets,
  Sunrise,
  Sunset,
  Wind,
} from 'lucide-react';
import type { ReactNode } from 'react';
import type { WeatherDetailsData } from '../types/weather';

interface WeatherDetailsProps {
  details: WeatherDetailsData;
}

interface DetailCardProps {
  label: string;
  value: string;
  hint: string;
  icon: ReactNode;
}

function DetailCard({ label, value, hint, icon }: DetailCardProps) {
  return (
    <div className="group rounded-2xl border border-slate-200/70 bg-white/85 p-3.5 shadow-sm backdrop-blur-sm transition duration-200 hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-md sm:p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 sm:text-xs">
          {label}
        </span>
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-600 transition group-hover:bg-sky-100 sm:h-8 sm:w-8">
          {icon}
        </span>
      </div>
      <p className="mt-2.5 text-xl font-bold tracking-tight text-slate-900 sm:mt-3 sm:text-2xl">
        {value}
      </p>
      <p className="mt-0.5 text-[11px] text-slate-500 sm:mt-1 sm:text-xs">{hint}</p>
    </div>
  );
}

const WIND_DIRECTION_DESCRIPTIONS: Record<string, string> = {
  N: 'North',
  NNE: 'North-Northeast',
  NE: 'Northeast',
  ENE: 'East-Northeast',
  E: 'East',
  ESE: 'East-Southeast',
  SE: 'Southeast',
  SSE: 'South-Southeast',
  S: 'South',
  SSW: 'South-Southwest',
  SW: 'Southwest',
  WSW: 'West-Southwest',
  W: 'West',
  WNW: 'West-Northwest',
  NW: 'Northwest',
  NNW: 'North-Northwest',
};

function getWindDirectionDescription(label: string): string {
  return WIND_DIRECTION_DESCRIPTIONS[label.toUpperCase()] ?? label;
}

export function WeatherDetails({ details }: WeatherDetailsProps) {
  const items: DetailCardProps[] = [
    {
      label: 'Humidity',
      value: `${details.humidity}%`,
      hint: 'Relative air moisture',
      icon: <Droplets className="h-4 w-4" />,
    },
    {
      label: 'Wind Speed',
      value: `${details.windSpeed} km/h`,
      hint: 'Light coastal breeze',
      icon: <Wind className="h-4 w-4" />,
    },
    {
      label: 'Wind Direction',
      value: details.windDirection,
      hint: getWindDirectionDescription(details.windDirection),
      icon: <Compass className="h-4 w-4" />,
    },
    {
      label: 'Precipitation',
      value: `${details.precipitation} mm`,
      hint: 'No rainfall expected',
      icon: <CloudRain className="h-4 w-4" />,
    },
    {
      label: 'Sunrise',
      value: details.sunrise,
      hint: 'Morning daylight',
      icon: <Sunrise className="h-4 w-4 text-amber-500" />,
    },
    {
      label: 'Sunset',
      value: details.sunset,
      hint: 'Evening dusk',
      icon: <Sunset className="h-4 w-4 text-orange-500" />,
    },
  ];

  return (
    <section id="details" className="space-y-4">
      <h2 className="text-lg font-semibold text-slate-900">Weather Details</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
        {items.map((item) => (
          <DetailCard key={item.label} {...item} />
        ))}
      </div>
    </section>
  );
}
