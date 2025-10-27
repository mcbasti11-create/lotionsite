
import React from 'react';
import { useLotionContext } from '../context/LotionContext';
import { Page } from '../types';

const ClassbookView: React.FC = () => {
    const { accounts, userData, currentUser, pages } = useLotionContext();

    const getMostRecentPage = (email: string): Page | undefined => {
        const userState = userData[email];
        // Find the most recently opened page for the user that is not in trash
        if (userState?.recentlyOpenedPageIds?.length > 0) {
            for (const pageId of userState.recentlyOpenedPageIds) {
                const page = pages.find(p => p.id === pageId && !p.inTrash);
                if (page) return page;
            }
        }
        return undefined;
    };

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto">
            <h1 className="text-4xl font-bold mb-6">Klassenbuch</h1>
            <p className="text-lg text-gray-500 dark:text-gray-400 mb-8">
                Eine Übersicht aller Mitglieder in deinem Arbeitsbereich.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {accounts.map(account => {
                    const isOnline = account.id === currentUser;
                    const mostRecentPage = isOnline ? getMostRecentPage(account.id) : undefined;
                    const initials = `${account.firstName?.[0] || ''}${account.lastName?.[0] || ''}`.toUpperCase();

                    return (
                        <div key={account.id} className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-200 dark:border-gray-700/50 flex flex-col items-center text-center">
                            <div className="relative mb-3">
                                <div className="w-20 h-20 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-500 font-bold text-3xl">
                                    {initials || '?'}
                                </div>
                                <span 
                                    className={`absolute bottom-1 right-1 block h-4 w-4 rounded-full border-2 border-white dark:border-gray-800 ${isOnline ? 'bg-green-500' : 'bg-gray-400'}`}
                                    title={isOnline ? 'Online' : 'Offline'}
                                />
                            </div>
                            <h2 className="font-bold text-lg truncate w-full">{`${account.firstName} ${account.lastName}`}</h2>
                            <p className="text-sm text-gray-500 dark:text-gray-400 truncate w-full">{account.id}</p>
                            
                            <div className="mt-3 text-xs h-8">
                                {isOnline ? (
                                    <div className="text-green-600 dark:text-green-400 font-semibold">
                                        {mostRecentPage ? `Bearbeitet: ${mostRecentPage.title}` : 'Online'}
                                    </div>
                                ) : (
                                    <div className="text-gray-400 dark:text-gray-500">Offline</div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default ClassbookView;
