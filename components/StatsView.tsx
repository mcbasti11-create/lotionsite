import React from 'react';
import { useLotionContext } from '../context/LotionContext';
import { getDaysArray, getStartOfWeek, getDaysOfWeek } from '../utils/dateUtils';

const StatCard: React.FC<{ title: string; value: string | number }> = ({ title, value }) => (
    <div className="bg-gray-50 dark:bg-gray-800/50 p-6 rounded-xl">
        <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{title}</p>
        <p className="text-3xl font-bold mt-1">{value}</p>
    </div>
);

const BarChart: React.FC<{data: {label: string, value: number}[]}> = ({ data }) => {
    const maxValue = Math.max(...data.map(d => d.value), 1);
    
    return (
        <div className="bg-gray-50 dark:bg-gray-800/50 p-6 rounded-xl h-80 flex flex-col">
            <h3 className="font-semibold mb-4">Erledigte Aufgaben diese Woche</h3>
            <div className="flex-1 flex justify-between items-end gap-2">
                {data.map(({ label, value }, index) => (
                    <div key={index} className="flex-1 flex flex-col items-center gap-1">
                        <div
                            className="w-full bg-primary-500/50 dark:bg-primary-500/30 rounded-t-sm hover:bg-primary-500 transition-colors"
                            style={{ height: `${(value / maxValue) * 100}%` }}
                            title={`${value} Aufgaben am ${label}`}
                        />
                        <span className="text-xs text-gray-500 dark:text-gray-400">{label}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

const ActivityHeatmap: React.FC<{data: {[date: string]: number}}> = ({data}) => {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - 90);
    const dateArray = getDaysArray(startDate, endDate);

    // Fix: Cast Object.values(data) to number[] to satisfy Math.max which expects number arguments.
    // This is necessary because TypeScript might infer the values of an index signature object as `unknown`.
    const maxActivity = Math.max(...(Object.values(data) as number[]), 1);
    const getColorClass = (value: number) => {
        if (value === 0) return 'bg-gray-200 dark:bg-gray-700/50';
        const intensity = Math.ceil((value / maxActivity) * 4);
        switch (intensity) {
            case 1: return 'bg-primary-100 dark:bg-primary-900/40';
            case 2: return 'bg-primary-200 dark:bg-primary-800/50';
            case 3: return 'bg-primary-400 dark:bg-primary-600/70';
            case 4: return 'bg-primary-600 dark:bg-primary-500';
            default: return 'bg-gray-200 dark:bg-gray-700/50';
        }
    };

    return (
         <div className="bg-gray-50 dark:bg-gray-800/50 p-6 rounded-xl">
            <h3 className="font-semibold mb-4">Aktivität</h3>
            <div className="grid grid-rows-7 grid-flow-col gap-1">
                {dateArray.map(date => {
                    const dateString = date.toISOString().split('T')[0];
                    const activity = data[dateString] || 0;
                    return (
                        <div
                            key={dateString}
                            className={`w-3.5 h-3.5 rounded-sm ${getColorClass(activity)}`}
                            title={`${activity} Updates am ${dateString}`}
                        />
                    );
                })}
            </div>
        </div>
    );
};


const StatsView: React.FC = () => {
    const { tasks, pages } = useLotionContext();

    const tasksCompleted = tasks.filter(t => t.status === 'done').length;
    const tasksInProgress = tasks.filter(t => t.status === 'inprogress').length;
    const totalPages = pages.filter(p => !p.inTrash).length;
    
    // Bar Chart Data (Last 7 Days)
    const startOfWeek = getStartOfWeek(new Date());
    const weekDays = getDaysOfWeek(startOfWeek);
    const barChartData = weekDays.map(day => {
        const dayString = day.toISOString().split('T')[0];
        return {
            label: day.toLocaleDateString('de-DE', { weekday: 'short' }),
            value: tasks.filter(t => t.status === 'done' && t.completedAt?.startsWith(dayString)).length
        };
    });

    // Heatmap Data
    const activityData: {[date: string]: number} = {};
    pages.forEach(page => {
        const dateString = page.updatedAt.split('T')[0];
        activityData[dateString] = (activityData[dateString] || 0) + 1;
    });
     tasks.forEach(task => {
        if (task.completedAt) {
            const dateString = task.completedAt.split('T')[0];
            activityData[dateString] = (activityData[dateString] || 0) + 1;
        }
    });

    return (
        <div className="p-4 md:p-8">
            <h1 className="text-4xl font-bold mb-6">Deine Statistiken</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                <StatCard title="Erledigte Aufgaben" value={tasksCompleted} />
                <StatCard title="Aufgaben in Arbeit" value={tasksInProgress} />
                <StatCard title="Erstellte Seiten" value={totalPages} />
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <BarChart data={barChartData} />
                </div>
                <div>
                     <ActivityHeatmap data={activityData} />
                </div>
            </div>
        </div>
    );
};

export default StatsView;