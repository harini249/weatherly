import type { HourlyForecastItem } from '../types/weather';
import { WeatherIcon } from './WeatherIcon';

interface HourlyForecastProps {
  hourly: HourlyForecastItem[];
}

export function HourlyForecast({ hourly }: HourlyForecastProps) {
  return (
    <section id="hourly" className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">Hourly Forecast</h2>
        <span className="text-xs font-medium text-slate-500">
          Next 8 hours
        </span>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2">
        {hourly.map((item, index) => (
          <div
            key={item.time}
            className={`flex min-w-[84px] flex-1 flex-col items-center gap-2 rounded-2xl border p-3 text-center shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md sm:min-w-[96px] sm:gap-3 sm:p-4 ${
              index === 0
                ? 'border-sky-200 bg-gradient-to-b from-sky-50 to-white'
                : 'border-slate-200/70 bg-white/85'
            }`}
          >
            <span
              className={`text-xs font-semibold ${
                index === 0 ? 'text-sky-700' : 'text-slate-500'
              }`}
            >
              {item.time}
            </span>
            <WeatherIcon icon={item.icon} className="h-7 w-7" />
            <span className="text-lg font-bold text-slate-900">
              {item.temperature}°
            </span>
            <span className="text-[11px] leading-tight text-slate-500">
              {item.condition}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
