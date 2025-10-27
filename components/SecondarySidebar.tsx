import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLotionContext } from '../context/LotionContext';
import { FolderIcon, DocumentTextIcon, PlusIcon } from './icons';
import AddPageModal from './AddPageModal';

const SecondarySidebar: React.FC = () => {
    const { 
        classes, 
        subjects, 
        pages, 
        activeClassId, 
        activeSubjectId, 
        setActiveSubjectId,
        addSubject,
    } = useLotionContext();
    const navigate = useNavigate();
    const [isAddingSubject, setIsAddingSubject] = useState(false);
    const [newSubjectName, setNewSubjectName] = useState('');
    const [isAddPageModalOpen, setIsAddPageModalOpen] = useState(false);
    const [subjectForNewPage, setSubjectForNewPage] = useState<string | null>(null);

    const activeClass = classes.find(c => c.id === activeClassId);
    const classSubjects = subjects.filter(s => s.classId === activeClassId);
    
    // Filter out pages that are in the trash
    const visiblePages = pages.filter(p => !p.inTrash);

    const handleOpenAddPageModal = (subjectId: string) => {
        setSubjectForNewPage(subjectId);
        setIsAddPageModalOpen(true);
    };

    const handleAddSubject = (e: React.FormEvent) => {
        e.preventDefault();
        if (newSubjectName.trim() && activeClassId) {
            addSubject(activeClassId, newSubjectName.trim());
            setNewSubjectName('');
            setIsAddingSubject(false);
        }
    };

    if (!activeClass) {
        return <div className="w-72 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700" />;
    }

    return (
        <>
        {isAddPageModalOpen && subjectForNewPage && (
            <AddPageModal 
                subjectId={subjectForNewPage}
                onClose={() => setIsAddPageModalOpen(false)} 
            />
        )}
        <div className="w-72 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                    <h2 className="font-bold text-xl truncate">{activeClass.name}</h2>
                    <button
                        onClick={() => setIsAddingSubject(prev => !prev)}
                        className="p-1 rounded text-gray-500 hover:bg-gray-200 dark:text-gray-400 dark:hover:bg-gray-600"
                        aria-label="Thema hinzufügen"
                    >
                        <PlusIcon className="w-5 h-5" />
                    </button>
                </div>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
                {isAddingSubject && (
                    <form onSubmit={handleAddSubject} className="p-2 mb-2">
                        <input
                            type="text"
                            value={newSubjectName}
                            onChange={(e) => setNewSubjectName(e.target.value)}
                            placeholder="Neues Thema..."
                            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                            autoFocus
                            onBlur={() => {
                                if (!newSubjectName) setIsAddingSubject(false);
                            }}
                        />
                        <button type="submit" className="hidden">Hinzufügen</button>
                    </form>
                )}
                {classSubjects.map(subject => {
                    const subjectPages = visiblePages.filter(p => p.subjectId === subject.id);
                    return (
                        <div key={subject.id} className="mb-4">
                            <div className="flex items-center justify-between px-2 py-1">
                                <button
                                    onClick={() => setActiveSubjectId(subject.id)}
                                    className="flex items-center space-x-2 text-sm font-semibold text-gray-700 dark:text-gray-200"
                                >
                                    <FolderIcon />
                                    <span>{subject.name}</span>
                                </button>
                                <button 
                                    onClick={() => handleOpenAddPageModal(subject.id)}
                                    className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-600"
                                >
                                    <PlusIcon className="w-4 h-4" />
                                </button>
                            </div>
                            <div className="mt-1 space-y-1 pl-4">
                                {subjectPages.map(page => (
                                    <button
                                        key={page.id}
                                        onClick={() => navigate(`/p/${page.id}`)}
                                        className="w-full flex items-center space-x-3 px-3 py-2 text-left rounded-md text-sm font-medium transition-colors text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                                    >
                                        <DocumentTextIcon className="w-4 h-4"/>
                                        <span className="truncate">{page.title}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
        </>
    );
};

export default SecondarySidebar;