import React from 'react';
import { TimelineCollection } from '../types';

interface HistoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  history: TimelineCollection[];
  onSelectTimeline: (timeline: TimelineCollection) => void;
  onStartNew: () => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({ isOpen, onClose, history, onSelectTimeline, onStartNew }) => {
  if (!isOpen) return null;

  const handleSelect = (timeline: TimelineCollection) => {
    onSelectTimeline(timeline);
    onClose();
  };

  const handleStartNew = () => {
    onStartNew();
    onClose();
  };

  return (
    <>
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity"
        onClick={onClose}
      ></div>
      
      {/* Panel */}
      <div 
        className={`fixed top-0 right-0 h-full w-full max-w-sm bg-white dark:bg-zinc-900 shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="history-panel-title"
      >
        <div className="flex flex-col h-full">
          <header className="flex items-center justify-between p-4 border-b border-zinc-200 dark:border-zinc-700">
            <h2 id="history-panel-title" className="text-xl font-bold text-zinc-800 dark:text-zinc-100">Load a Timeline</h2>
            <button 
              onClick={onClose} 
              className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              aria-label="Close history panel"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-zinc-600 dark:text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </header>
          
          <div className="flex-grow overflow-y-auto p-4">
             <button 
              onClick={handleStartNew}
              className="w-full text-center p-4 mb-4 border-2 border-dashed border-zinc-300 dark:border-zinc-600 rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-500 transition-all"
            >
              <span className="font-semibold">+ Create New Timeline</span>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">Start with a blank canvas</p>
            </button>
            <ul className="space-y-3">
              {history.map(timeline => (
                <li key={timeline.id}>
                  <button 
                    onClick={() => handleSelect(timeline)}
                    className="w-full text-left p-4 border border-zinc-200 dark:border-zinc-700 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 focus:outline-none focus:ring-2 focus:ring-zinc-500 transition-all"
                  >
                    <h3 className="font-semibold text-zinc-800 dark:text-zinc-100">{timeline.title}</h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">{timeline.events.length} events</p>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </>
  );
};