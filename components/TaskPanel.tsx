import React, { useState, useEffect, useRef } from 'react';
import { useLotionContext } from '../context/LotionContext';
import { PlusIcon, ChevronDoubleRightIcon, KanbanIcon, ListIcon, ClockIcon } from './icons';
import type { Task, TaskStatus, ViewMode } from '../types';

declare global {
    interface Window {
        confetti?: (options: any) => void;
    }
}


const PomodoroTimer: React.FC = () => {
    const [minutes, setMinutes] = useState(25);
    const [seconds, setSeconds] = useState(0);
    const [isActive, setIsActive] = useState(false);

    useEffect(() => {
        let interval: ReturnType<typeof setInterval> | null = null;
        if (isActive) {
            interval = setInterval(() => {
                if (seconds > 0) {
                    setSeconds(s => s - 1);
                } else if (minutes > 0) {
                    setMinutes(m => m - 1);
                    setSeconds(59);
                } else { // Timer ends
                    new Audio('https://interactive-examples.mdn.mozilla.net/media/cc0-audio/t-rex-roar.mp3').play();
                    alert("Zeit abgelaufen! Mach eine Pause.");
                    setIsActive(false);
                    setMinutes(25);
                    setSeconds(0);
                }
            }, 1000);
        }
        return () => {
            if (interval) {
                clearInterval(interval);
            }
        };
    }, [isActive, seconds, minutes]);

    const toggle = () => setIsActive(!isActive);
    const reset = () => {
        setIsActive(false);
        setMinutes(25);
        setSeconds(0);
    };

    return (
        <div className="p-3 bg-gray-100 dark:bg-gray-900/50 rounded-lg text-center">
            <div className="flex items-center justify-center gap-1 font-mono text-2xl font-bold mb-2">
                <ClockIcon className="w-6 h-6" />
                <span>{String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}</span>
            </div>
            <div className="flex gap-2 justify-center">
                <button onClick={toggle} className="px-3 py-1 text-xs rounded-md bg-primary-600 text-white font-semibold">
                    {isActive ? 'Pause' : 'Start'}
                </button>
                <button onClick={reset} className="px-3 py-1 text-xs rounded-md bg-gray-300 dark:bg-gray-600 font-semibold">
                    Reset
                </button>
            </div>
        </div>
    );
};

