import {
  Cloud,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSun,
  Moon,
  Sun,
} from 'lucide-react';
import type { WeatherIconKey } from '../types/weather';

interface WeatherIconProps {
  icon: WeatherIconKey;
  className?: string;
}

export function WeatherIcon({ icon, className = 'h-6 w-6' }: WeatherIconProps) {
  switch (icon) {
    case 'sun':
      return <Sun className={`${className} text-amber-400`} />;
    case 'partly-cloudy':
      return <CloudSun className={`${className} text-amber-300`} />;
    case 'cloudy':
      return <Cloud className={`${className} text-slate-400`} />;
    case 'rain':
      return <CloudRain className={`${className} text-sky-500`} />;
    case 'storm':
      return <CloudLightning className={`${className} text-indigo-500`} />;
    case 'moon':
      return <Moon className={`${className} text-indigo-300`} />;
    case 'cloud-moon':
      return <CloudMoon className={`${className} text-slate-300`} />;
  }
}
