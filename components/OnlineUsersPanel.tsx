import React from 'react';
import { useLotionContext } from '../context/LotionContext';
import { OnlineUser } from '../types';

export const OnlineUsersPanel: React.FC = () => {
  const { onlineUsers, isConnected, user } = useLotionContext();

  return (
    <div className="p-4 border-t border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
          Online Users
        </h3>
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
          <span className="text-xs text-gray-500">
            {isConnected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </div>

      <div className="space-y-2">
        {onlineUsers.length === 0 ? (
          <p className="text-sm text-gray-500">No users online</p>
        ) : (
          onlineUsers.map((onlineUser) => (
            <div
              key={onlineUser._id}
              className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <div className="relative">
                <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-medium">
                  {onlineUser.initials}
                </div>
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-gray-900" />
              </div>
              
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {onlineUser.firstName} {onlineUser.lastName}
                  {onlineUser.email === user.email && (
                    <span className="ml-2 text-xs text-gray-500">(You)</span>
                  )}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {onlineUser.email}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
        <p className="text-xs text-gray-500">
          {onlineUsers.length} {onlineUsers.length === 1 ? 'user' : 'users'} online
        </p>
      </div>
    </div>
  );
};