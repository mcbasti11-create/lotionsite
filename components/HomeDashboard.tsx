
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLotionContext } from '../context/LotionContext';
import { getStartOfWeek, getDaysOfWeek } from '../utils/dateUtils';
import { DocumentTextIcon } from './icons';

const MiniBarChart: React.FC<{data: number[]}> = ({ data }) => {
    const maxValue = Math.max(...data, 1);
    const days = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];

    return (
        <div className="flex justify-between items-end h-24 gap-2">
            {data.map((value, index) => (
                <div key={index} className="flex-1 flex flex-col items-center gap-1">
                    <div
                        className="w-full bg-primary-500/50 dark:bg-primary-500/30 rounded-t-sm hover:bg-primary-500 transition-colors"
                        style={{ height: `${(value / maxValue) * 100}%` }}
                        title={`${value} Aufgaben erledigt`}
                    />
                    <span className="text-xs text-gray-500 dark:text-gray-400">{days[index]}</span>
                </div>
            ))}
        </div>
    );
};


const HomeDashboard: React.FC = () => {
    const { user, pages, subjects, classes, tasks, recentlyOpenedPageIds, logOpenedPage } = useLotionContext();
    const navigate = useNavigate();

    const recentPages = recentlyOpenedPageIds
        .map(id => pages.find(p => p.id === id))
        .filter((p): p is NonNullable<typeof p> => p !== undefined && !p.inTrash)
        .slice(0, 5);
        
    const today = new Date().toISOString().split('T')[0];
    const todaysTasks = tasks.filter(t => t.dueISO.startsWith(today) && t.status !== 'done');
    
    // Data for weekly progress chart
    const startOfWeek = getStartOfWeek(new Date());
    const daysOfWeek = getDaysOfWeek(startOfWeek);
    const weeklyTasksDoneData = daysOfWeek.map(day => {
        const dayString = day.toISOString().split('T')[0];
        return tasks.filter(t => t.status === 'done' && t.completedAt?.startsWith(dayString)).length;
    });

    const getPageContext = (pageId: string) => {
        const page = pages.find(p => p.id === pageId);
        if (!page) return '...';
        const subject = subjects.find(s => s.id === page.subjectId);
        if (!subject) return page.title;
        const aClass = classes.find(c => c.id === subject.classId);
        if (!aClass) return `${subject.name} / ${page.title}`;
        return `${aClass.name} / ${subject.name}`;
    };

    const handlePageClick = (pageId: string) => {
        logOpenedPage(pageId); // Log the page opening
        navigate(`/p/${pageId}`);
    };

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto">
            <h1 className="text-4xl font-bold mb-2">Willkommen zurück, {user.firstName || 'Student'}!</h1>
            <p className="text-lg text-gray-500 dark:text-gray-400 mb-8">Hier ist deine Übersicht für heute.</p>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Daily Focus */}
                    <div className="bg-gray-50 dark:bg-gray-800/50 p-6 rounded-xl">
                        <h2 className="text-2xl font-semibold mb-4">Tagesfokus</h2>
                        {todaysTasks.length > 0 ? (
                            <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 dark:border-yellow-600 p-4 rounded-lg space-y-3">
                                {todaysTasks.map(task => (
                                    <div key={task.id} className="text-yellow-800 dark:text-yellow-200">
                                        <p className="font-semibold">{task.title}</p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-gray-500 dark:text-gray-400">Keine Aufgaben für heute fällig. Super!</p>
                        )}
                    </div>

                    {/* Recent Activity */}
                    <div className="bg-gray-50 dark:bg-gray-800/50 p-6 rounded-xl">
                        <h2 className="text-2xl font-semibold mb-4">Zuletzt geöffnet</h2>
                        <div className="space-y-3">
                            {recentPages.map(page => (
                                <div key={page.id} 
                                     className="p-4 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors flex items-center gap-4"
                                     onClick={() => handlePageClick(page.id)}>
                                    <DocumentTextIcon className="w-6 h-6 text-primary-500 flex-shrink-0" />
                                    <div>
                                        <h3 className="font-bold truncate">{page.title}</h3>
                                        <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{getPageContext(page.id)}</p>
                                    </div>
                                </div>
                            ))}
                             {recentPages.length === 0 && <p className="text-gray-500 dark:text-gray-400">Kürzlich wurden keine Seiten geöffnet.</p>}
                        </div>
                    </div>
                </div>

                {/* Right Column */}
                <div className="space-y-6">
                    <div className="bg-gray-50 dark:bg-gray-800/50 p-6 rounded-xl">
                        <h2 className="text-2xl font-semibold mb-4">Wöchentlicher Fortschritt</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">Erledigte Aufgaben diese Woche</p>
                        <MiniBarChart data={weeklyTasksDoneData} />
                    </div>
                     <div className="bg-gray-50 dark:bg-gray-800/50 p-6 rounded-xl">
                        <h2 className="text-2xl font-semibold mb-4">Deine Fächer</h2>
                        <div className="space-y-3">
                            {classes.slice(0, 4).map(c => (
                                <div key={c.id} className="p-3 rounded-lg border dark:border-gray-700">
                                    <h3 className="font-bold truncate">{c.name}</h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        {subjects.filter(s => s.classId === c.id).length} Themen
                                    </p>
                                </div>
                            ))}
                            {classes.length === 0 && <p className="text-gray-500 dark:text-gray-400">Du hast noch keine Fächer hinzugefügt.</p>}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HomeDashboard;
