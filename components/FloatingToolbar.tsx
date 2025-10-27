
import React, { useState } from 'react';
import { transformTextWithAi } from '../services/geminiService';
import { WandIcon, ArrowDownRightAndArrowUpLeftIcon, ArrowUpLeftAndArrowDownRightIcon, XIcon } from './icons';

interface FloatingToolbarProps {
  selection: {
    start: number;
    end: number;
    text: string;
    rect: DOMRect | null;
  };
  onAction: (newText: string) => void;
  onClose: () => void;
}

const FloatingToolbar: React.FC<FloatingToolbarProps> = ({ selection, onAction, onClose }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [actionType, setActionType] = useState<'improve' | 'shorten' | 'expand' | null>(null);

  if (!selection.rect) return null;

  const handleAction = async (action: 'improve' | 'shorten' | 'expand') => {
    setIsLoading(true);
    setActionType(action);
    const result = await transformTextWithAi(selection.text, action);
    if (!result.startsWith('Error:')) {
      onAction(result);
    } else {
        alert(result); // Show error to the user
    }
    setIsLoading(false);
    setActionType(null);
  };

  const style: React.CSSProperties = {
    position: 'absolute',
    top: `${selection.rect.top - 50}px`,
    left: `${selection.rect.left + (selection.rect.width / 2)}px`,
    transform: 'translateX(-50%)',
    zIndex: 10,
  };

  const ActionButton: React.FC<{
      action: 'improve' | 'shorten' | 'expand';
      label: string;
      children: React.ReactNode;
  }> = ({ action, label, children }) => (
    <button
        onClick={() => handleAction(action)}
        disabled={isLoading}
        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20 disabled:text-white/50"
        aria-label={label}
        title={label}
    >
        {isLoading && actionType === action ? (
            <div className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin"></div>
        ) : (
            children
        )}
        <span>{label}</span>
    </button>
  );

  return (
    <div style={style} className="bg-gray-800 text-white rounded-lg shadow-2xl flex items-center divide-x divide-gray-600">
        <ActionButton action="improve" label="Improve"><WandIcon /></ActionButton>
        <ActionButton action="shorten" label="Shorten"><ArrowDownRightAndArrowUpLeftIcon /></ActionButton>
        <ActionButton action="expand" label="Expand"><ArrowUpLeftAndArrowDownRightIcon /></ActionButton>
        <button onClick={onClose} className="px-2 py-1.5 hover:bg-white/20"><XIcon className="w-4 h-4" /></button>
    </div>
  );
};

export default FloatingToolbar;
