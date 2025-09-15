import React from 'react';
import { TimelineEvent, EventType } from '../types';

interface EventMarkerProps {
  event: TimelineEvent;
  isSelected: boolean;
  onClick: () => void;
  position: number;
  level: number;
  isNew: boolean;
  isHighlighted: boolean;
}

const Icon: React.FC<{ type: EventType }> = ({ type }) => {
  const commonProps = {
    className: "h-4 w-4",
    fill: "none",
    viewBox: "0 0 24 24",
    stroke: "currentColor",
    strokeWidth: "1.5"
  };

  switch (type) {
    case EventType.Discovery:
      return <svg {...commonProps}><path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.311a.75.75 0 01-1.5 0m1.5 0a.75.75 0 00-1.5 0m-7.5 0a7.5 7.5 0 1115 0m-15 0a7.5 7.5 0 0115 0z" /></svg>;
    case EventType.Invention:
        return <svg {...commonProps}><path strokeLinecap="round" strokeLinejoin="round" d="M10.343 3.94c.09-.542.56-1.007 1.11-1.11a12.004 12.004 0 015.097 5.097c-.103.55-.568 1.02-1.11 1.11a12.004 12.004 0 01-5.097-5.097z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M19.957 5.957a16.495 16.495 0 01-2.003 3.037m-3.037 2.003a16.495 16.495 0 01-3.037 2.003m-2.003 3.037a16.495 16.495 0 01-3.037 2.003m-3.037-2.003a16.495 16.495 0 01-2.003-3.037m2.003-3.037a16.495 16.495 0 012.003-3.037m3.037-2.003a16.495 16.495 0 013.037-2.003m2.003-3.037a16.495 16.495 0 013.037-2.003m-2.003 3.037a16.495 16.495 0 01-3.037 2.003m-3.037 2.003a16.495 16.495 0 01-2.003 3.037m-2.003-3.037a16.495 16.495 0 01-2.003-3.037" /></svg>;
    case EventType.Conflict:
      return <svg {...commonProps}><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" /></svg>;
    case EventType.Milestone:
      return <svg {...commonProps}><path strokeLinecap="round" strokeLinejoin="round" d="M3 3v1.5M3 21v-6m0 0l2.77-.693a9 9 0 016.208.682l.108.054a9 9 0 006.086.71l3.114-.732a48.524 48.524 0 01-.005-10.499l-3.11.732a9 9 0 01-6.085-.711l-.108-.054a9 9 0 00-6.208-.682L3 4.5M3 15V4.5" /></svg>;
    case EventType.SocialMovement:
        return <svg {...commonProps}><path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m-7.286 5.44A9.094 9.094 0 0112 18.72m-5.824-8.79a3 3 0 014.682-2.72 9.094 9.094 0 015.824 8.79M4.18 13.05a9.094 9.094 0 015.824-8.79 3 3 0 014.682 2.72m-7.286 5.44a9.094 9.094 0 00-5.824-8.79m11.648 0a9.094 9.094 0 01-5.824 8.79m5.824-8.79L16.5 5.25m-8.686 4.686L3.5 9" /></svg>;
    case EventType.EconomicEvent:
        return <svg {...commonProps}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.75A.75.75 0 013 4.5h.75m0 0h.75A.75.75 0 015.25 6v.75m0 0H3.75m0 0A.75.75 0 013 6V4.5m0 1.5v.75A.75.75 0 013.75 9h.75m0 0v-.75A.75.75 0 013.75 6h.75m0 0A.75.75 0 015.25 6v.75m0 0v.75a.75.75 0 01-.75.75h-.75m.75 0v.75a.75.75 0 01-.75.75h-.75m0 0H2.25m9 12.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75m-16.5 0a59.98 59.98 0 0015.797-2.101m-15.797 2.101L2.25 18.75m16.5 0L20.25 15m-1.5 3.75a.75.75 0 00-1.5 0v.75a.75.75 0 001.5 0v-.75m-1.5 0h.375a.75.75 0 000-1.5h-.375a.75.75 0 000 1.5zm-1.5 0a.75.75 0 00-1.5 0v.75a.75.75 0 001.5 0v-.75m-1.5 0h.375a.75.75 0 000-1.5h-.375a.75.75 0 000 1.5zm-1.5 0a.75.75 0 00-1.5 0v.75a.75.75 0 001.5 0v-.75m0 0h.375a.75.75 0 000-1.5h-.375a.75.75 0 000 1.5zm-1.5 0a.75.75 0 00-1.5 0v.75a.75.75 0 001.5 0v-.75m0 0h.375a.75.75 0 000-1.5h-.375a.75.75 0 000 1.5zm-1.5 0a.75.75 0 00-1.5 0v.75a.75.75 0 001.5 0v-.75m0 0h.375a.75.75 0 000-1.5h-.375a.75.75 0 000 1.5z" /></svg>;
    default:
      return <div className="h-4 w-4" />;
  }
};