const TaskPanel: React.FC = () => {
    const { tasks, addTask, updateTask, togglePanel } = useLotionContext();
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [viewMode, setViewMode] = useState<ViewMode>('board');
    const draggedTaskId = useRef<string | null>(null);

    const handleAddTask = (e: React.FormEvent) => {
        e.preventDefault();
        if (newTaskTitle.trim()) {
            addTask(newTaskTitle, new Date().toISOString());
            setNewTaskTitle('');
        }
    };

    const triggerConfetti = () => {
        if (window.confetti) {
            window.confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 }
            });
        }
    };

    const handleStatusChange = (taskId: string, newStatus: TaskStatus) => {
        const task = tasks.find(t => t.id === taskId);
        if (task && task.status !== 'done' && newStatus === 'done') {
            triggerConfetti();
        }
        updateTask(taskId, { status: newStatus });
    };
    
    const onDragStart = (e: React.DragEvent<HTMLDivElement>, taskId: string) => {
        draggedTaskId.current = taskId;
    };

    const onDropColumn = (status: TaskStatus) => {
         if (draggedTaskId.current) {
            handleStatusChange(draggedTaskId.current, status);
            draggedTaskId.current = null;
        }
    };

    const columns: { status: TaskStatus; title: string }[] = [
        { status: 'todo', title: 'Offen' },
        { status: 'inprogress', title: 'In Arbeit' },
        { status: 'done', title: 'Erledigt' }
    ];

    return (
        <aside className="w-96 bg-gray-50 dark:bg-gray-900/70 border-l border-gray-200 dark:border-gray-700 flex-col flex">
            <header className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center flex-shrink-0">
                <h2 className="font-bold text-xl">Aufgaben</h2>
                <div className="flex items-center gap-2">
                    <div className="flex p-1 bg-gray-200 dark:bg-gray-700 rounded-md">
                        <button onClick={() => setViewMode('list')} className={`p-1 rounded ${viewMode === 'list' ? 'bg-white dark:bg-gray-800 shadow-sm' : ''}`} aria-label="Listenansicht"><ListIcon /></button>
                        <button onClick={() => setViewMode('board')} className={`p-1 rounded ${viewMode === 'board' ? 'bg-white dark:bg-gray-800 shadow-sm' : ''}`} aria-label="Board-Ansicht"><KanbanIcon /></button>
                    </div>
                    <button onClick={() => togglePanel('taskPanel')} className="p-1 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700" aria-label="Aufgabenleiste einklappen"><ChevronDoubleRightIcon /></button>
                </div>
            </header>
            
            <div className="flex-1 overflow-y-auto p-4">
                <PomodoroTimer />
                {viewMode === 'board' ? (
                     <div className="flex gap-4 h-[calc(100%-110px)] mt-4">
                        {columns.map(col => (
                           <div key={col.status} className="flex-1 flex flex-col gap-3"
                                onDragOver={(e) => e.preventDefault()}
                                onDrop={() => onDropColumn(col.status)}
                            >
                                <h4 className="font-semibold text-sm text-gray-600 dark:text-gray-300 px-1">{col.title} <span className="text-xs text-gray-400">{tasks.filter(t => t.status === col.status).length}</span></h4>
                                <div className="flex-1 space-y-3 overflow-y-auto p-2 rounded-lg bg-gray-100 dark:bg-black/20">
                                    {tasks.filter(t => t.status === col.status).map(task => (
                                         <div key={task.id} draggable onDragStart={(e) => onDragStart(e, task.id)} className="bg-white dark:bg-gray-800 p-3 rounded-md shadow-sm cursor-grab active:cursor-grabbing">
                                            <p className="text-sm font-medium">{task.title}</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{new Date(task.dueISO).toLocaleDateString()}</p>
                                        </div>
                                    ))}
                                </div>
                           </div>
                        ))}
                    </div>
                ) : (
                    <div className="mt-4 space-y-4">
                        {columns.map(col => (
                            <section key={col.status}>
                                <h3 className="font-semibold text-gray-600 dark:text-gray-300 mb-2">{col.title}</h3>
                                <div className="space-y-2">
                                     {tasks.filter(t => t.status === col.status).map(task => (
                                         <div key={task.id} className={`flex items-center justify-between bg-white dark:bg-gray-800 p-2 rounded-md shadow-sm ${col.status === 'done' ? 'opacity-60' : ''}`}>
                                            <span className={`flex-1 text-sm ${col.status === 'done' ? 'line-through' : ''}`}>{task.title}</span>
                                            <select 
                                                value={task.status} 
                                                onChange={(e) => handleStatusChange(task.id, e.target.value as TaskStatus)}
                                                className="text-xs bg-transparent dark:bg-gray-800 rounded border-none focus:ring-0"
                                            >
                                                <option value="todo">Offen</option>
                                                <option value="inprogress">In Arbeit</option>
                                                <option value="done">Erledigt</option>
                                            </select>
                                        </div>
                                     ))}
                                      {tasks.filter(t => t.status === col.status).length === 0 && <p className="text-xs text-gray-400">Keine Aufgaben</p>}
                                </div>
                            </section>
                        ))}
                    </div>
                )}
            </div>

            <footer className="p-4 border-t border-gray-200 dark:border-gray-700 flex-shrink-0">
                <form onSubmit={handleAddTask} className="flex items-center space-x-2">
                    <input
                        type="text"
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                        placeholder="Neue Aufgabe hinzufügen..."
                        className="flex-1 p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                    />
                    <button type="submit" className="p-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors" aria-label="Aufgabe hinzufügen">
                        <PlusIcon />
                    </button>
                </form>
            </footer>
        </aside>
    );
};

export default TaskPanel;