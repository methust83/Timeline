import React, { useState, useCallback, useEffect, useMemo, lazy, Suspense } from 'react';
import { ContentDisplay } from './components/ContentDisplay';
import { Timeline } from './components/Timeline';
import { history } from './history';
import { TimelineEvent, TimelineCollection, EventType } from './types';
import { HistoryPanel } from './components/HistoryPanel';
import { SearchBar } from './components/SearchBar';
import { EventTypeFilter } from './components/EventTypeFilter';

// FIX: Update lazy import to correctly handle named export `EventForm`.
// React.lazy expects a module with a `default` export.
const EventForm = lazy(() => import('./components/EventForm').then(module => ({ default: module.EventForm })));

type Page = 'timeline' | 'addEvent' | 'editEvent';
type Theme = 'light' | 'dark';

function App() {
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [newlyAddedEventId, setNewlyAddedEventId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<Page>('timeline');
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [eventToEdit, setEventToEdit] = useState<TimelineEvent | null>(null);
  
  const [timelineTitle, setTimelineTitle] = useState<string>('My Timeline');
  const [isEditingTitle, setIsEditingTitle] = useState<boolean>(false);
  const [tempTitle, setTempTitle] = useState<string>(timelineTitle);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilters, setActiveFilters] = useState<Set<EventType>>(new Set(Object.values(EventType)));
  
  const [userTimelines, setUserTimelines] = useState<TimelineCollection[]>([]);
  const [currentCollectionId, setCurrentCollectionId] = useState<string | null>(null);

  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
        const storedTheme = window.localStorage.getItem('theme') as Theme;
        if (storedTheme) return storedTheme;
        if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
    }
    return 'light';
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem('user_timelines');
      if (saved) {
        setUserTimelines(JSON.parse(saved));
      }
    } catch (error) {
      console.error("Failed to load user timelines from local storage:", error);
      setUserTimelines([]);
    }
  }, []);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const handleFilterChange = useCallback((eventType: EventType) => {
    setActiveFilters(prev => {
      const newFilters = new Set(prev);
      if (newFilters.has(eventType)) {
        newFilters.delete(eventType);
      } else {
        newFilters.add(eventType);
      }
      return newFilters;
    });
  }, []);

  const filteredEvents = useMemo(() => {
    const searchFiltered = searchQuery.trim() === ''
      ? events
      : events.filter(event => event.title.toLowerCase().includes(searchQuery.toLowerCase()));

    if (activeFilters.size === Object.values(EventType).length) {
      return searchFiltered;
    }
    return searchFiltered.filter(event => activeFilters.has(event.eventType));
  }, [events, searchQuery, activeFilters]);

  const searchResults = useMemo(() => {
     if (searchQuery.trim() === '') return [];
     return events.filter(event => event.title.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [searchQuery, events]);


  useEffect(() => {
    if (selectedEventId && !filteredEvents.some(e => e.id === selectedEventId)) {
        setSelectedEventId(filteredEvents[0]?.id ?? null);
    }
     if (!selectedEventId && filteredEvents.length > 0) {
        setSelectedEventId(filteredEvents[0].id);
    }
  }, [filteredEvents, selectedEventId]);

  const handleSelectEvent = useCallback((eventId: string) => {
    setSelectedEventId(eventId);
  }, []);
  
  const loadTimeline = useCallback((collection: TimelineCollection) => {
      setCurrentCollectionId(collection.id);
      setTimelineTitle(collection.title);
      const sortedEvents = collection.events.sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
      setEvents(sortedEvents);
      setSelectedEventId(sortedEvents[0]?.id ?? null);
      setActiveFilters(new Set(Object.values(EventType)));
  }, []);
  
  const startNewTimeline = useCallback(() => {
    setCurrentCollectionId(null);
    setTimelineTitle('My Timeline');
    setEvents([]);
    setSelectedEventId(null);
  }, []);

  const selectedEventIndex = useMemo(() => 
    selectedEventId ? filteredEvents.findIndex(e => e.id === selectedEventId) : -1, 
    [filteredEvents, selectedEventId]
  );
  
  const selectedEvent = selectedEventIndex !== -1 ? filteredEvents[selectedEventIndex] : null;

  const goToNextEvent = useCallback(() => {
    if (selectedEventIndex === -1) return;
    const nextIndex = (selectedEventIndex + 1) % filteredEvents.length;
    setSelectedEventId(filteredEvents[nextIndex].id);
  }, [filteredEvents, selectedEventIndex]);

  const goToPrevEvent = useCallback(() => {
    if (selectedEventIndex === -1) return;
    const prevIndex = (selectedEventIndex - 1 + filteredEvents.length) % filteredEvents.length;
    setSelectedEventId(filteredEvents[prevIndex].id);
  }, [filteredEvents, selectedEventIndex]);

  const handleSaveEvent = useCallback((eventData: Omit<TimelineEvent, 'id'> & { id?: string }) => {
    let updatedEvents;
    let eventId = eventData.id;

    if (eventId) { // Existing event
      updatedEvents = events.map(e => e.id === eventId ? { ...eventData, id: eventId } as TimelineEvent : e);
    } else { // New event
      eventId = new Date().toISOString();
      updatedEvents = [...events, { ...eventData, id: eventId } as TimelineEvent];
      setNewlyAddedEventId(eventId);
    }
    
    const sortedEvents = updatedEvents.sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
    setEvents(sortedEvents);
    setSelectedEventId(eventId);
    if(eventData.eventType && !activeFilters.has(eventData.eventType)){
      handleFilterChange(eventData.eventType)
    }

    setCurrentPage('timeline');
    setEventToEdit(null);
  }, [events, activeFilters, handleFilterChange]);
  
  const handleStartEdit = useCallback((event: TimelineEvent) => {
    setEventToEdit(event);
    setCurrentPage('editEvent');
  }, []);

  const handleDeleteEvent = useCallback((eventId: string) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
        setEvents(prevEvents => prevEvents.filter(e => e.id !== eventId));
    }
  }, []);
  
  const handleSuggestionClick = (eventId: string) => {
    const event = events.find(e => e.id === eventId);
    if(event && !activeFilters.has(event.eventType)) {
        handleFilterChange(event.eventType);
    }
    setSelectedEventId(eventId);
    setSearchQuery(''); 
  };

  useEffect(() => {
    if (newlyAddedEventId) {
      const timer = setTimeout(() => {
        setNewlyAddedEventId(null);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [newlyAddedEventId]);

  const handleEditTitle = () => {
    setTempTitle(timelineTitle);
    setIsEditingTitle(true);
  };

  const handleSaveTitle = () => {
    if (tempTitle.trim()) {
      setTimelineTitle(tempTitle.trim());
      setIsEditingTitle(false);
    }
  };

  const handleCancelEditTitle = () => {
    setIsEditingTitle(false);
  };
  
  const handleSaveToHistory = useCallback(() => {
    if (events.length === 0) {
      alert("Cannot save an empty timeline.");
      return;
    }

    const isUpdate = currentCollectionId && currentCollectionId.startsWith('user-');
    
    let collectionToSave: TimelineCollection;
    let updatedUserTimelines: TimelineCollection[];

    if (isUpdate) {
      collectionToSave = { id: currentCollectionId, title: timelineTitle, events: events };
      updatedUserTimelines = userTimelines.map(t => t.id === currentCollectionId ? collectionToSave : t);
    } else {
      collectionToSave = {
        id: `user-${Date.now()}`,
        title: timelineTitle,
        events: events,
      };
      updatedUserTimelines = [...userTimelines, collectionToSave];
      setCurrentCollectionId(collectionToSave.id);
    }

    try {
      localStorage.setItem('user_timelines', JSON.stringify(updatedUserTimelines));
      setUserTimelines(updatedUserTimelines);
      alert(`Timeline "${timelineTitle}" saved successfully!`);
    } catch (error) {
      console.error("Failed to save timeline to local storage:", error);
      alert("There was an error saving your timeline.");
    }
  }, [events, timelineTitle, userTimelines, currentCollectionId]);
  
  const prevEvent = selectedEventIndex !== -1 ? filteredEvents[(selectedEventIndex - 1 + filteredEvents.length) % filteredEvents.length] : null;
  const nextEvent = selectedEventIndex !== -1 ? filteredEvents[(selectedEventIndex + 1) % filteredEvents.length] : null;
  
  const highlightedEventIds = useMemo(() => 
    searchQuery.trim() ? searchResults.map(e => e.id) : [],
    [searchQuery, searchResults]
  );
  
  const combinedHistory = useMemo(() => {
    const staticIds = new Set(history.map(h => h.id));
    const uniqueUserTimelines = userTimelines.filter(t => !staticIds.has(t.id));
    return [...history, ...uniqueUserTimelines];
  }, [userTimelines]);

  if (currentPage === 'addEvent' || currentPage === 'editEvent') {
    return (
        <Suspense fallback={<div className="flex h-screen w-full items-center justify-center text-lg">Loading Form...</div>}>
            <EventForm onSaveEvent={handleSaveEvent} onCancel={() => { setCurrentPage('timeline'); setEventToEdit(null); }} eventToEdit={eventToEdit} />
        </Suspense>
    );
  }

  const renderEmptyState = () => (
    <div className="flex-grow flex flex-col items-center justify-center text-center p-8 bg-zinc-50 dark:bg-zinc-800/50">
        <h2 className="text-3xl font-bold text-zinc-700 dark:text-zinc-200">Welcome to Your Interactive Timeline</h2>
        <p className="mt-4 text-lg text-zinc-500 dark:text-zinc-400 max-w-2xl">
            Create a story, map a project, or chart historical events. Get started by adding your first event or loading an existing timeline from history.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4">
             <button
                onClick={() => setIsHistoryOpen(true)}
                className="px-6 py-3 bg-white dark:bg-zinc-700 border-2 border-zinc-700 dark:border-zinc-500 text-zinc-700 dark:text-zinc-100 font-semibold rounded-lg hover:bg-zinc-700 hover:text-white dark:hover:bg-zinc-600 transition-colors text-base"
            >
                Load from History
            </button>
            <button
                onClick={() => setCurrentPage('addEvent')}
                className="px-6 py-3 bg-zinc-700 dark:bg-zinc-200 text-white dark:text-zinc-900 font-semibold rounded-lg hover:bg-zinc-900 dark:hover:bg-white transition-colors text-base"
            >
                Add Your First Event
            </button>
        </div>

        <div className="mt-12 text-center">
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-4">Connect with the project</p>
            <div className="flex justify-center space-x-6">
                <a href="#" target="_blank" rel="noopener noreferrer" className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors" title="Twitter">
                    <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path>
                    </svg>
                </a>
                <a href="#" target="_blank" rel="noopener noreferrer" className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors" title="GitHub">
                    <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path fillRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.418 2.865 8.165 6.839 9.49.5.092.682-.217.682-.482 0-.237-.009-.868-.014-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.031-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.203 2.398.1 2.651.64.7 1.03 1.595 1.03 2.688 0 3.848-2.338 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.001 10.001 0 0022 12c0-5.523-4.477-10-10-10z" clipRule="evenodd" />
                    </svg>
                </a>
                <a href="#" target="_blank" rel="noopener noreferrer" className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors" title="LinkedIn">
                    <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                    </svg>
                </a>
            </div>
        </div>
    </div>
  );

  return (
    <div className="flex flex-col h-screen bg-white dark:bg-zinc-900 font-sans overflow-hidden">
      <HistoryPanel 
        isOpen={isHistoryOpen} 
        onClose={() => setIsHistoryOpen(false)} 
        history={combinedHistory} 
        onSelectTimeline={loadTimeline}
        onStartNew={startNewTimeline}
      />
      <header className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-2 w-full">
            {!isEditingTitle ? (
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-zinc-800 dark:text-zinc-100">{timelineTitle}</h1>
                <button onClick={handleEditTitle} title="Edit timeline title" className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 transition-colors p-1 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L16.732 3.732z" />
                  </svg>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 w-full flex-wrap">
                <input type="text" value={tempTitle} onChange={(e) => setTempTitle(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') handleSaveTitle(); if (e.key === 'Escape') handleCancelEditTitle(); }} className="text-2xl font-bold text-zinc-800 dark:text-zinc-100 flex-grow bg-transparent border-b-2 border-zinc-400 dark:border-zinc-500 focus:outline-none focus:border-zinc-800 dark:focus:border-zinc-100 py-1" autoFocus />
                <button onClick={handleSaveTitle} className="px-4 py-1 bg-zinc-700 dark:bg-zinc-200 text-white dark:text-zinc-900 font-semibold rounded-md hover:bg-zinc-900 dark:hover:bg-white transition-colors text-sm">Save</button>
                <button onClick={handleCancelEditTitle} className="px-4 py-1 bg-zinc-200 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-semibold rounded-md hover:bg-zinc-300 dark:hover:bg-zinc-600 transition-colors text-sm">Cancel</button>
              </div>
            )}
            {events.length > 0 && 
              <EventTypeFilter activeFilters={activeFilters} onFilterChange={handleFilterChange} />
            }
        </div>
        <div className="flex w-full sm:w-auto items-center justify-end flex-wrap gap-2 sm:gap-4 self-end sm:self-center">
          {events.length > 0 && 
            <SearchBar 
              query={searchQuery}
              results={searchResults}
              onQueryChange={setSearchQuery}
              onSuggestionClick={handleSuggestionClick}
            />
          }
          {events.length > 0 && (
              <button
                  onClick={() => setCurrentPage('addEvent')}
                  className="px-3 sm:px-4 py-2 text-sm font-semibold text-white dark:text-zinc-900 bg-zinc-700 dark:bg-zinc-200 rounded-md hover:bg-zinc-900 dark:hover:bg-white transition-colors"
              >
                  Add Event
              </button>
          )}
           <button
                onClick={handleSaveToHistory}
                disabled={events.length === 0}
                className="px-3 sm:px-4 py-2 text-sm font-semibold text-zinc-600 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-md hover:bg-zinc-200 dark:hover:bg-zinc-700 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
                Save to History
            </button>
          <button onClick={() => setIsHistoryOpen(true)} className="px-3 sm:px-4 py-2 text-sm font-semibold text-zinc-600 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-md hover:bg-zinc-200 dark:hover:bg-zinc-700 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors">
              History
          </button>
          <button onClick={toggleTheme} className="px-3 py-2 text-sm font-semibold text-zinc-600 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-md hover:bg-zinc-200 dark:hover:bg-zinc-700 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors" title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
              {theme === 'light' ? 
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg> :
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
              }
          </button>
        </div>
      </header>
      
      <main className="flex-grow flex flex-col py-4 sm:py-8 overflow-y-auto">
        {events.length > 0 && selectedEvent ? (
          <ContentDisplay
            event={selectedEvent}
            prevEventTitle={prevEvent?.title ?? ''}
            nextEventTitle={nextEvent?.title ?? ''}
            onPrev={goToPrevEvent}
            onNext={goToNextEvent}
            onEdit={handleStartEdit}
            onDelete={handleDeleteEvent}
          />
        ) : (events.length > 0 && !selectedEvent) ? (
          <div className="flex-grow flex flex-col items-center justify-center text-center p-8 bg-zinc-50 dark:bg-zinc-800/50">
            <h2 className="text-2xl font-bold text-zinc-700 dark:text-zinc-200">No events match your current filters.</h2>
            <p className="mt-2 text-lg text-zinc-500 dark:text-zinc-400 max-w-2xl">
                Try selecting more event types from the filter bar above to see more results.
            </p>
          </div>
        ) : renderEmptyState()}
      </main>
      
      <footer className="flex flex-col bg-zinc-50 dark:bg-zinc-800">
        <Timeline 
          events={filteredEvents} 
          selectedEventId={selectedEventId} 
          onSelectEvent={handleSelectEvent} 
          newlyAddedEventId={newlyAddedEventId}
          highlightedEventIds={highlightedEventIds}
        />
      </footer>
    </div>
  );
}

export default App;