export const EventMarker: React.FC<EventMarkerProps> = ({ event, isSelected, onClick, position, level, isNew, isHighlighted }) => {
  const typeStyles = {
    [EventType.Discovery]: {
      icon: 'text-teal-500 dark:text-teal-400',
      bg: 'bg-teal-500',
      border: 'border-teal-500',
      ring: 'ring-teal-500',
    },
    [EventType.Invention]: {
        icon: 'text-orange-500 dark:text-orange-400',
        bg: 'bg-orange-500',
        border: 'border-orange-500',
        ring: 'ring-orange-500',
    },
    [EventType.Conflict]: {
      icon: 'text-rose-500 dark:text-rose-400',
      bg: 'bg-rose-500',
      border: 'border-rose-500',
      ring: 'ring-rose-500',
    },
    [EventType.Milestone]: {
      icon: 'text-indigo-500 dark:text-indigo-400',
      bg: 'bg-indigo-500',
      border: 'border-indigo-500',
      ring: 'ring-indigo-500',
    },
    [EventType.SocialMovement]: {
        icon: 'text-purple-500 dark:text-purple-400',
        bg: 'bg-purple-500',
        border: 'border-purple-500',
        ring: 'ring-purple-500',
    },
    [EventType.EconomicEvent]: {
        icon: 'text-emerald-500 dark:text-emerald-400',
        bg: 'bg-emerald-500',
        border: 'border-emerald-500',
        ring: 'ring-emerald-500',
    },
  };

  const styles = typeStyles[event.eventType];

  const buttonClasses = isSelected
    ? `bg-zinc-800 dark:bg-zinc-100 text-white dark:text-zinc-900 border-zinc-800 dark:border-zinc-100 scale-110 z-20 ring-2 ${styles.ring} ring-offset-2 ring-offset-zinc-50 dark:ring-offset-zinc-800`
    : isHighlighted
    ? `bg-white dark:bg-zinc-700 text-zinc-700 dark:text-zinc-200 border-zinc-400 dark:border-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-600 hover:z-10 ring-2 ring-teal-400 ring-offset-1 ring-offset-zinc-50 dark:ring-offset-zinc-800`
    : `bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 ${styles.border} hover:bg-zinc-50 dark:hover:bg-zinc-700 hover:z-10`;

  const iconClasses = isSelected ? 'text-white dark:text-zinc-900' : styles.icon;

  const lineClasses = isSelected ? styles.bg : 'bg-zinc-300 dark:bg-zinc-600';
  
  const dotClasses = isSelected
    ? `${styles.bg} border-white dark:border-zinc-100 animate-pulse-selected`
    : `bg-white dark:bg-zinc-800 ${styles.border}`;
    
  const lineHeights = ['h-6', 'h-12', 'h-18']; // For levels 0, 1, 2
  const lineHeightClass = lineHeights[level] || 'h-6'; // Fallback to level 0 height

  return (
    <div
      className="absolute top-1/2 -translate-y-full -translate-x-1/2 cursor-pointer"
      style={{ left: `${position}px` }}
    >
        <div className={`flex flex-col items-center ${isNew ? 'animate-fade-in-scale' : ''}`}>
            <button
                onClick={onClick}
                className={`flex items-center space-x-2 w-32 sm:w-36 text-left p-1.5 rounded-md border shadow-md transition-all duration-200 ${buttonClasses}`}
            >
                <div className={`flex-shrink-0 flex items-center justify-center w-5 h-5 ${iconClasses}`}>
                    <Icon type={event.eventType} />
                </div>
                <span className="text-xs font-medium truncate">{event.title}</span>
            </button>
            <div className={`w-0.5 transition-all duration-300 ${lineHeightClass} ${lineClasses}`}></div>
            <div className={`w-2.5 h-2.5 rounded-full border-2 transition-colors ${dotClasses}`}></div>
        </div>
    </div>
  );
};