import React from 'react';
import { ActiveUser } from '../types';

interface ActiveUsersIndicatorProps {
  activeUsers: ActiveUser[];
}

export const ActiveUsersIndicator: React.FC<ActiveUsersIndicatorProps> = ({ activeUsers }) => {
  if (!activeUsers || activeUsers.length === 0) {
    return null;
  }

  return (
    <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 rounded">
      <div className="flex -space-x-2">
        {activeUsers.slice(0, 3).map((user, index) => (
          <div
            key={user.userId}
            className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-medium border-2 border-white dark:border-gray-900"
            style={{ zIndex: activeUsers.length - index }}
            title={`${user.firstName} ${user.lastName}`}
          >
            {user.firstName[0]}{user.lastName[0]}
          </div>
        ))}
        {activeUsers.length > 3 && (
          <div className="w-8 h-8 rounded-full bg-gray-500 flex items-center justify-center text-white text-xs font-medium border-2 border-white dark:border-gray-900">
            +{activeUsers.length - 3}
          </div>
        )}
      </div>
      
      <div className="flex-1">
        <p className="text-sm font-medium text-gray-900 dark:text-white">
          {activeUsers.length === 1 ? '1 person' : `${activeUsers.length} people`} editing
        </p>
        <p className="text-xs text-gray-500">
          {activeUsers.slice(0, 2).map(u => `${u.firstName} ${u.lastName}`).join(', ')}
          {activeUsers.length > 2 && ` and ${activeUsers.length - 2} more`}
        </p>
      </div>

      <div className="flex items-center gap-1">
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
        <span className="text-xs text-green-600 dark:text-green-400 font-medium">
          Live
        </span>
      </div>
    </div>
  );
};