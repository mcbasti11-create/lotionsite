
import React, { useMemo } from 'react';
import { useLotionContext } from '../context/LotionContext';
import { XIcon, SparklesIcon } from './icons';
import { ChatMessage } from '../types';

interface ChatHistoryModalProps {
    onClose: () => void;
}

const ChatHistoryModal: React.FC<ChatHistoryModalProps> = ({ onClose }) => {
    const { chatHistory, user } = useLotionContext();

    const groupedHistory = useMemo(() => {
        return chatHistory.reduce((acc, message) => {
            const contextId = message.pageContext?.pageId || 'unknown';
            if (!acc[contextId]) {
                acc[contextId] = {
                    pageTitle: message.pageContext?.pageTitle || 'Unbekannter Kontext',
                    messages: []
                };
            }
            acc[contextId].messages.push(message);
            return acc;
        }, {} as Record<string, { pageTitle: string, messages: ChatMessage[] }>);
    }, [chatHistory]);
    
    // Sort page groups by the timestamp of the last message in that group
    const sortedGroupKeys = useMemo(() => {
        return Object.keys(groupedHistory).sort((a, b) => {
            const lastMessageA = groupedHistory[a].messages[groupedHistory[a].messages.length - 1];
            const lastMessageB = groupedHistory[b].messages[groupedHistory[b].messages.length - 1];
            return new Date(lastMessageB.timestamp).getTime() - new Date(lastMessageA.timestamp).getTime();
        });
    }, [groupedHistory]);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center" onClick={onClose}>
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-2xl w-full max-w-2xl mx-4 flex flex-col max-h-[90vh]" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center flex-shrink-0">
                    <h1 className="text-xl font-bold">Chat-Verlauf</h1>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600"><XIcon /></button>
                </header>
                <main className="flex-1 p-6 overflow-y-auto space-y-6">
                    {sortedGroupKeys.length > 0 ? sortedGroupKeys.map(pageId => {
                        const group = groupedHistory[pageId];
                        return (
                            <div key={pageId}>
                                <h2 className="text-lg font-semibold mb-3 border-b border-gray-200 dark:border-gray-700 pb-2">
                                    Konversation auf Seite: <span className="text-primary-500">{group.pageTitle}</span>
                                </h2>
                                <div className="space-y-4">
                                    {group.messages.map((msg, index) => (
                                         <div key={index} className={`flex items-start gap-2.5 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                                            {msg.role === 'model' && <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center flex-shrink-0"><SparklesIcon className="w-5 h-5 text-primary-500" /></div>}
                                            <div className={`flex flex-col gap-1 w-full max-w-md ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                                                <div className={`flex flex-col leading-1.5 p-3 border-gray-200 rounded-xl ${msg.role === 'user' ? 'bg-primary-500 text-white rounded-br-none' : 'bg-white dark:bg-gray-700 rounded-bl-none'}`}>
                                                    {msg.image && <img src={msg.image} alt="Chat attachment" className="rounded-lg mb-2 max-h-48 object-contain"/>}
                                                    <p className="text-sm font-normal break-words">{msg.text}</p>
                                                </div>
                                                 <span className="text-xs text-gray-400">{new Date(msg.timestamp).toLocaleString('de-DE')}</span>
                                            </div>
                                             {msg.role === 'user' && <div className="w-8 h-8 rounded-full bg-primary-500 flex items-center justify-center text-white font-bold flex-shrink-0">{user.initials}</div>}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )
                    }) : (
                        <p className="text-center text-gray-500 dark:text-gray-400 py-12">Kein Chat-Verlauf gefunden.</p>
                    )}
                </main>
            </div>
        </div>
    );
};

export default ChatHistoryModal;