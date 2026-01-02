import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '@/contexts/AuthContext';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const TeamModal = ({ task, onClose, onSuccess }) => {
  const { getAuthHeader } = useAuth();
  const [users, setUsers] = useState([]);
  const [selectedWorkers, setSelectedWorkers] = useState([]);
  const [clientEmail, setClientEmail] = useState('');
  const [message, setMessage] = useState('');
  const [activeTab, setActiveTab] = useState('assign'); // assign or share
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/users`, {
        headers: getAuthHeader()
      });
      setUsers(response.data);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
  };

  const handleAssignWorkers = async () => {
    if (selectedWorkers.length === 0) {
      alert('Please select at least one worker');
      return;
    }

    setLoading(true);
    try {
      await axios.post(
        `${BACKEND_URL}/api/tasks/${task.id}/assign`,
        {
          task_id: task.id,
          worker_emails: selectedWorkers,
          notes: message
        },
        { headers: getAuthHeader() }
      );
      
      alert(`Task assigned to ${selectedWorkers.length} worker(s)`);
      onSuccess();
      onClose();
    } catch (error) {
      alert('Failed to assign workers: ' + (error.response?.data?.detail || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const handleShareWithClient = async () => {
    if (!clientEmail) {
      alert('Please enter client email');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(
        `${BACKEND_URL}/api/tasks/${task.id}/share`,
        {
          task_id: task.id,
          client_email: clientEmail,
          message: message
        },
        { headers: getAuthHeader() }
      );
      
      alert('Quote shared with client! Share link: ' + response.data.share_link);
      onSuccess();
      onClose();
    } catch (error) {
      alert('Failed to share: ' + (error.response?.data?.detail || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const workers = users.filter(u => u.role === 'worker' || u.role === 'supervisor');
  const clients = users.filter(u => u.role === 'client');

  return (
    <div className="fixed inset-0 bg-black/95 backdrop-blur-xl flex items-center justify-center p-4 z-[300]">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-2xl p-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-2xl font-black text-white uppercase italic mb-2">
              Team Management
            </h2>
            <p className="text-slate-400 text-sm">{task.name}</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-white text-2xl"
          >
            ✕
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 bg-slate-800 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('assign')}
            className={`flex-1 py-3 rounded-lg font-bold text-sm transition-all ${
              activeTab === 'assign' ? 'bg-emerald-600 text-white' : 'text-slate-400'
            }`}
          >
            👷 ASSIGN WORKERS
          </button>
          <button
            onClick={() => setActiveTab('share')}
            className={`flex-1 py-3 rounded-lg font-bold text-sm transition-all ${
              activeTab === 'share' ? 'bg-sky-600 text-white' : 'text-slate-400'
            }`}
          >
            📤 SHARE WITH CLIENT
          </button>
        </div>

        {/* Assign Workers Tab */}
        {activeTab === 'assign' && (
          <div className="space-y-4">
            <div>
              <label className="text-white font-bold text-sm mb-3 block">
                Select Workers:
              </label>
              <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar">
                {workers.length === 0 ? (
                  <p className="text-slate-500 text-sm italic py-4">
                    No workers found. Add workers from team settings.
                  </p>
                ) : (
                  workers.map(worker => (
                    <label
                      key={worker.email}
                      className="flex items-center gap-3 p-4 bg-slate-800 rounded-xl cursor-pointer hover:bg-slate-700 transition-all"
                    >
                      <input
                        type="checkbox"
                        checked={selectedWorkers.includes(worker.email)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedWorkers([...selectedWorkers, worker.email]);
                          } else {
                            setSelectedWorkers(selectedWorkers.filter(email => email !== worker.email));
                          }
                        }}
                        className="w-5 h-5"
                      />
                      <div className="flex-1">
                        <div className="text-white font-bold">{worker.full_name}</div>
                        <div className="text-slate-400 text-sm">{worker.email}</div>
                      </div>
                      <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-1 rounded-full uppercase font-bold">
                        {worker.role}
                      </span>
                    </label>
                  ))
                )}
              </div>
            </div>

            <textarea
              placeholder="Optional notes for workers..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white outline-none focus:border-emerald-500 h-24"
            />

            <div className="flex gap-3 pt-4">
              <button
                onClick={handleAssignWorkers}
                disabled={loading || selectedWorkers.length === 0}
                className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-black py-4 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed uppercase"
              >
                {loading ? 'ASSIGNING...' : `ASSIGN TO ${selectedWorkers.length} WORKER(S)`}
              </button>
              <button
                onClick={onClose}
                className="px-8 bg-slate-800 text-slate-400 font-black py-4 rounded-xl uppercase"
              >
                CANCEL
              </button>
            </div>
          </div>
        )}

        {/* Share with Client Tab */}
        {activeTab === 'share' && (
          <div className="space-y-4">
            <div>
              <label className="text-white font-bold text-sm mb-3 block">
                Client Email:
              </label>
              <input
                type="email"
                placeholder="client@example.com"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white outline-none focus:border-sky-500"
              />
            </div>

            {clients.length > 0 && (
              <div>
                <label className="text-slate-400 text-xs mb-2 block">
                  Or select from existing clients:
                </label>
                <select
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white outline-none focus:border-sky-500"
                >
                  <option value="">-- Select Client --</option>
                  {clients.map(client => (
                    <option key={client.email} value={client.email}>
                      {client.full_name} ({client.email})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="text-white font-bold text-sm mb-3 block">
                Message for Client:
              </label>
              <textarea
                placeholder="Hi, please review this quote..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white outline-none focus:border-sky-500 h-32"
              />
            </div>

            <div className="bg-sky-900/20 border border-sky-500/30 p-4 rounded-xl">
              <p className="text-sky-400 text-sm">
                <strong>Quote Details:</strong> ${task.total?.toFixed(2)} total • {task.hours}h • {task.materials} materials
              </p>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                onClick={handleShareWithClient}
                disabled={loading || !clientEmail}
                className="flex-1 bg-sky-600 hover:bg-sky-500 text-white font-black py-4 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed uppercase"
              >
                {loading ? 'SHARING...' : 'SHARE QUOTE'}
              </button>
              <button
                onClick={onClose}
                className="px-8 bg-slate-800 text-slate-400 font-black py-4 rounded-xl uppercase"
              >
                CANCEL
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeamModal;
