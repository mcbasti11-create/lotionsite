import React, { useRef, useEffect } from 'react';
import { useLotionContext } from '../context/LotionContext';
import { Page } from '../types';

declare global {
    interface Window {
        FullCalendar: any;
    }
}

const CalendarView: React.FC = () => {
    const { tasks, updateTask, settings } = useLotionContext();
    const calendarRef = useRef<HTMLDivElement>(null);
    const calendarInstanceRef = useRef<any>(null);

    useEffect(() => {
        if (calendarRef.current && window.FullCalendar) {
            const calendarEl = calendarRef.current;
            
            const events = tasks.map(task => ({
                id: task.id,
                title: task.title,
                start: task.dueISO.split('T')[0],
                allDay: true,
                extendedProps: {
                    status: task.status
                },
                classNames: task.status === 'done' ? ['opacity-60'] : [],
                backgroundColor: task.status === 'done' ? '#6b7280' : settings.accentColor,
                borderColor: task.status === 'done' ? '#6b7280' : settings.accentColor,
            }));

            if (calendarInstanceRef.current) {
                calendarInstanceRef.current.destroy();
            }

            const calendar = new window.FullCalendar.Calendar(calendarEl, {
                locale: 'de', // Set language to German
                initialView: 'dayGridMonth',
                headerToolbar: {
                    left: 'prev,next today',
                    center: 'title',
                    right: 'dayGridMonth,timeGridWeek,timeGridDay'
                },
                events: events,
                editable: true,
                eventDrop: (info: any) => {
                    const { event } = info;
                    if (event.start) {
                       const newDueDate = event.start.toISOString();
                       updateTask(event.id, { dueISO: newDueDate });
                    }
                },
                eventContent: (arg: any) => {
                    let italicEl = document.createElement('i');
                    italicEl.innerHTML = arg.event.title;

                    let arrayOfDomNodes = [ italicEl ]
                    return { domNodes: arrayOfDomNodes }
                }
            });

            calendar.render();
            calendarInstanceRef.current = calendar;

            return () => {
                calendar.destroy();
            };
        }
    }, [tasks, updateTask, settings.accentColor]);

    return (
        <div className="p-4 md:p-8 h-full">
            <style>
                {`
                :root {
                    --fc-border-color: rgb(229 231 235);
                    --fc-daygrid-event-dot-width: 8px;
                    --fc-list-event-dot-width: 10px;
                    --fc-list-event-hover-bg-color: rgb(243 244 246);
                }
                .dark {
                     --fc-border-color: rgb(55 65 81);
                     --fc-list-event-hover-bg-color: rgb(55 65 81);
                }
                .fc .fc-toolbar-title {
                    font-size: 1.5rem;
                    font-weight: 700;
                }
                `}
            </style>
            <div ref={calendarRef}></div>
        </div>
    );
};

export default CalendarView;