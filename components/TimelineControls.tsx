import React from 'react';

interface TimelineControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  zoomLevel: number;
  minZoom: number;
  maxZoom: number;
  onResetView: () => void;
  isResetEnabled: boolean;
  onGoToStart: () => void;
  isGoToStartEnabled: boolean;
}

export const TimelineControls: React.FC<TimelineControlsProps> = ({ onZoomIn, onZoomOut, zoomLevel, minZoom, maxZoom, onResetView, isResetEnabled, onGoToStart, isGoToStartEnabled }) => {
  const isMinZoom = zoomLevel <= minZoom;
  const isMaxZoom = zoomLevel >= maxZoom;
  
  const buttonClasses = "p-1 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent";

  return (
    <div className="absolute left-4 top-2 flex space-x-2 text-zinc-500 dark:text-zinc-400 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm p-1 rounded-md border border-zinc-200 dark:border-zinc-700 shadow-sm z-10">
      <button onClick={onZoomIn} title="Zoom In" className={buttonClasses} disabled={isMaxZoom}>
        {/* FIX: Removed duplicate and invalid attributes from SVG element. */}
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" /></svg>
      </button>
      <button onClick={onZoomOut} title="Zoom Out" className={buttonClasses} disabled={isMinZoom}>
        {/* FIX: Removed duplicate and invalid attributes from SVG element. */}
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM13 10H7" /></svg>
      </button>
      <button onClick={onResetView} title="Center on selected event" className={buttonClasses} disabled={!isResetEnabled}>
        {/* FIX: Removed duplicate and invalid attributes from SVG element. */}
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h5M20 20v-5h-5" /></svg>
      </button>
      <button onClick={onGoToStart} title="Go to Start" className={buttonClasses} disabled={!isGoToStartEnabled}>
        {/* FIX: Removed duplicate and invalid attributes from SVG element. */}
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1V10a1 1 0 00-1-1H7a1 1 0 00-1 1v10a1 1 0 001 1h2a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1h2a1 1 0 001-1z" /></svg>
      </button>
    </div>
  );
};