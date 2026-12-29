import { Loader2, MapPin, Search } from 'lucide-react';
import type { FormEvent } from 'react';

interface SearchBarProps {
  query: string;
  isSearching?: boolean;
  isLocating?: boolean;
  onQueryChange: (value: string) => void;
  onSearch: () => void;
  onUseLocation: () => void;
}

export function SearchBar({
  query,
  isSearching = false,
  isLocating = false,
  onQueryChange,
  onSearch,
  onUseLocation,
}: SearchBarProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSearch();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full flex-col gap-2 sm:flex-row sm:items-center md:max-w-xl"
    >
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search city (e.g. Chennai, London, Tokyo)..."
          aria-label="Search city"
          className="w-full rounded-xl border border-slate-200/80 bg-white/90 py-2.5 pl-10 pr-4 text-sm text-slate-800 shadow-sm outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200/70"
        />
      </div>

      <div className="flex items-center gap-2">
        <button
          type="submit"
          disabled={isSearching}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-sky-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 sm:flex-none"
        >
          {isSearching && <Loader2 className="h-4 w-4 animate-spin" />}
          Search
        </button>

        <button
          type="button"
          onClick={onUseLocation}
          disabled={isLocating}
          title="Use current location"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-sm font-medium text-sky-700 shadow-sm transition hover:bg-sky-100 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isLocating ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <MapPin className="h-4 w-4" />
          )}
          <span className="hidden sm:inline">
            {isLocating ? 'Locating…' : 'Location'}
          </span>
        </button>
      </div>
    </form>
  );
}
