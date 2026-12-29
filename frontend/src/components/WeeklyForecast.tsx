import type { DailyForecastItem } from '../types/weather';
import { WeatherIcon } from './WeatherIcon';

interface WeeklyForecastProps {
  weekly: DailyForecastItem[];
}

export function WeeklyForecast({ weekly }: WeeklyForecastProps) {
  return (
    <section
      id="weekly"
      className="rounded-3xl border border-slate-200/70 bg-white/90 p-5 shadow-sm backdrop-blur-sm sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">7-Day Forecast</h2>
          <p className="text-xs text-slate-500">
            Daily high and low outlook
          </p>
        </div>
      </div>

      <div className="divide-y divide-slate-100">
        {weekly.map((day, index) => (
          <div
            key={`${day.day}-${day.date}`}
            className={`flex items-center justify-between gap-3 rounded-xl px-2 py-3 transition hover:bg-sky-50/60 ${
              index === 0 ? 'font-medium' : ''
            }`}
          >
            <div className="w-24 shrink-0 sm:w-28">
              <p className="text-sm font-semibold text-slate-900">{day.day}</p>
              <p className="text-xs text-slate-500">{day.date}</p>
            </div>

            <div className="flex flex-1 items-center gap-2.5">
              <WeatherIcon icon={day.icon} className="h-6 w-6 shrink-0" />
              <span className="truncate text-sm text-slate-600">
                {day.condition}
              </span>
            </div>

            <div className="flex items-center gap-3 text-sm tabular-nums">
              <span className="font-semibold text-slate-900">
                {day.maxTemp}°
              </span>
              <span className="text-slate-400">/</span>
              <span className="text-slate-500">{day.minTemp}°</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
