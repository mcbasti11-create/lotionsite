import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLotionContext } from '../context/LotionContext';
import { DocumentTextIcon } from './icons';

interface QuickSwitcherProps {
  isOpen: boolean;
  onClose: () => void;
}

const QuickSwitcher: React.FC<QuickSwitcherProps> = ({ isOpen, onClose }) => {
  const { pages } = useLotionContext();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const filteredPages = pages.filter(page =>
    !page.inTrash && page.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    if (isOpen) {
      setSearchTerm('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex(prev => (prev + 1) % (filteredPages.length || 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex(prev => (prev - 1 + (filteredPages.length || 1)) % (filteredPages.length || 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const selectedPage = filteredPages[activeIndex];
        if (selectedPage) {
          navigate(`/p/${selectedPage.id}`);
          onClose();
        }
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, activeIndex, filteredPages, navigate, onClose]);

  useEffect(() => {
    // Scroll the active item into view
    if (resultsRef.current) {
        const activeElement = resultsRef.current.children[activeIndex] as HTMLElement;
        if (activeElement) {
            activeElement.scrollIntoView({ block: 'nearest' });
        }
    }
  }, [activeIndex]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-start justify-center pt-20" onClick={onClose}>
      <div
        className="bg-white dark:bg-gray-800 rounded-lg shadow-2xl w-full max-w-lg mx-4 flex flex-col max-h-[60vh]"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-3 border-b border-gray-200 dark:border-gray-700">
          <input
            ref={inputRef}
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Gehe zu Seite..."
            className="w-full bg-transparent focus:outline-none text-lg"
          />
        </div>
        <div ref={resultsRef} className="flex-1 overflow-y-auto p-2">
          {filteredPages.length > 0 ? (
            filteredPages.map((page, index) => (
              <div
                key={page.id}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => {
                  navigate(`/p/${page.id}`);
                  onClose();
                }}
                className={`p-3 flex items-center space-x-3 rounded-md cursor-pointer ${
                  index === activeIndex ? 'bg-primary-500 text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                <DocumentTextIcon className="w-5 h-5 flex-shrink-0" />
                <span className="truncate">{page.title}</span>
              </div>
            ))
          ) : (
            <div className="p-6 text-center text-gray-500">Keine Seiten gefunden.</div>
          )}
        </div>
         <div className="p-2 border-t border-gray-200 dark:border-gray-700 text-xs text-gray-400 flex justify-between">
            <span><kbd className="font-sans border rounded px-1.5 py-0.5 text-xs bg-gray-100 dark:bg-gray-900 dark:border-gray-600">↑</kbd> <kbd className="font-sans border rounded px-1.5 py-0.5 text-xs bg-gray-100 dark:bg-gray-900 dark:border-gray-600">↓</kbd> navigieren</span>
            <span><kbd className="font-sans border rounded px-1.5 py-0.5 text-xs bg-gray-100 dark:bg-gray-900 dark:border-gray-600">↵</kbd> öffnen</span>
        </div>
      </div>
    </div>
  );
};

export default QuickSwitcher;