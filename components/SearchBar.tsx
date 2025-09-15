import React, { useState, useRef, useEffect } from 'react';
import { TimelineEvent } from '../types';

interface SearchBarProps {
  query: string;
  results: TimelineEvent[];
  onQueryChange: (query: string) => void;
  onSuggestionClick: (eventId: string) => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({ query, results, onQueryChange, onSuggestionClick }) => {
  const [isFocused, setIsFocused] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const showSuggestions = isFocused && results.length > 0;

  return (
    <div className="relative w-full sm:w-64" ref={searchContainerRef}>
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
          <svg className="h-5 w-5 text-zinc-400 dark:text-zinc-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input
          type="text"
          placeholder="Search events..."
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          className="block w-full rounded-md border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 dark:text-zinc-200 dark:placeholder:text-zinc-500 pl-10 pr-3 py-2 text-sm focus:border-zinc-500 focus:ring-zinc-500"
        />
      </div>
      {showSuggestions && (
        <ul className="absolute z-30 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white dark:bg-zinc-800 py-1 text-base shadow-lg ring-1 ring-black dark:ring-white ring-opacity-5 dark:ring-opacity-10 focus:outline-none sm:text-sm">
          {results.map((event) => (
            <li
              key={event.id}
              onClick={() => {
                onSuggestionClick(event.id);
                setIsFocused(false);
              }}
              className="relative cursor-pointer select-none py-2 pl-3 pr-9 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-700"
            >
              <span className="block truncate">{event.title}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};