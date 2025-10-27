import React, { useState } from 'react';
import { useLotionContext } from '../context/LotionContext';

interface AddClassModalProps {
    onClose: () => void;
}

const colorMap: { [key: string]: string } = {
    'red': 'bg-red-500',
    'orange': 'bg-orange-500',
    'yellow': 'bg-yellow-500',
    'green': 'bg-green-500',
    'teal': 'bg-teal-500',
    'blue': 'bg-blue-500',
    'indigo': 'bg-indigo-500',
    'purple': 'bg-purple-500',
    'pink': 'bg-pink-500',
};

const AddClassModal: React.FC<AddClassModalProps> = ({ onClose }) => {
    const { addClass } = useLotionContext();
    const [name, setName] = useState('');
    const [selectedColor, setSelectedColor] = useState('blue');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim()) {
            addClass(name.trim(), selectedColor);
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center" onClick={onClose}>
            <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-2xl w-full max-w-md mx-4" onClick={e => e.stopPropagation()}>
                <h1 className="text-2xl font-bold mb-4">Neues Fach hinzufügen</h1>
                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label htmlFor="className" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name des Fachs</label>
                        <input
                            id="className"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="z.B. Quantenphysik"
                            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
                            autoFocus
                        />
                    </div>
                    
                    <div className="mb-6">
                         <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Farbe</label>
                         <div className="flex flex-wrap gap-2">
                            {Object.entries(colorMap).map(([colorValue, className]) => (
                                <button
                                    key={colorValue}
                                    type="button"
                                    onClick={() => setSelectedColor(colorValue)}
                                    className={`w-8 h-8 rounded-full ${className} transition-transform transform hover:scale-110 ${selectedColor === colorValue ? 'ring-2 ring-offset-2 ring-primary-500 dark:ring-offset-gray-800' : ''}`}
                                    aria-label={`Farbe ${colorValue} auswählen`}
                                ></button>
                            ))}
                         </div>
                    </div>

                    <div className="flex justify-end space-x-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded-md bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500"
                        >
                            Abbrechen
                        </button>
                        <button
                            type="submit"
                            disabled={!name.trim()}
                            className="px-4 py-2 rounded-md bg-primary-600 text-white font-semibold disabled:bg-primary-300 disabled:cursor-not-allowed hover:bg-primary-700 transition-colors"
                        >
                            Fach hinzufügen
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddClassModal;