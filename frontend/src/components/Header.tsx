import { CloudSun } from 'lucide-react';
import { SearchBar } from './SearchBar';

interface HeaderProps {
  query: string;
  isSearching?: boolean;
  isLocating?: boolean;
  onQueryChange: (value: string) => void;
  onSearch: () => void;
  onUseLocation: () => void;
}

export function Header({
  query,
  isSearching = false,
  isLocating = false,
  onQueryChange,
  onSearch,
  onUseLocation,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-sky-100/80 bg-white/75 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3.5 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center justify-between gap-4">
          <a href="#top" className="group flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-md shadow-sky-200 transition group-hover:scale-105">
              <CloudSun className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900">
                Weatherly
              </h1>
              <p className="text-[11px] font-medium text-slate-500">
                Live Forecast Dashboard
              </p>
            </div>
          </a>
        </div>

        <SearchBar
          query={query}
          isSearching={isSearching}
          isLocating={isLocating}
          onQueryChange={onQueryChange}
          onSearch={onSearch}
          onUseLocation={onUseLocation}
        />

        <nav className="hidden items-center gap-4 text-sm font-medium text-slate-600 lg:flex">
          <a href="#details" className="transition hover:text-sky-600">
            Details
          </a>
          <a href="#hourly" className="transition hover:text-sky-600">
            Hourly
          </a>
          <a href="#weekly" className="transition hover:text-sky-600">
            7-Day
          </a>
        </nav>
      </div>
    </header>
  );
}
