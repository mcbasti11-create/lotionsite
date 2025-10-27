import React, { useState } from 'react';
import { useLotionContext } from '../context/LotionContext';

interface OnboardingModalProps {
    onClose: () => void;
}

const OnboardingModal: React.FC<OnboardingModalProps> = ({ onClose }) => {
    const { updateUser } = useLotionContext();
    const [name, setName] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim()) {
            // FIX: The `updateUser` function expects `firstName` and `lastName` properties, not a single `name`.
            // The full name from the input is split to provide the correct properties.
            const nameParts = name.trim().split(/\s+/);
            const firstName = nameParts.shift() || '';
            const lastName = nameParts.join(' ');
            updateUser({ firstName, lastName });
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center">
            <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-2xl w-full max-w-md mx-4">
                <h1 className="text-3xl font-bold mb-2">Willkommen bei Lotion!</h1>
                <p className="text-gray-600 dark:text-gray-300 mb-6">Lass uns alles einrichten. Wie sollen wir dich nennen?</p>
                <form onSubmit={handleSubmit}>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Gib deinen Namen ein"
                        className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 text-lg"
                        autoFocus
                    />
                    <button
                        type="submit"
                        disabled={!name.trim()}
                        className="w-full mt-6 bg-primary-600 text-white px-4 py-3 rounded-md font-bold text-lg disabled:bg-primary-300 disabled:cursor-not-allowed hover:bg-primary-700 transition-colors"
                    >
                        Weiter
                    </button>
                </form>
            </div>
        </div>
    );
};

export default OnboardingModal;