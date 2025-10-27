import React, { useState, useMemo } from 'react';
import { useLotionContext } from '../context/LotionContext';
import { TrashIcon, DocumentTextIcon, ArrowUturnLeftIcon } from './icons';
import { useNavigate } from 'react-router-dom';

const TrashView: React.FC = () => {
    const { pages, restorePages, permanentlyDeletePages, emptyTrash } = useLotionContext();
    const navigate = useNavigate();
    const [selectedPageIds, setSelectedPageIds] = useState<string[]>([]);
    
    const trashedPages = useMemo(() => {
        return [...pages]
            .filter(p => p.inTrash)
            .sort((a, b) => new Date(b.deletedAt!).getTime() - new Date(a.deletedAt!).getTime());
    }, [pages]);

    const handleSelectPage = (pageId: string) => {
        setSelectedPageIds(prev =>
            prev.includes(pageId) ? prev.filter(id => id !== pageId) : [...prev, pageId]
        );
    };

    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            setSelectedPageIds(trashedPages.map(p => p.id));
        } else {
            setSelectedPageIds([]);
        }
    };

    const handleRestore = () => {
        if (selectedPageIds.length > 0) {
            restorePages(selectedPageIds);
            setSelectedPageIds([]);
        }
    };
    
    const handlePermanentDelete = () => {
        if (selectedPageIds.length > 0 && window.confirm(`Möchtest du ${selectedPageIds.length} Seite(n) wirklich endgültig löschen? Diese Aktion kann nicht rückgängig gemacht werden.`)) {
            permanentlyDeletePages(selectedPageIds);
            setSelectedPageIds([]);
        }
    };
    
    const handleEmptyTrash = () => {
        if (trashedPages.length > 0 && window.confirm('Möchtest du den Papierkorb wirklich leeren? Alle Seiten werden endgültig gelöscht.')) {
            emptyTrash();
            setSelectedPageIds([]);
        }
    };

    return (
        <div className="p-4 md:p-8 h-full flex flex-col">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-4xl font-bold">Papierkorb</h1>
                {trashedPages.length > 0 && (
                     <button
                        onClick={handleEmptyTrash}
                        className="px-4 py-2 text-sm font-semibold text-white bg-red-600 rounded-md hover:bg-red-700 disabled:opacity-50"
                        disabled={trashedPages.length === 0}
                    >
                        Papierkorb leeren
                    </button>
                )}
            </div>
            
            {trashedPages.length > 0 ? (
                <>
                <div className="flex items-center justify-between p-2 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 rounded-t-lg">
                    <div className="flex items-center">
                        <input
                            type="checkbox"
                            className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                            onChange={handleSelectAll}
                            checked={selectedPageIds.length === trashedPages.length && trashedPages.length > 0}
                        />
                         <span className="ml-3 text-sm font-medium">{selectedPageIds.length} ausgewählt</span>
                    </div>
                    {selectedPageIds.length > 0 && (
                        <div className="flex items-center gap-2">
                             <button onClick={handleRestore} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600">
                                <ArrowUturnLeftIcon className="w-4 h-4" /> Wiederherstellen
                            </button>
                             <button onClick={handlePermanentDelete} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md text-red-700 dark:text-red-400 bg-red-100 dark:bg-red-900/40 hover:bg-red-200 dark:hover:bg-red-900/60">
                                <TrashIcon className="w-4 h-4" /> Endgültig löschen
                            </button>
                        </div>
                    )}
                </div>
                <div className="flex-1 overflow-y-auto">
                    {trashedPages.map(page => (
                        <div key={page.id} className={`flex items-center p-3 border-b border-gray-200 dark:border-gray-700 ${selectedPageIds.includes(page.id) ? 'bg-primary-500/10' : ''}`}>
                             <input
                                type="checkbox"
                                className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500 mr-4"
                                checked={selectedPageIds.includes(page.id)}
                                onChange={() => handleSelectPage(page.id)}
                            />
                            <DocumentTextIcon className="w-5 h-5 text-gray-400 mr-3" />
                            <div className="flex-1">
                                <p className="font-medium truncate">{page.title}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                    Gelöscht am: {new Date(page.deletedAt!).toLocaleDateString('de-DE')}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
                </>
            ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center text-gray-500 dark:text-gray-400">
                    <TrashIcon className="w-16 h-16 mb-4" />
                    <h2 className="text-2xl font-semibold">Der Papierkorb ist leer</h2>
                    <p>Gelöschte Seiten werden hier angezeigt.</p>
                </div>
            )}
        </div>
    );
};

export default TrashView;