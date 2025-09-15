import React, { useState, useEffect } from 'react';
import { TimelineEvent, MediaType } from '../types';

interface ContentDisplayProps {
  event: TimelineEvent | null;
  prevEventTitle: string;
  nextEventTitle: string;
  onPrev: () => void;
  onNext: () => void;
  onEdit: (event: TimelineEvent) => void;
  onDelete: (eventId: string) => void;
}

const getEmbeddableVideoUrl = (url: string): string => {
  if (!url) return '';
  let videoId: string | null = null;

  // Test for standard youtube.com/watch?v= or youtu.be/ links
  const youtubeRegex = /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
  const match = url.match(youtubeRegex);
  
  if (match && match[1]) {
    videoId = match[1];
    return `https://www.youtube.com/embed/${videoId}`;
  }
  
  // If it's not a standard YouTube URL, assume it's already embeddable (e.g., Vimeo)
  return url;
};

const MediaDisplay: React.FC<{ event: TimelineEvent }> = ({ event }) => {
  switch (event.media.type) {
    case MediaType.Video:
      const embedUrl = getEmbeddableVideoUrl(event.media.url);
      return (
        <div className="w-full h-full bg-black">
          <iframe
            src={embedUrl}
            title={event.title}
            className="w-full h-full"
            frameBorder="0"
            allow="autoplay; fullscreen; picture-in-picture; web-share"
            allowFullScreen
          ></iframe>
        </div>
      );
    case MediaType.Image:
      return (
        <div className="w-full h-full bg-zinc-200 dark:bg-zinc-800">
          <img src={event.media.url} alt={event.title} className="w-full h-full object-cover" />
        </div>
      );
    case MediaType.Quote:
      return (
        <div className="w-full h-full bg-zinc-800 dark:bg-black text-white flex items-center justify-center p-8">
          <blockquote className="text-xl sm:text-2xl md:text-3xl font-serif italic text-center break-words">
            {event.media.caption}
          </blockquote>
        </div>
      );
    case MediaType.Text:
       return (
        <div className="w-full h-full bg-zinc-100 dark:bg-zinc-700 flex items-center justify-center p-8">
          <p className="text-lg sm:text-xl md:text-2xl text-zinc-600 dark:text-zinc-300 text-center break-words">
            {event.description}
          </p>
        </div>
      );
    default:
      return <div className="w-full h-full bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center">No media available</div>;
  }
};

const formatDate = (dateString: string | undefined): string | null => {
    if (!dateString) return null;
    
    // Check if the string is just a 4-digit year
    if (dateString.length === 4 && /^\d{4}$/.test(dateString)) {
        return dateString;
    }
    
    // Otherwise, format it as a full date
    const date = new Date(dateString);
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' };
    return date.toLocaleDateString('en-US', options);
}

export const ContentDisplay: React.FC<ContentDisplayProps> = ({ event, prevEventTitle, nextEventTitle, onPrev, onNext, onEdit, onDelete }) => {
  if (!event) return null;

  const [isOverlayVisible, setIsOverlayVisible] = useState(false);

  useEffect(() => {
    setIsOverlayVisible(false);
  }, [event.id]);

  const formattedStartDate = formatDate(event.startDate);
  const formattedEndDate = formatDate(event.endDate);

  return (
    <div className="w-full max-w-7xl mx-auto flex-grow grid grid-cols-[auto_1fr_auto] items-center gap-1 sm:gap-2 md:gap-4 px-1 sm:px-2 md:px-4">
      {/* Previous Button */}
      <button 
        onClick={onPrev} 
        className="z-10 flex flex-col justify-center items-center w-16 sm:w-24 h-full group text-center transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/50 rounded-lg"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 md:h-8 md:w-8 text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-800 dark:group-hover:text-zinc-200 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        <span className="hidden sm:block text-xs text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-800 dark:group-hover:text-zinc-200 uppercase tracking-widest mt-2 w-full truncate px-1">{prevEventTitle}</span>
      </button>

      {/* Main Content */}
      <div className="w-full h-full grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8 lg:gap-12 items-center">
        <div className="flex flex-col order-2 md:order-1 w-full">
          <div className="shadow-lg dark:shadow-none dark:border dark:border-zinc-700 rounded-lg overflow-hidden">
            <div className="relative aspect-video group/media">
              <MediaDisplay event={event} />
              {isOverlayVisible && event.overlay && (
                <div className="absolute inset-0 transition-opacity duration-500 animate-fade-in-scale pointer-events-none">
                  <img
                    src={event.overlay.url}
                    alt={event.overlay.label}
                    className="w-full h-full object-cover opacity-80 mix-blend-lighten"
                  />
                  <span className="absolute bottom-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
                    {event.overlay.label}
                  </span>
                </div>
              )}
              {event.overlay && (
                <button
                  onClick={() => setIsOverlayVisible(v => !v)}
                  title={isOverlayVisible ? `Hide ${event.overlay?.label}` : `Show ${event.overlay?.label}`}
                  aria-pressed={isOverlayVisible}
                  className="absolute top-3 right-3 z-10 p-2 rounded-full bg-black/40 text-white hover:bg-black/60 focus:bg-black/60 transition-all duration-200 opacity-0 group-hover/media:opacity-100 focus:opacity-100"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </button>
              )}
            </div>
          </div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2 text-center break-words">{event.media.caption}</p>
        </div>
        
        <div className="order-1 md:order-2 w-full">
          <p className="text-xs sm:text-sm font-semibold text-zinc-500 dark:text-zinc-400">
            {formattedStartDate}
            {formattedEndDate && ` - ${formattedEndDate}`}
          </p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-zinc-900 dark:text-zinc-100 mt-1 sm:mt-2 mb-2 sm:mb-4 leading-tight break-words">{event.title}</h2>
          <div className="mb-4 flex items-center space-x-2 sm:space-x-3 flex-wrap gap-y-2">
              <button 
                onClick={() => onEdit(event)}
                className="px-4 py-2 text-sm font-semibold text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 rounded-md hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors border border-zinc-200 dark:border-zinc-700 flex items-center space-x-2"
              >
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L16.732 3.732z" />
                </svg>
                <span>Edit</span>
              </button>
              <button
                onClick={() => onDelete(event.id)}
                className="px-4 py-2 text-sm font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded-md hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors border border-red-100 dark:border-red-900/30 flex items-center space-x-2"
              >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  <span>Delete</span>
              </button>
          </div>
          <p className="text-sm sm:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed break-words">{event.description}</p>
        </div>
      </div>

      {/* Next Button */}
      <button 
        onClick={onNext} 
        className="z-10 flex flex-col justify-center items-center w-16 sm:w-24 h-full group text-center transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/50 rounded-lg"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 md:h-8 md:w-8 text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-800 dark:group-hover:text-zinc-200 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        <span className="hidden sm:block text-xs text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-800 dark:group-hover:text-zinc-200 uppercase tracking-widest mt-2 w-full truncate px-1">{nextEventTitle}</span>
      </button>
    </div>
  );
};