
import React, { useState } from 'react';
import { useLotionContext } from '../context/LotionContext';
import { XIcon } from './icons';
import { formatDistanceToNow } from 'date-fns';
import { de } from 'date-fns/locale';

interface CommentSidebarProps {
    pageId: string;
    onClose: () => void;
}

const CommentSidebar: React.FC<CommentSidebarProps> = ({ pageId, onClose }) => {
    const { comments, addComment } = useLotionContext();
    const [newComment, setNewComment] = useState('');

    const pageComments = comments
        .filter(c => c.pageId === pageId)
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    
    const handleAddComment = (e: React.FormEvent) => {
        e.preventDefault();
        if (newComment.trim()) {
            addComment(pageId, newComment.trim());
            setNewComment('');
        }
    };
    
    return (
        <aside className="w-80 bg-gray-50 dark:bg-gray-900/70 border-l border-gray-200 dark:border-gray-700 flex flex-col absolute right-0 top-0 bottom-0 z-20 shadow-lg">
            <header className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                <h2 className="font-bold text-xl">Kommentare</h2>
                <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600">
                    <XIcon className="w-5 h-5" />
                </button>
            </header>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {pageComments.length > 0 ? pageComments.map(comment => (
                    <div key={comment.id} className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-sm">
                        <div className="flex items-center justify-between mb-1">
                            <p className="text-sm font-semibold">{comment.author}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                {formatDistanceToNow(new Date(comment.timestamp), { addSuffix: true, locale: de })}
                            </p>
                        </div>
                        <p className="text-sm">{comment.content}</p>
                    </div>
                )) : (
                    <div className="text-center text-gray-500 dark:text-gray-400 pt-8">
                        <p>Keine Kommentare vorhanden.</p>
                        <p className="text-sm">Sei der Erste, der einen Kommentar hinterlässt!</p>
                    </div>
                )}
            </div>
            
            <footer className="p-4 border-t border-gray-200 dark:border-gray-700">
                <form onSubmit={handleAddComment}>
                     <textarea
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Einen Kommentar schreiben..."
                        className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm h-20 resize-none"
                        required
                    />
                    <button
                        type="submit"
                        className="w-full mt-2 bg-primary-600 text-white px-4 py-2 rounded-md font-semibold disabled:bg-primary-300 disabled:cursor-not-allowed hover:bg-primary-700 transition-colors"
                        disabled={!newComment.trim()}
                    >
                        Senden
                    </button>
                </form>
            </footer>
        </aside>
    );
};

export default CommentSidebar;
