import React from 'react';
import { EventType } from '../types';

interface EventTypeFilterProps {
  activeFilters: Set<EventType>;
  onFilterChange: (eventType: EventType) => void;
}

const filterOptions: { [key in EventType]: { label: string } } = {
    [EventType.Discovery]: { label: 'Discovery' },
    [EventType.Invention]: { label: 'Invention' },
    [EventType.Conflict]: { label: 'Conflict' },
    [EventType.Milestone]: { label: 'Milestone' },
    [EventType.SocialMovement]: { label: 'Social Movement' },
    [EventType.EconomicEvent]: { label: 'Economic Event' },
};

const getButtonClasses = (type: EventType, isActive: boolean) => {
  const base = "px-3 py-1.5 text-xs font-semibold rounded-full border-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-zinc-900";
  const lightInactive = "bg-white border-zinc-300 text-zinc-600";
  const darkInactive = "dark:bg-zinc-800 dark:border-zinc-600 dark:text-zinc-300";

  switch (type) {
    case EventType.Discovery:
      return `${base} ${isActive 
        ? 'bg-teal-500 border-teal-500 text-white focus:ring-teal-500' 
        : `${lightInactive} ${darkInactive} hover:border-teal-400 hover:text-teal-500 dark:hover:border-teal-400 dark:hover:text-teal-400 focus:ring-teal-400`}`;
    case EventType.Invention:
        return `${base} ${isActive 
        ? 'bg-orange-500 border-orange-500 text-white focus:ring-orange-500' 
        : `${lightInactive} ${darkInactive} hover:border-orange-400 hover:text-orange-500 dark:hover:border-orange-400 dark:hover:text-orange-400 focus:ring-orange-400`}`;
    case EventType.Conflict:
      return `${base} ${isActive 
        ? 'bg-rose-500 border-rose-500 text-white focus:ring-rose-500' 
        : `${lightInactive} ${darkInactive} hover:border-rose-400 hover:text-rose-500 dark:hover:border-rose-400 dark:hover:text-rose-400 focus:ring-rose-400`}`;
    case EventType.Milestone:
      return `${base} ${isActive 
        ? 'bg-indigo-500 border-indigo-500 text-white focus:ring-indigo-500' 
        : `${lightInactive} ${darkInactive} hover:border-indigo-400 hover:text-indigo-500 dark:hover:border-indigo-400 dark:hover:text-indigo-400 focus:ring-indigo-400`}`;
    case EventType.SocialMovement:
      return `${base} ${isActive 
        ? 'bg-purple-500 border-purple-500 text-white focus:ring-purple-500' 
        : `${lightInactive} ${darkInactive} hover:border-purple-400 hover:text-purple-500 dark:hover:border-purple-400 dark:hover:text-purple-400 focus:ring-purple-400`}`;
    case EventType.EconomicEvent:
        return `${base} ${isActive
        ? 'bg-emerald-500 border-emerald-500 text-white focus:ring-emerald-500'
        : `${lightInactive} ${darkInactive} hover:border-emerald-400 hover:text-emerald-500 dark:hover:border-emerald-400 dark:hover:text-emerald-400 focus:ring-emerald-400`}`;
    default:
        return ""
  }
}

// A helper function to format enum keys into readable labels
const formatLabel = (enumKey: string) => {
    return enumKey.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ').trim();
};

export const EventTypeFilter: React.FC<EventTypeFilterProps> = ({ activeFilters, onFilterChange }) => {
  return (
    <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
      <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400 hidden sm:block">Filter by type:</span>
      {Object.values(EventType).map((type) => {
        const isActive = activeFilters.has(type);
        
        return (
          <button
            key={type}
            onClick={() => onFilterChange(type)}
            aria-pressed={isActive}
            className={getButtonClasses(type, isActive)}
          >
            {formatLabel(type)}
          </button>
        );
      })}
    </div>
  );
};