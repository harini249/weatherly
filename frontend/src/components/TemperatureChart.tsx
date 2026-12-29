import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { HourlyForecastItem } from '../types/weather';

interface TemperatureChartProps {
  hourly: HourlyForecastItem[];
}

export function TemperatureChart({ hourly }: TemperatureChartProps) {
  if (!hourly || hourly.length === 0) {
    return (
      <section className="rounded-3xl border border-slate-200/70 bg-white/90 p-5 shadow-sm backdrop-blur-sm sm:p-6">
        <div className="mb-2 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Temperature Trend
            </h2>
            <p className="text-xs text-slate-500">
              Hourly temperature in Celsius (°C)
            </p>
          </div>
          <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700">
            °C
          </span>
        </div>
        <div className="flex h-56 items-center justify-center rounded-2xl border border-dashed border-slate-200 text-sm text-slate-500">
          No hourly temperature data available.
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-3xl border border-slate-200/70 bg-white/90 p-5 shadow-sm backdrop-blur-sm sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Temperature Trend
          </h2>
          <p className="text-xs text-slate-500">
            Upcoming hourly temperature in Celsius (°C, local time)
          </p>
        </div>
        <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700">
          °C
        </span>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={hourly}
            margin={{ top: 10, right: 16, left: -12, bottom: 4 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis
              dataKey="time"
              tick={{ fill: '#64748b', fontSize: 12 }}
              axisLine={{ stroke: '#cbd5e1' }}
              tickLine={false}
            />
            <YAxis
              unit="°C"
              domain={['dataMin - 2', 'dataMax + 2']}
              tick={{ fill: '#64748b', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              formatter={(value, _name, item) => {
                const condition = (item?.payload as HourlyForecastItem | undefined)
                  ?.condition;
                return [
                  condition ? `${value}°C (${condition})` : `${value}°C`,
                  'Temperature',
                ];
              }}
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid #bae6fd',
                backgroundColor: 'rgba(255, 255, 255, 0.96)',
                boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
              }}
              labelStyle={{ color: '#0f172a', fontWeight: 600 }}
            />
            <Line
              type="monotone"
              dataKey="temperature"
              stroke="#0284c7"
              strokeWidth={3}
              dot={{ r: 4, fill: '#0284c7', stroke: '#ffffff', strokeWidth: 2 }}
              activeDot={{ r: 6, fill: '#0369a1', stroke: '#e0f2fe', strokeWidth: 3 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
