

import React, { useState, useRef } from 'react';
import { useLotionContext } from '../context/LotionContext';
import { SunIcon, MoonIcon, DownloadIcon, UploadIcon, XIcon, UserCircleIcon } from './icons';

interface SettingsModalProps {
    onClose: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ onClose }) => {
    const { settings, updateSettings, toggleTheme, exportData, importData, chatUsage, increaseChatLimit, user } = useLotionContext();
    const [activeTab, setActiveTab] = useState('appearance');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleColorChange = (color: string) => {
        updateSettings({ accentColor: color });
    };
    
    const handleFontFamilyChange = (font: string) => {
        updateSettings({ fontFamily: font });
    };

    const handleFontSizeChange = (size: string) => {
        updateSettings({ fontSize: size });
    };

    const handleExport = () => {
        const json = exportData();
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `lotion-backup-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };
    
    const handleImportClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const text = e.target?.result as string;
                if(importData(text)) {
                    alert("Daten erfolgreich importiert!");
                    onClose();
                }
            };
            reader.readAsText(file);
        }
    };
    
    const usagePercentage = Math.min((chatUsage.count / chatUsage.limit) * 100, 100);

    const accentColors = ['#3b82f6', '#ef4444', '#f97316', '#eab308', '#22c55e', '#14b8a6', '#8b5cf6', '#ec4899'];
    const fontFamilies = [{id: 'font-sans', name: 'Sans-Serif'}, {id: 'font-serif', name: 'Serif'}, {id: 'font-mono', name: 'Monospace'}];
    const fontSizes = [{id: 'text-sm', name: 'Klein'}, {id: 'text-base', name: 'Mittel'}, {id: 'text-lg', name: 'Groß'}];


    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center" onClick={onClose}>
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-2xl w-full max-w-2xl mx-4 flex flex-col max-h-[90vh]" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                    <h1 className="text-xl font-bold">Einstellungen</h1>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600"><XIcon /></button>
                </header>
                <div className="flex flex-1 min-h-0">
                    <nav className="w-48 border-r border-gray-200 dark:border-gray-700 p-2">
                        <button onClick={() => setActiveTab('appearance')} className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium ${activeTab === 'appearance' ? 'bg-gray-100 dark:bg-gray-700' : ''}`}>Erscheinungsbild</button>
                        <button onClick={() => setActiveTab('account')} className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium ${activeTab === 'account' ? 'bg-gray-100 dark:bg-gray-700' : ''}`}>Konto</button>
                        <button onClick={() => setActiveTab('data')} className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium ${activeTab === 'data' ? 'bg-gray-100 dark:bg-gray-700' : ''}`}>Daten</button>
                    </nav>
                    <main className="flex-1 p-6 overflow-y-auto">
                        {activeTab === 'appearance' && (
                            <div className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Thema</label>
                                    <button onClick={toggleTheme} className="w-full flex items-center justify-center p-2 rounded-md border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                                        {settings.theme === 'light' ? <MoonIcon /> : <SunIcon />}
                                        <span className="ml-2 text-sm font-medium">Zu {settings.theme === 'light' ? 'dunklem' : 'hellem'} Modus wechseln</span>
                                    </button>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Akzentfarbe</label>
                                    <div className="flex flex-wrap gap-2">
                                        {accentColors.map(color => (
                                            <button key={color} onClick={() => handleColorChange(color)} className={`w-8 h-8 rounded-full transition-transform transform hover:scale-110 ${settings.accentColor === color ? 'ring-2 ring-offset-2 ring-primary-500 dark:ring-offset-gray-800' : ''}`} style={{backgroundColor: color}}></button>
                                        ))}
                                    </div>
                                </div>
                                 <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Schriftart</label>
                                    <div className="flex space-x-2 rounded-md border border-gray-300 dark:border-gray-600 p-1">
                                        {fontFamilies.map(font => (
                                            <button key={font.id} onClick={() => handleFontFamilyChange(font.id)} className={`flex-1 px-3 py-1 rounded text-sm ${settings.fontFamily === font.id ? 'bg-primary-500 text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}>{font.name}</button>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Schriftgröße</label>
                                    <div className="flex space-x-2 rounded-md border border-gray-300 dark:border-gray-600 p-1">
                                        {fontSizes.map(size => (
                                            <button key={size.id} onClick={() => handleFontSizeChange(size.id)} className={`flex-1 px-3 py-1 rounded text-sm ${settings.fontSize === size.id ? 'bg-primary-500 text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}>{size.name}</button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                        {activeTab === 'account' && (
                             <div className="space-y-6">
                                <div>
                                    <h3 className="text-lg font-semibold mb-4">Kontoinformationen</h3>
                                    <div className="space-y-3 text-sm">
                                        <div className="flex"><p className="w-24 font-medium text-gray-500 dark:text-gray-400">Vorname:</p> <p>{user.firstName}</p></div>
                                        <div className="flex"><p className="w-24 font-medium text-gray-500 dark:text-gray-400">Nachname:</p> <p>{user.lastName}</p></div>
                                    </div>
                                </div>
                                <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                                    <h3 className="text-lg font-semibold mb-2">KI-Chatbot-Nutzung</h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">Deine aktuelle Nutzung des KI-Assistenten.</p>
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-sm font-medium">
                                            <span>{chatUsage.count} / {chatUsage.limit} Nachrichten</span>
                                            <span>{Math.round(usagePercentage)}%</span>
                                        </div>
                                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                                            <div className="bg-primary-600 h-2.5 rounded-full" style={{width: `${usagePercentage}%`}}></div>
                                        </div>
                                    </div>
                                    <button 
                                        onClick={() => increaseChatLimit(50)} 
                                        className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-md bg-primary-600 text-white font-semibold hover:bg-primary-700 transition-colors"
                                    >
                                        Limit um 50 erhöhen
                                    </button>
                                </div>
                            </div>
                        )}
                        {activeTab === 'data' && (
                             <div className="space-y-6">
                                <div>
                                    <h3 className="text-lg font-semibold mb-2">Daten exportieren</h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">Lade alle deine Fächer, Seiten und Aufgaben als einzelne JSON-Datei herunter.</p>
                                    <button onClick={handleExport} className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-gray-700 text-white font-semibold hover:bg-gray-800 transition-colors">
                                        <DownloadIcon />
                                        Alle Daten exportieren
                                    </button>
                                </div>
                                <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                                    <h3 className="text-lg font-semibold mb-2 text-red-600 dark:text-red-400">Daten importieren</h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-3"><strong className="text-red-500">Achtung:</strong> Dies überschreibt alle deine aktuellen Daten.</p>
                                    <button onClick={handleImportClick} className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-red-600 text-white font-semibold hover:bg-red-700 transition-colors">
                                        <UploadIcon />
                                        Aus Datei importieren
                                    </button>
                                    <input type="file" ref={fileInputRef} onChange={handleFileImport} className="hidden" accept="application/json" />
                                </div>
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
};

export default SettingsModal;
