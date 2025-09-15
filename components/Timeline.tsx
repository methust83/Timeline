import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import { TimelineEvent } from '../types';
import { EventMarker } from './EventMarker';
import { TimelineControls } from './TimelineControls';

interface TimelineProps {
  events: TimelineEvent[];
  selectedEventId: string | null;
  onSelectEvent: (eventId: string) => void;
  newlyAddedEventId: string | null;
  highlightedEventIds: string[];
}

const MIN_ZOOM = 15; // Min pixels per year
const MAX_ZOOM = 120; // Max pixels per year
const ZOOM_STEP = 10; // How much to zoom in/out at a time
const MARKER_WIDTH = 144; // Corresponds to sm:w-36 in Tailwind
const MIN_MARKER_GAP = 8; // A small gap between markers

const getYearFromDate = (dateString: string) => parseInt(dateString.substring(0, 4), 10);

export const Timeline: React.FC<TimelineProps> = ({ events, selectedEventId, onSelectEvent, newlyAddedEventId, highlightedEventIds }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pixelsPerYear, setPixelsPerYear] = useState(40);
  
  const [minYear, setMinYear] = useState(1900);
  const [maxYear, setMaxYear] = useState(2030);

  const selectedEventIndex = useMemo(() => 
    selectedEventId ? events.findIndex(e => e.id === selectedEventId) : -1,
    [events, selectedEventId]
  );

  useEffect(() => {
    if (events.length === 0) {
      setMinYear(1900);
      setMaxYear(2030);
      return;
    }

    const years = events.flatMap(e => {
        const start = getYearFromDate(e.startDate);
        return e.endDate ? [start, getYearFromDate(e.endDate)] : [start];
    });

    const earliestYear = Math.min(...years);
    const latestYear = Math.max(...years);

    const paddedMin = Math.floor(earliestYear / 10) * 10 - 10;
    const paddedMax = Math.ceil(latestYear / 10) * 10 + 10;
    
    if (paddedMax - paddedMin < 20) {
        setMinYear(paddedMin - 10);
        setMaxYear(paddedMax + 10);
    } else {
        setMinYear(paddedMin);
        setMaxYear(paddedMax);
    }
  }, [events]);

  const totalYears = maxYear - minYear;
  const timelineWidth = totalYears * pixelsPerYear;
  
  const yearToPosition = useCallback((year: number) => (year - minYear) * pixelsPerYear, [pixelsPerYear, minYear]);
  
  const eventsWithLayout = useMemo(() => {
    if (events.length === 0) return [];
  
    const requiredSeparation = MARKER_WIDTH + MIN_MARKER_GAP;
    const maxLevels = 3; // 3 vertical levels (0, 1, 2)
    const layout: (TimelineEvent & { position: number; level: number })[] = [];
  
    for (const event of events) {
      const position = yearToPosition(getYearFromDate(event.startDate));
      let level = 0;
  
      if (layout.length > 0) {
        const prevEventLayout = layout[layout.length - 1];
        if (position - prevEventLayout.position < requiredSeparation) {
          level = (prevEventLayout.level + 1) % maxLevels;
        }
      }
      
      layout.push({
        ...event,
        position,
        level,
      });
    }
    return layout;
  }, [events, yearToPosition]);


  const zoomIn = () => {
    setPixelsPerYear(prev => Math.min(prev + ZOOM_STEP, MAX_ZOOM));
  };

  const zoomOut = () => {
    setPixelsPerYear(prev => Math.max(prev - ZOOM_STEP, MIN_ZOOM));
  };

  const centerOnSelectedEvent = useCallback(() => {
    if (containerRef.current && selectedEventIndex !== -1) {
        const selectedEvent = eventsWithLayout[selectedEventIndex];
        if (!selectedEvent) return;

        const containerWidth = containerRef.current.offsetWidth;
        const targetPosition = selectedEvent.position;
        const scrollTo = targetPosition - (containerWidth / 2);
        
        containerRef.current.scrollTo({
            left: scrollTo,
            behavior: 'smooth'
        });
    }
  }, [selectedEventIndex, eventsWithLayout]);

  useEffect(() => {
    centerOnSelectedEvent();
  }, [centerOnSelectedEvent]);

  useEffect(() => {
    if (events.length > 0 && selectedEventIndex !== -1) {
      containerRef.current?.focus({ preventScroll: true });
    }
  }, [events, selectedEventIndex]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (events.length === 0) return;

    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();

      if (selectedEventIndex === -1) {
        const newIndex = e.key === 'ArrowRight' ? 0 : events.length - 1;
        onSelectEvent(events[newIndex].id);
      } else {
        const nextIndex = e.key === 'ArrowRight'
          ? (selectedEventIndex + 1) % events.length
          : (selectedEventIndex - 1 + events.length) % events.length;
        onSelectEvent(events[nextIndex].id);
      }
    }
  };

  const handleResetView = () => {
    centerOnSelectedEvent();
  };

  const handleGoToStart = () => {
    containerRef.current?.scrollTo({
        left: 0,
        behavior: 'smooth'
    });
  };

  return (
    <div className="w-full relative">
      <TimelineControls 
        onZoomIn={zoomIn} 
        onZoomOut={zoomOut}
        zoomLevel={pixelsPerYear}
        minZoom={MIN_ZOOM}
        maxZoom={MAX_ZOOM}
        onResetView={handleResetView}
        isResetEnabled={selectedEventIndex !== -1}
        onGoToStart={handleGoToStart}
        isGoToStartEnabled={events.length > 0}
      />
      <div 
        ref={containerRef} 
        className="w-full h-64 sm:h-72 pt-12 overflow-x-auto no-scrollbar rounded-md focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:focus:ring-zinc-400 focus:ring-offset-2 focus:ring-offset-zinc-50 dark:focus:ring-offset-zinc-800"
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="group"
        aria-label="Interactive timeline. Use left and right arrow keys to navigate events."
      >
        <div className="relative h-full" style={{ width: `${timelineWidth}px` }}>
          {/* Timeline Axis */}
          <div className="absolute top-1/2 -translate-y-1/2 w-full h-0.5 bg-zinc-300 dark:bg-zinc-600"></div>
          
          {/* Dynamically Calibrated Year Markers */}
          {Array.from({ length: totalYears + 1 }, (_, i) => {
            const year = minYear + i;
            const isDecade = year % 10 === 0;
            const isHalfDecade = year % 5 === 0;
            
            const densityFactor = Math.max(1.0, totalYears / 120);

            let showTick = false;
            let showLabel = false;
            let tickHeight = 'h-1';
            let tickColor = 'bg-zinc-300 dark:bg-zinc-600';
            let labelStyle = 'font-normal text-zinc-500 dark:text-zinc-400 text-[10px]';

            if (isDecade) {
              showTick = true;
              showLabel = true;
              tickHeight = 'h-3';
              tickColor = 'bg-zinc-500 dark:bg-zinc-400';
              labelStyle = 'font-bold text-zinc-600 dark:text-zinc-300 text-sm';
            } else if (isHalfDecade) {
              if (pixelsPerYear > 15 * densityFactor) {
                showTick = true;
                tickHeight = 'h-2';
              }
              if (pixelsPerYear > 30 * densityFactor) {
                showLabel = true;
              }
            } else { // Individual year
              if (pixelsPerYear > 25 * densityFactor) {
                showTick = true;
              }
              if (pixelsPerYear > 60 * densityFactor) {
                showLabel = true;
              }
            }

            if (pixelsPerYear < 8) {
              if (!isDecade) showTick = false;
              showLabel = false;
            }
            if (isDecade) showLabel = true;

            if (!showTick) return null;

            return (
              <div key={year} className="absolute top-1/2 -translate-y-1/2" style={{ left: `${yearToPosition(year)}px` }}>
                <div className={`w-0.5 ${tickHeight} ${tickColor} transition-all`}></div>
                {showLabel && (
                  <span className={`absolute -bottom-6 -translate-x-1/2 ${labelStyle} transition-all`}>
                    {year}
                  </span>
                )}
              </div>
            );
          })}


          {/* Event Markers */}
          {eventsWithLayout.map((event) => (
            <EventMarker
              key={event.id}
              event={event}
              isSelected={event.id === selectedEventId}
              onClick={() => onSelectEvent(event.id)}
              position={event.position}
              level={event.level}
              isNew={event.id === newlyAddedEventId}
              isHighlighted={highlightedEventIds.includes(event.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};