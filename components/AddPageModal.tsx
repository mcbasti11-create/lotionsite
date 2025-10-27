import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLotionContext } from '../context/LotionContext';
import { DocumentTextIcon } from './icons';

interface AddPageModalProps {
  subjectId: string;
  onClose: () => void;
}

const AddPageModal: React.FC<AddPageModalProps> = ({ subjectId, onClose }) => {
    const { addPage, templates } = useLotionContext();
    const navigate = useNavigate();
    const [title, setTitle] = useState('');
    const [selectedTemplateId, setSelectedTemplateId] = useState<string>('blank');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (title.trim() && subjectId) {
            const newPage = addPage(subjectId, title.trim(), selectedTemplateId === 'blank' ? undefined : selectedTemplateId);
            navigate(`/p/${newPage.id}`);
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center" onClick={onClose}>
            <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-2xl w-full max-w-lg mx-4" onClick={e => e.stopPropagation()}>
                <h1 className="text-2xl font-bold mb-4">Neue Seite hinzufügen</h1>
                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label htmlFor="pageTitle" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Seitentitel</label>
                        <input
                            id="pageTitle"
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="z.B. Vorlesungsnotizen zur Dualität"
                            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
                            autoFocus
                        />
                    </div>
                    
                    <div className="mb-6">
                         <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Mit einer Vorlage beginnen</label>
                         <div className="space-y-2 max-h-48 overflow-y-auto p-1 border border-gray-200 dark:border-gray-700 rounded-md">
                            <button
                                type="button"
                                onClick={() => setSelectedTemplateId('blank')}
                                className={`w-full text-left p-2 rounded-md flex items-center gap-2 ${selectedTemplateId === 'blank' ? 'bg-primary-500 text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                            >
                                <DocumentTextIcon /> Leere Seite
                            </button>
                            {templates.map(template => (
                                <button
                                    key={template.id}
                                    type="button"
                                    onClick={() => setSelectedTemplateId(template.id)}
                                    className={`w-full text-left p-2 rounded-md flex items-center gap-2 ${selectedTemplateId === template.id ? 'bg-primary-500 text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                                >
                                    <DocumentTextIcon /> {template.name}
                                </button>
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
                            disabled={!title.trim()}
                            className="px-4 py-2 rounded-md bg-primary-600 text-white font-semibold disabled:bg-primary-300 disabled:cursor-not-allowed hover:bg-primary-700 transition-colors"
                        >
                            Seite erstellen
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddPageModal;