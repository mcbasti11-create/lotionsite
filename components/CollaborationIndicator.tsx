import React, { useEffect, useState } from 'react';
import { useLotionContext } from '../context/LotionContext';
import { apiService } from '../services/api';

interface CollaborationIndicatorProps {
  pageId: string;
}

export const CollaborationIndicator: React.FC<CollaborationIndicatorProps> = ({ pageId }) => {
  const { pages, user } = useLotionContext();
  const page = pages.find(p => p.id === pageId);
  const [activeUsers, setActiveUsers] = useState(page?.activeUsers || []);

  useEffect(() => {
    if (!apiService.socket || !pageId) return;

    // Join page room
    apiService.joinPage(pageId);

    // Listen for active users updates
    const handlePageUsers = (users: any[]) => {
      setActiveUsers(users);
    };

    apiService.socket.on('page:users', handlePageUsers);

    // Cleanup
    return () => {
      apiService.leavePage(pageId);
      apiService.socket?.off('page:users', handlePageUsers);
    };
  }, [pageId]);

  // Filter out current user
  const otherUsers = activeUsers.filter(
    u => u.email !== user.email
  );

  if (otherUsers.length === 0) {
    return null;
  }

  return (
    <div className="flex items-center gap-2 px-4 py-2 bg-green-50 dark:bg-green-900/20 border-b border-green-200 dark:border-green-800">
      <div className="flex -space-x-2">
        {otherUsers.slice(0, 3).map((user, index) => (
          <div
            key={user.userId}
            className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white text-xs font-medium border-2 border-white dark:border-gray-900 shadow-sm"
            style={{ zIndex: otherUsers.length - index }}
            title={`${user.firstName} ${user.lastName}`}
          >
            {user.firstName[0]}{user.lastName[0]}
          </div>
        ))}
        {otherUsers.length > 3 && (
          <div className="w-8 h-8 rounded-full bg-gray-500 flex items-center justify-center text-white text-xs font-medium border-2 border-white dark:border-gray-900 shadow-sm">
            +{otherUsers.length - 3}
          </div>
        )}
      </div>
      
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 dark:text-white">
          {otherUsers.length === 1
            ? `${otherUsers[0].firstName} ${otherUsers[0].lastName} is editing`
            : `${otherUsers.length} people are editing`}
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