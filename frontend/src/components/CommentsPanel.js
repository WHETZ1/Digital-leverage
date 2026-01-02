import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '@/contexts/AuthContext';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const CommentsPanel = ({ taskId, onClose }) => {
  const { getAuthHeader, user } = useAuth();
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchComments();
    const interval = setInterval(fetchComments, 10000); // Refresh every 10s
    return () => clearInterval(interval);
  }, [taskId]);

  const fetchComments = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/tasks/${taskId}/comments`);
      setComments(response.data);
    } catch (error) {
      console.error('Failed to fetch comments:', error);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setLoading(true);
    try {
      await axios.post(
        `${BACKEND_URL}/api/tasks/${taskId}/comments`,
        { content: newComment },
        { headers: getAuthHeader() }
      );
      
      setNewComment('');
      await fetchComments();
    } catch (error) {
      alert('Failed to add comment: ' + (error.response?.data?.detail || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="fixed inset-0 bg-black/95 backdrop-blur-xl flex items-center justify-center p-4 z-[300]">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-2xl h-[80vh] flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-black text-white uppercase italic">
              💬 Comments
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              {comments.length} message{comments.length !== 1 ? 's' : ''}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-white text-2xl"
          >
            ✕
          </button>
        </div>

        {/* Comments List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
          {comments.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-slate-500 text-lg mb-2">No comments yet</p>
              <p className="text-slate-600 text-sm">Be the first to leave a message!</p>
            </div>
          ) : (
            comments.map((comment) => (
              <div
                key={comment.id}
                className={`p-4 rounded-2xl ${
                  comment.user_email === user?.email
                    ? 'bg-sky-900/30 border border-sky-500/20 ml-8'
                    : 'bg-slate-800 border border-slate-700 mr-8'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <span className="text-white font-bold text-sm">
                      {comment.user_name}
                    </span>
                    <span className="text-slate-500 text-xs ml-2">
                      {comment.user_email}
                    </span>
                  </div>
                  <span className="text-slate-500 text-xs">
                    {formatDate(comment.created_at)}
                  </span>
                </div>
                <p className="text-slate-300 text-sm leading-relaxed">
                  {comment.content}
                </p>
              </div>
            ))
          )}
        </div>

        {/* Comment Input */}
        <form onSubmit={handleAddComment} className="p-6 border-t border-slate-800">
          <div className="flex gap-3">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Type your message..."
              className="flex-1 bg-slate-800 border border-slate-700 rounded-xl p-4 text-white outline-none focus:border-sky-500 resize-none h-20"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !newComment.trim()}
              className="bg-sky-600 hover:bg-sky-500 text-white font-black px-8 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed uppercase"
            >
              {loading ? '...' : 'SEND'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CommentsPanel;
