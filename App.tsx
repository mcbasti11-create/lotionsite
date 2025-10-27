
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LotionProvider, useLotionContext } from './context/LotionContext';
import PrimarySidebar from './components/PrimarySidebar';
import SecondarySidebar from './components/SecondarySidebar';
import TaskPanel from './components/TaskPanel';
import { MenuIcon, XIcon, ChevronDoubleLeftIcon, ChevronDoubleRightIcon } from './components/icons';
import SettingsModal from './components/SettingsModal';
import QuickSwitcher from './components/QuickSwitcher';
import HomeDashboard from './components/HomeDashboard';
import PageEditor from './components/PageEditor';
import CalendarView from './components/CalendarView';
import StatsView from './components/StatsView';
import TrashView from './components/TrashView';
import CommentSidebar from './components/CommentSidebar';
import AuthPage from './components/AuthPage';
import ClassbookView from './components/ClassbookView';

const MainApp: React.FC = () => {
    const { settings, panels, togglePanel } = useLotionContext();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const [isQuickSwitcherOpen, setIsQuickSwitcherOpen] = useState(false);
    const [commentSidebarPageId, setCommentSidebarPageId] = useState<string | null>(null);

    useEffect(() => {
        document.documentElement.classList.toggle('dark', settings.theme === 'dark');
    }, [settings.theme]);
    
    useEffect(() => {
        const styleId = 'lotion-accent-color-style';
        let styleTag = document.getElementById(styleId);
        if (!styleTag) {
            styleTag = document.createElement('style');
            styleTag.id = styleId;
            document.head.appendChild(styleTag);
        }
        styleTag.innerHTML = `
            :root { --color-primary-500: ${settings.accentColor}; }
            .bg-primary-500 { background-color: var(--color-primary-500); }
            .bg-primary-600 { background-color: var(--color-primary-500); filter: brightness(0.9); }
            .hover\\:bg-primary-700:hover { background-color: var(--color-primary-500); filter: brightness(0.8); }
            .text-primary-500 { color: var(--color-primary-500); }
            .ring-primary-500 { --tw-ring-color: var(--color-primary-500); }
            .ring-offset-primary-500::--tw-ring-offset-shadow { --tw-ring-color: var(--color-primary-500); }
            .fc-event { background-color: var(--color-primary-500) !important; border-color: var(--color-primary-500) !important; }
            .fc-daygrid-event { white-space: normal !important; }
            .fc .fc-button-primary { background-color: var(--color-primary-500) !important; border-color: var(--color-primary-500) !important; color: white !important; }
            .fc .fc-button-primary:hover { filter: brightness(0.9); }
            .fc-day-today { background-color: rgba(59, 130, 246, 0.1) !important; }
            .dark .fc-day-today { background-color: rgba(59, 130, 246, 0.15) !important; }
        `;
    }, [settings.accentColor]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                setIsQuickSwitcherOpen(prev => !prev);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);
    
    const pageEditorElement = <PageEditor onToggleComments={(pageId) => setCommentSidebarPageId(pId => pId === pageId ? null : pageId)} />;

    return (
        <HashRouter>
            <div className={`flex h-screen ${settings.fontFamily} ${settings.fontSize} text-gray-900 dark:text-gray-100 antialiased ${isMobileMenuOpen ? 'overflow-hidden' : ''}`}>
                {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
                <QuickSwitcher isOpen={isQuickSwitcherOpen} onClose={() => setIsQuickSwitcherOpen(false)} />
                
                <div 
                    className={`fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden transition-opacity ${isMobileMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                    onClick={() => setIsMobileMenuOpen(false)}
                />

                <div className={`fixed top-0 left-0 h-full z-40 flex transition-transform transform ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} lg:hidden`}>
                    <PrimarySidebar onOpenSettings={() => setShowSettings(true)} />
                    <SecondarySidebar />
                </div>

                <div className="hidden lg:flex">
                    {panels.primarySidebar && <PrimarySidebar onOpenSettings={() => setShowSettings(true)} />}
                    {panels.primarySidebar && <SecondarySidebar />}
                </div>

                <main className="flex-1 flex flex-col min-w-0 bg-white dark:bg-gray-800 relative">
                    {!panels.primarySidebar && (
                        <div className="hidden lg:block absolute top-0 left-0 h-full">
                            <button onClick={() => togglePanel('primarySidebar')} className="h-full px-1 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 bg-gray-50 hover:bg-gray-100 dark:bg-gray-900 dark:hover:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transition-colors">
                                <ChevronDoubleRightIcon className="w-5 h-5" />
                            </button>
                        </div>
                    )}
                    <div className="flex-shrink-0 border-b border-gray-200 dark:border-gray-700 p-2 flex items-center justify-between lg:hidden">
                        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700">
                           {isMobileMenuOpen ? <XIcon /> : <MenuIcon />}
                        </button>
                    </div>
                    <div className="flex-1 overflow-y-auto">
                        <Routes>
                            <Route path="/" element={<Navigate to="/home" replace />} />
                            <Route path="/home" element={<HomeDashboard />} />
                            <Route path="/p/:pageId" element={pageEditorElement} />
                            <Route path="/calendar" element={<CalendarView />} />
                            <Route path="/classbook" element={<ClassbookView />} />
                            <Route path="/stats" element={<StatsView />} />
                            <Route path="/trash" element={<TrashView />} />
                        </Routes>
                    </div>
                </main>
                
                {commentSidebarPageId && <CommentSidebar pageId={commentSidebarPageId} onClose={() => setCommentSidebarPageId(null)} />}

                {panels.taskPanel ? (
                    <TaskPanel />
                ) : (
                    <div className="hidden lg:block bg-gray-50 dark:bg-black/20 border-l border-gray-200 dark:border-gray-700">
                        <button onClick={() => togglePanel('taskPanel')} className="p-2 h-full text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors">
                            <ChevronDoubleLeftIcon />
                        </button>
                    </div>
                )}
            </div>
        </HashRouter>
    );
};

const AppContainer: React.FC = () => {
    const { isAuthenticated } = useLotionContext();
    
    if (!isAuthenticated) {
        return <AuthPage />;
    }

    return <MainApp />;
}

const App: React.FC = () => (
    <LotionProvider>
        <AppContainer />
    </LotionProvider>
);

export default App;
