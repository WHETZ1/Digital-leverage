import React, { useEffect, useState } from 'react';
import '@/App.css';
import axios from 'axios';
import SWMSTab from '@/components/SWMSTab';
import SWMSModal from '@/components/SWMSModal';
import TeamModal from '@/components/TeamModal';
import CommentsPanel from '@/components/CommentsPanel';
import AuthPage from '@/components/AuthPage';
import { useAuth } from '@/contexts/AuthContext';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  const { user, loading: authLoading, logout, getAuthHeader } = useAuth();
  
  // Show loading while checking auth
  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-white text-2xl font-bold">Loading...</div>
      </div>
    );
  }

  // Show auth page if not logged in
  if (!user) {
    return <AuthPage />;
  }

  // Main app for authenticated users
  return <MainApp user={user} logout={logout} getAuthHeader={getAuthHeader} />;
}

function MainApp({ user, logout, getAuthHeader }) {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total_gross: 0, total_hours: 0, total_materials: 0, total_tax: 0 });
  const [activeTab, setActiveTab] = useState('tasks');
  const [isLocked, setIsLocked] = useState(false);
  const [clientName, setClientName] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // SWMS State
  const [swmsList, setSwmsList] = useState([]);
  const [showSWMSModal, setShowSWMSModal] = useState(false);
  const [swmsForm, setSwmsForm] = useState({
    project_name: '',
    site_address: '',
    date: new Date().toISOString().split('T')[0],
    company_name: 'Digital Leverage',
    supervisor: '',
    workers: [''],
    work_description: '',
    high_risk_activities: [''],
    hazards: [{
      hazard: '',
      risk_level: 'Medium',
      control_measures: [''],
      ppe_required: ['']
    }],
    emergency_contacts: '000 (Emergency)',
    first_aid_location: ''
  });

  // Team/Communication State
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showComments, setShowComments] = useState(false);
  const [commentTaskId, setCommentTaskId] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    materials: 0,
    status: 'Active',
    complexity: 'Medium',
    role: 'Tradesman'
  });

  const SECRET_PIN = '1234';

  useEffect(() => {
    fetchTasks();
    fetchStats();
    fetchSWMS();
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchSWMS = async () => {
    try {
      const response = await axios.get(`${API}/swms`);
      setSwmsList(response.data);
    } catch (error) {
      console.error('Error fetching SWMS:', error);
    }
  };

  const fetchTasks = async () => {
    try {
      const response = await axios.get(`${API}/tasks`);
      setTasks(response.data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/stats`);
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const createTask = async () => {
    if (!formData.name.trim()) {
      alert('Task title is required.');
      return;
    }
    try {
      await axios.post(`${API}/tasks`, formData);
      await fetchTasks();
      await fetchStats();
      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error('Error creating task:', error);
    }
  };

  const updateTaskStatus = async (taskId) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    
    const statusFlow = ['Draft', 'Active', 'Completed', 'Paid'];
    const currentIndex = statusFlow.indexOf(task.status);
    const newStatus = statusFlow[(currentIndex + 1) % statusFlow.length];
    
    try {
      await axios.put(`${API}/tasks/${taskId}`, { status: newStatus });
      await fetchTasks();
      await fetchStats();
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const deleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to remove this job?')) return;
    try {
      await axios.delete(`${API}/tasks/${taskId}`);
      await fetchTasks();
      await fetchStats();
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      materials: 0,
      status: 'Active',
      complexity: 'Medium',
      role: 'Tradesman'
    });
  };

  const toggleLock = () => {
    if (isLocked) {
      const pin = window.prompt('Security PIN Required:');
      if (pin !== SECRET_PIN) {
        alert('Access Denied');
        return;
      }
    }
    setIsLocked(!isLocked);
  };

  const exportToCSV = () => {
    if (tasks.length === 0) {
      alert('No data to export.');
      return;
    }
    
    let csvContent = 'ID,Job Title,Status,Complexity,Role,Hours,Materials Cost,Labor Cost,Total Cost (inc. Tax)\n';
    tasks.forEach(task => {
      csvContent += `"${task.id}","${task.name}","${task.status}","${task.complexity}","${task.role}","${task.hours}","${task.materials}","${task.net.toFixed(2)}","${task.total.toFixed(2)}"\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `Estimator_Export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const clearAll = () => {
    if (!window.confirm('This will permanently wipe all data. Are you sure?')) return;
    tasks.forEach(task => deleteTask(task.id));
  };

  const aiAnalyze = (type) => {
    const activeTasks = tasks.filter(t => t.status === 'Active').length;
    const completedTasks = tasks.filter(t => t.status === 'Completed' || t.status === 'Paid').length;
    const totalTasks = tasks.length;
    const avgHours = totalTasks > 0 ? tasks.reduce((s, t) => s + t.hours, 0) / totalTasks : 0;
    
    if (type === 'efficiency') {
      return (
        <div>
          <strong className="text-amber-500">Efficiency Report:</strong> Based on current data:
          <ul className="mt-2 space-y-1">
            <li>• {activeTasks} tasks are currently in progress.</li>
            <li>• {completedTasks} tasks have been completed or paid.</li>
            <li>• Average task duration is estimated at {avgHours.toFixed(1)} hours.</li>
            <li>• <span className="text-sky-400">Recommendation:</span> Review task assignments for bottlenecks and consider batching similar low-complexity tasks.</li>
          </ul>
        </div>
      );
    } else {
      const totalRevenue = tasks.reduce((s, t) => s + t.total, 0);
      const totalMaterials = tasks.reduce((s, t) => s + t.materials, 0);
      const totalLabor = tasks.reduce((s, t) => s + t.net, 0);
      const netProfit = totalRevenue - totalMaterials - totalLabor;
      const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

      return (
        <div>
          <strong className="text-amber-500">Financial Health Check:</strong>
          <ul className="mt-2 space-y-1">
            <li>• Total Estimated Revenue: ${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</li>
            <li>• Total Materials Cost: ${totalMaterials.toLocaleString(undefined, { minimumFractionDigits: 2 })}</li>
            <li>• Total Labor Cost: ${totalLabor.toLocaleString(undefined, { minimumFractionDigits: 2 })}</li>
            <li>• Net Profit (Estimated): ${netProfit.toLocaleString(undefined, { minimumFractionDigits: 2 })}</li>
            <li>• Profit Margin: {profitMargin.toFixed(1)}%</li>
            <li><span className="text-sky-400">Insight:</span> Maintain or increase profit margin by optimizing labor hours and material sourcing.</li>
          </ul>
        </div>
      );
    }
  };

  const [aiResponse, setAiResponse] = useState('Standby for data analysis. Analysis reflects 2025 labor market trends.');

  const saveNewTask = async (task, index) => {
    if (!task.name.trim()) {
      alert('Task name is required.');
      return;
    }
    
    try {
      // Remove the temporary task from state
      const updated = tasks.filter((_, i) => i !== index);
      setTasks(updated);
      
      // Create the task via API
      await axios.post(`${API}/tasks`, {
        name: task.name,
        materials: task.materials,
        status: task.status,
        complexity: task.complexity,
        role: task.role
      });
      
      // Refresh data
      await fetchTasks();
      await fetchStats();
    } catch (error) {
      console.error('Error saving task:', error);
      alert('Failed to save task. Please try again.');
    }
  };

  const updateQuickEntry = async (task) => {
    try {
      await axios.put(`${API}/tasks/${task.id}`, {
        name: task.name,
        materials: task.materials,
        role: task.role,
        hours: task.hours  // Include hours for manual override
      });
      await fetchTasks();
      await fetchStats();
    } catch (error) {
      console.error('Error updating task:', error);
      alert('Failed to update task. Please try again.');
    }
  };

  // SWMS Functions
  const createSWMS = async () => {
    if (!swmsForm.project_name.trim() || !swmsForm.site_address.trim()) {
      alert('Project name and site address are required.');
      return;
    }
    try {
      await axios.post(`${API}/swms`, swmsForm);
      await fetchSWMS();
      setShowSWMSModal(false);
      resetSWMSForm();
    } catch (error) {
      console.error('Error creating SWMS:', error);
      alert('Failed to create SWMS. Please try again.');
    }
  };

  const deleteSWMS = async (swmsId) => {
    if (!window.confirm('Are you sure you want to delete this SWMS?')) return;
    try {
      await axios.delete(`${API}/swms/${swmsId}`);
      await fetchSWMS();
    } catch (error) {
      console.error('Error deleting SWMS:', error);
    }
  };

  const resetSWMSForm = () => {
    setSwmsForm({
      project_name: '',
      site_address: '',
      date: new Date().toISOString().split('T')[0],
      company_name: 'Digital Leverage',
      supervisor: '',
      workers: [''],
      work_description: '',
      high_risk_activities: [''],
      hazards: [{
        hazard: '',
        risk_level: 'Medium',
        control_measures: [''],
        ppe_required: ['']
      }],
      emergency_contacts: '000 (Emergency)',
      first_aid_location: ''
    });
  };

  const addWorker = () => {
    setSwmsForm({...swmsForm, workers: [...swmsForm.workers, '']});
  };

  const removeWorker = (index) => {
    const updated = swmsForm.workers.filter((_, i) => i !== index);
    setSwmsForm({...swmsForm, workers: updated});
  };

  const updateWorker = (index, value) => {
    const updated = [...swmsForm.workers];
    updated[index] = value;
    setSwmsForm({...swmsForm, workers: updated});
  };

  const addHighRiskActivity = () => {
    setSwmsForm({...swmsForm, high_risk_activities: [...swmsForm.high_risk_activities, '']});
  };

  const removeHighRiskActivity = (index) => {
    const updated = swmsForm.high_risk_activities.filter((_, i) => i !== index);
    setSwmsForm({...swmsForm, high_risk_activities: updated});
  };

  const updateHighRiskActivity = (index, value) => {
    const updated = [...swmsForm.high_risk_activities];
    updated[index] = value;
    setSwmsForm({...swmsForm, high_risk_activities: updated});
  };

  const addHazard = () => {
    setSwmsForm({
      ...swmsForm,
      hazards: [...swmsForm.hazards, {
        hazard: '',
        risk_level: 'Medium',
        control_measures: [''],
        ppe_required: ['']
      }]
    });
  };

  const removeHazard = (index) => {
    const updated = swmsForm.hazards.filter((_, i) => i !== index);
    setSwmsForm({...swmsForm, hazards: updated});
  };

  const updateHazard = (index, field, value) => {
    const updated = [...swmsForm.hazards];
    updated[index][field] = value;
    setSwmsForm({...swmsForm, hazards: updated});
  };

  const addControlMeasure = (hazardIndex) => {
    const updated = [...swmsForm.hazards];
    updated[hazardIndex].control_measures.push('');
    setSwmsForm({...swmsForm, hazards: updated});
  };

  const updateControlMeasure = (hazardIndex, measureIndex, value) => {
    const updated = [...swmsForm.hazards];
    updated[hazardIndex].control_measures[measureIndex] = value;
    setSwmsForm({...swmsForm, hazards: updated});
  };

  const removeControlMeasure = (hazardIndex, measureIndex) => {
    const updated = [...swmsForm.hazards];
    updated[hazardIndex].control_measures = updated[hazardIndex].control_measures.filter((_, i) => i !== measureIndex);
    setSwmsForm({...swmsForm, hazards: updated});
  };

  const addPPE = (hazardIndex) => {
    const updated = [...swmsForm.hazards];
    updated[hazardIndex].ppe_required.push('');
    setSwmsForm({...swmsForm, hazards: updated});
  };

  const updatePPE = (hazardIndex, ppeIndex, value) => {
    const updated = [...swmsForm.hazards];
    updated[hazardIndex].ppe_required[ppeIndex] = value;
    setSwmsForm({...swmsForm, hazards: updated});
  };

  const removePPE = (hazardIndex, ppeIndex) => {
    const updated = [...swmsForm.hazards];
    updated[hazardIndex].ppe_required = updated[hazardIndex].ppe_required.filter((_, i) => i !== ppeIndex);
    setSwmsForm({...swmsForm, hazards: updated});
  };

  return (
    <div className="flex flex-col h-screen">
      <div className="flex-1 overflow-y-auto custom-scrollbar pb-20">
        <div className="max-w-7xl mx-auto p-4 md:p-8">
          
          <div className="no-print flex flex-wrap justify-between items-center mb-8 gap-4">
            <div className="bg-sky-500/10 border border-sky-500/20 px-4 py-2 rounded-2xl flex gap-4 items-center">
              <span className="text-sky-400 font-mono text-xs tracking-widest font-bold uppercase border-r border-sky-500/20 pr-4">
                {currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
              </span>
              <input 
                type="text" 
                placeholder="CLIENT / PROJECT NAME" 
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="bg-transparent border-none text-xs font-black text-white outline-none w-32 md:w-48 uppercase tracking-widest"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {/* User Info */}
              <div className="bg-slate-800 border border-slate-700 px-4 py-2 rounded-xl flex items-center gap-2">
                <div className="w-8 h-8 bg-sky-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                  {user.full_name.charAt(0)}
                </div>
                <div className="hidden md:block">
                  <div className="text-white text-xs font-bold">{user.full_name}</div>
                  <div className="text-slate-500 text-[10px] uppercase">{user.role}</div>
                </div>
              </div>
              
              <button 
                onClick={toggleLock}
                className={`${isLocked ? 'bg-red-600' : 'bg-amber-600 hover:bg-amber-500'} text-white px-3 md:px-5 py-2.5 rounded-xl text-xs font-black transition-all`}
                data-testid="lock-button"
              >
                {isLocked ? '🔒' : '🔓'}
              </button>
              <button 
                onClick={exportToCSV}
                className="bg-slate-800 hover:bg-slate-700 text-white px-3 md:px-5 py-2.5 rounded-xl text-xs font-black border border-slate-700"
                data-testid="export-csv-button"
              >
                📊
              </button>
              <button 
                onClick={() => window.print()}
                className="bg-slate-800 hover:bg-slate-700 text-white px-3 md:px-5 py-2.5 rounded-xl text-xs font-black border border-slate-700"
                data-testid="print-button"
              >
                🖨️
              </button>
              <button 
                onClick={logout}
                className="bg-red-900/20 text-red-400 hover:bg-red-500 hover:text-white px-3 md:px-5 py-2.5 rounded-xl text-xs font-black transition-all"
                data-testid="logout-button"
              >
                LOGOUT
              </button>
            </div>
          </div>

          <header className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-slate-800 pb-10">
            <div>
              <h1 className="text-5xl font-black text-white tracking-tighter italic uppercase">
                SMART<span className="text-sky-500">EST</span>
              </h1>
              <p className="text-slate-500 font-bold uppercase text-[10px] tracking-[0.5em] mt-2">
                Omni-Build 4.1 • Enterprise Resource Planning
              </p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-1 bg-slate-900/50 p-1 rounded-3xl border border-slate-800 w-full md:w-auto">
              <div className="px-4 md:px-6 py-4 text-center">
                <div className="text-lg md:text-xl font-bold text-emerald-400" data-testid="stat-gross">
                  ${stats.total_gross.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </div>
                <div className="text-[9px] uppercase font-bold text-slate-500">Total</div>
              </div>
              <div className="px-4 md:px-6 py-4 text-center border-l md:border-x border-slate-800">
                <div className="text-lg md:text-xl font-bold text-sky-400" data-testid="stat-hours">
                  {stats.total_hours}h
                </div>
                <div className="text-[9px] uppercase font-bold text-slate-500">Hours</div>
              </div>
              <div className="px-4 md:px-6 py-4 text-center border-l md:border-r border-slate-800">
                <div className="text-lg md:text-xl font-bold text-amber-400" data-testid="stat-materials">
                  ${stats.total_materials.toLocaleString()}
                </div>
                <div className="text-[9px] uppercase font-bold text-slate-500">Materials</div>
              </div>
              <div className="px-4 md:px-6 py-4 text-center border-l border-slate-800">
                <div className="text-lg md:text-xl font-bold text-slate-300" data-testid="stat-tax">
                  ${stats.total_tax.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </div>
                <div className="text-[9px] uppercase font-bold text-slate-500">GST (10%)</div>
              </div>
            </div>
          </header>

          <div className={`transition-all duration-700 ${isLocked ? 'encrypted' : ''}`}>
            <nav className="no-print mb-10 flex flex-wrap gap-2 bg-slate-900 p-1.5 rounded-2xl w-fit border border-slate-800">
              <button 
                onClick={() => setActiveTab('tasks')}
                className={`tab-btn px-8 py-3 rounded-xl font-black text-xs tracking-widest ${
                  activeTab === 'tasks' ? 'bg-sky-600 text-white' : 'text-slate-500 hover:bg-slate-800'
                }`}
                data-testid="tasks-tab-button"
              >
                BOARD
              </button>
              <button 
                onClick={() => setActiveTab('quickentry')}
                className={`tab-btn px-8 py-3 rounded-xl font-black text-xs tracking-widest ${
                  activeTab === 'quickentry' ? 'bg-emerald-600 text-white' : 'text-emerald-500 hover:bg-emerald-900/20'
                }`}
                data-testid="quickentry-tab-button"
              >
                ⚡ QUICK ENTRY
              </button>
              <button 
                onClick={() => setActiveTab('swms')}
                className={`tab-btn px-8 py-3 rounded-xl font-black text-xs tracking-widest ${
                  activeTab === 'swms' ? 'bg-orange-600 text-white' : 'text-orange-500 hover:bg-orange-900/20'
                }`}
                data-testid="swms-tab-button"
              >
                🛡️ SWMS
              </button>
              <button 
                onClick={() => setActiveTab('finance')}
                className={`tab-btn px-8 py-3 rounded-xl font-black text-xs tracking-widest ${
                  activeTab === 'finance' ? 'bg-sky-600 text-white' : 'text-slate-500 hover:bg-slate-800'
                }`}
                data-testid="finance-tab-button"
              >
                FINANCE
              </button>
              <button 
                onClick={() => setActiveTab('ai')}
                className={`tab-btn px-8 py-3 rounded-xl font-black text-xs tracking-widest flex items-center gap-2 ${
                  activeTab === 'ai' ? 'bg-amber-600 text-white' : 'text-amber-500 hover:bg-amber-900/20'
                }`}
                data-testid="ai-tab-button"
              >
                ✨ AI ASSIST
              </button>
              <button 
                onClick={() => setActiveTab('manual')}
                className={`tab-btn px-8 py-3 rounded-xl font-black text-xs tracking-widest italic ${
                  activeTab === 'manual' ? 'bg-sky-600 text-white' : 'text-slate-500 hover:bg-slate-800'
                }`}
                data-testid="manual-tab-button"
              >
                MANUAL
              </button>
            </nav>

            {activeTab === 'tasks' && (
              <div className="tab-content active">
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-2xl font-bold text-white tracking-tight italic">Workforce Allocation</h2>
                  <button 
                    onClick={() => setShowModal(true)}
                    className="no-print bg-white text-black px-8 py-3 rounded-xl font-black hover:bg-sky-400 transition-all shadow-xl shadow-sky-500/10"
                    data-testid="create-job-button"
                  >
                    + CREATE JOB
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="task-list">
                  {tasks.length === 0 ? (
                    <div className="col-span-full py-24 text-center border-2 border-dashed border-slate-800 rounded-3xl text-slate-700 uppercase font-bold">
                      No jobs found. Click '+ CREATE JOB' to begin.
                    </div>
                  ) : (
                    tasks.map(task => (
                      <div 
                        key={task.id}
                        className={`bg-slate-900 border border-slate-800 p-8 rounded-[2.5rem] relative group status-${task.status}`}
                        data-testid={`task-card-${task.id}`}
                      >
                        <button 
                          onClick={() => deleteTask(task.id)}
                          className="no-print absolute top-6 right-6 text-slate-700 hover:text-red-500 transition-all"
                          data-testid={`delete-task-${task.id}`}
                        >
                          ✕
                        </button>
                        <div className="flex justify-between items-start mb-6">
                          <button 
                            onClick={() => updateTaskStatus(task.id)}
                            className="text-[9px] font-black px-4 py-1.5 rounded-full uppercase bg-black/40 text-slate-400 cursor-pointer"
                            data-testid={`task-status-${task.id}`}
                          >
                            {task.status}
                          </button>
                          <span className="text-emerald-400 font-black text-sm" data-testid={`task-total-${task.id}`}>
                            ${task.total.toFixed(2)}
                          </span>
                        </div>
                        <h4 className="text-xl font-bold text-white mb-1 uppercase" data-testid={`task-name-${task.id}`}>
                          {task.name}
                        </h4>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                          {task.role} • {task.hours}h • ${task.materials} Mats
                        </p>
                        
                        {/* Team Actions */}
                        <div className="mt-4 pt-4 border-t border-slate-800 flex gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTask(task);
                              setShowTeamModal(true);
                            }}
                            className="flex-1 bg-slate-800 hover:bg-emerald-600 text-slate-400 hover:text-white px-3 py-2 rounded-lg text-xs font-bold transition-all"
                          >
                            👷 TEAM
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setCommentTaskId(task.id);
                              setShowComments(true);
                            }}
                            className="flex-1 bg-slate-800 hover:bg-sky-600 text-slate-400 hover:text-white px-3 py-2 rounded-lg text-xs font-bold transition-all"
                          >
                            💬 CHAT
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {activeTab === 'quickentry' && (
              <div className="tab-content active">
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-2xl font-bold text-white tracking-tight italic">Quick Entry Table</h2>
                  <button 
                    onClick={() => {
                      const newRow = {
                        id: `temp-${Date.now()}`,
                        name: 'New Task',
                        materials: 0,
                        status: 'Active',
                        complexity: 'Medium',
                        role: 'Tradesman',
                        hours: 5,
                        net: 325,
                        total: 357.5,
                        isEditing: true,
                        isNew: true
                      };
                      setTasks([...tasks, newRow]);
                    }}
                    className="no-print bg-emerald-600 text-white px-8 py-3 rounded-xl font-black hover:bg-emerald-500 transition-all shadow-xl shadow-emerald-500/10"
                    data-testid="add-row-button"
                  >
                    + ADD ROW
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <div className="bg-slate-900 rounded-[2.5rem] border border-slate-800 overflow-hidden shadow-2xl min-w-[800px]">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-black/50 border-b border-slate-800">
                        <tr className="text-slate-500 uppercase font-black text-[10px] tracking-widest">
                          <th className="px-6 py-4">Worker/Task</th>
                          <th className="px-6 py-4">Trade/Role</th>
                          <th className="px-6 py-4 text-right">Rate ($/h)</th>
                          <th className="px-6 py-4 text-right">Hours</th>
                          <th className="px-6 py-4 text-right">Materials ($)</th>
                          <th className="px-6 py-4 text-right">Total ($)</th>
                          <th className="px-6 py-4 text-center">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800" data-testid="quickentry-table-body">
                        {tasks.length === 0 ? (
                          <tr>
                            <td colSpan="7" className="text-center py-10 text-slate-700 uppercase font-bold">
                              No entries. Click '+ ADD ROW' to begin.
                            </td>
                          </tr>
                        ) : (
                          tasks.map((task, index) => {
                            const roleRate = task.role === 'Apprentice' ? 30 : task.role === 'Master' ? 110 : 65;
                            return (
                              <tr key={task.id} className="hover:bg-slate-800/50 transition-colors">
                                <td className="px-6 py-4">
                                  <input
                                    type="text"
                                    value={task.name}
                                    onChange={(e) => {
                                      const updated = [...tasks];
                                      updated[index].name = e.target.value;
                                      setTasks(updated);
                                    }}
                                    onBlur={() => task.isNew && saveNewTask(task, index)}
                                    className="bg-transparent border border-slate-700 rounded-lg px-3 py-1.5 text-white text-sm w-full outline-none focus:border-emerald-500"
                                    data-testid={`quickentry-name-${task.id}`}
                                  />
                                </td>
                                <td className="px-6 py-4">
                                  <select
                                    value={task.role}
                                    onChange={(e) => {
                                      const updated = [...tasks];
                                      updated[index].role = e.target.value;
                                      setTasks(updated);
                                    }}
                                    onBlur={() => task.isNew && saveNewTask(task, index)}
                                    className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-white text-sm w-full outline-none focus:border-emerald-500"
                                    data-testid={`quickentry-role-${task.id}`}
                                  >
                                    <option value="Apprentice">Apprentice</option>
                                    <option value="Tradesman">Tradesman</option>
                                    <option value="Master">Master</option>
                                  </select>
                                </td>
                                <td className="px-6 py-4 text-right">
                                  <span className="text-sky-400 font-bold">${roleRate}</span>
                                </td>
                                <td className="px-6 py-4">
                                  <input
                                    type="number"
                                    value={task.hours}
                                    onChange={(e) => {
                                      const updated = [...tasks];
                                      updated[index].hours = parseInt(e.target.value) || 0;
                                      setTasks(updated);
                                    }}
                                    onBlur={() => task.isNew && saveNewTask(task, index)}
                                    className="bg-transparent border border-slate-700 rounded-lg px-3 py-1.5 text-white text-sm w-20 text-right outline-none focus:border-emerald-500"
                                    data-testid={`quickentry-hours-${task.id}`}
                                  />
                                </td>
                                <td className="px-6 py-4">
                                  <input
                                    type="number"
                                    value={task.materials}
                                    onChange={(e) => {
                                      const updated = [...tasks];
                                      updated[index].materials = parseFloat(e.target.value) || 0;
                                      setTasks(updated);
                                    }}
                                    onBlur={() => task.isNew && saveNewTask(task, index)}
                                    className="bg-transparent border border-slate-700 rounded-lg px-3 py-1.5 text-white text-sm w-24 text-right outline-none focus:border-emerald-500"
                                    data-testid={`quickentry-materials-${task.id}`}
                                  />
                                </td>
                                <td className="px-6 py-4 text-right">
                                  <span className="text-emerald-400 font-black">
                                    ${task.total.toFixed(2)}
                                  </span>
                                </td>
                                <td className="px-6 py-4">
                                  <div className="flex gap-2 justify-center">
                                    <button
                                      onClick={async () => {
                                        if (task.isNew) {
                                          await saveNewTask(task, index);
                                        } else {
                                          await updateQuickEntry(task);
                                        }
                                      }}
                                      className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-1.5 rounded-lg text-xs font-bold transition-all"
                                      data-testid={`quickentry-update-${task.id}`}
                                    >
                                      {task.isNew ? 'SAVE' : 'UPDATE'}
                                    </button>
                                    <button
                                      onClick={() => deleteTask(task.id)}
                                      className="bg-red-900/20 hover:bg-red-500 text-red-400 hover:text-white px-4 py-1.5 rounded-lg text-xs font-bold transition-all"
                                      data-testid={`quickentry-delete-${task.id}`}
                                    >
                                      DEL
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                      <tfoot className="bg-black/70 border-t-2 border-emerald-500/30">
                        <tr>
                          <td colSpan="5" className="px-6 py-6 text-right">
                            <span className="text-white font-black text-lg uppercase tracking-wider">Grand Total:</span>
                          </td>
                          <td className="px-6 py-6 text-right">
                            <span className="text-emerald-400 font-black text-2xl" data-testid="quickentry-grand-total">
                              ${stats.total_gross.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </span>
                          </td>
                          <td></td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'swms' && (
              <SWMSTab 
                swmsList={swmsList}
                deleteSWMS={deleteSWMS}
                setShowSWMSModal={setShowSWMSModal}
              />
            )}

            {activeTab === 'finance' && (
              <div className="tab-content active">
                <div className="bg-slate-900 rounded-[2.5rem] border border-slate-800 overflow-hidden shadow-2xl">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-black/50 border-b border-slate-800">
                      <tr className="text-slate-500 uppercase font-black text-[10px] tracking-widest">
                        <th className="px-8 py-6">Job Description</th>
                        <th className="px-8 py-6 text-right">Labor ($)</th>
                        <th className="px-8 py-6 text-right">Materials ($)</th>
                        <th className="px-8 py-6 text-right">Subtotal (Inc. Tax)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800" data-testid="finance-table-body">
                      {tasks.length === 0 ? (
                        <tr>
                          <td colSpan="4" className="text-center py-10 text-slate-700 uppercase font-bold">
                            No financial data available.
                          </td>
                        </tr>
                      ) : (
                        tasks.map(task => (
                          <tr key={task.id}>
                            <td className="px-8 py-6 font-bold text-white">
                              {task.name}<br />
                              <span className="text-[9px] text-slate-500 uppercase">{task.status}</span>
                            </td>
                            <td className="px-8 py-6 text-right">${task.net.toFixed(2)}</td>
                            <td className="px-8 py-6 text-right text-amber-500">${task.materials.toFixed(2)}</td>
                            <td className="px-8 py-6 text-right font-black text-emerald-400">${task.total.toFixed(2)}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'ai' && (
              <div className="tab-content active">
                <div className="max-w-2xl mx-auto bg-slate-900 rounded-[2.5rem] p-10 border border-amber-500/20 relative overflow-hidden">
                  <h3 className="text-amber-500 font-black text-xl mb-6 flex items-center gap-3 italic uppercase tracking-tighter">
                    Business Diagnostic Engine
                  </h3>
                  <div 
                    className="bg-black/40 p-8 rounded-[2rem] text-slate-300 text-sm leading-relaxed mb-8 border border-slate-800 min-h-[120px]"
                    data-testid="ai-response-box"
                  >
                    {aiResponse}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button 
                      onClick={() => setAiResponse(aiAnalyze('efficiency'))}
                      className="bg-slate-800 hover:bg-amber-600 p-6 rounded-2xl text-left transition-all border border-slate-700"
                      data-testid="ai-efficiency-button"
                    >
                      <div className="font-black text-white text-xs uppercase mb-1">Labor Optimization</div>
                      <div className="text-[10px] text-slate-500 italic">Audit Skill-to-Task ROI.</div>
                    </button>
                    <button 
                      onClick={() => setAiResponse(aiAnalyze('profit'))}
                      className="bg-slate-800 hover:bg-amber-600 p-6 rounded-2xl text-left transition-all border border-slate-700"
                      data-testid="ai-profit-button"
                    >
                      <div className="font-black text-white text-xs uppercase mb-1">Financial Integrity</div>
                      <div className="text-[10px] text-slate-500 italic">Audit margins & cash flow.</div>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'manual' && (
              <div className="tab-content active">
                <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="bg-slate-900 p-10 rounded-[2.5rem] border border-slate-800">
                    <h4 className="text-sky-500 font-black mb-6 uppercase tracking-widest">Pricing Matrix</h4>
                    <div className="space-y-6 text-sm text-slate-400">
                      <div className="border-b border-slate-800 pb-4">
                        <strong className="text-white block">APPRENTICE ($30/h)</strong>
                        Entry-level tasks, site prep, cleaning, basic labor.
                      </div>
                      <div className="border-b border-slate-800 pb-4">
                        <strong className="text-white block">TRADESMAN ($65/h)</strong>
                        Standard skilled work, installations, troubleshooting.
                      </div>
                      <div>
                        <strong className="text-white block">MASTER ($110/h)</strong>
                        Design, high-voltage, complex logic, or project oversight.
                      </div>
                    </div>
                  </div>
                  <div className="bg-slate-900 p-10 rounded-[2.5rem] border border-slate-800">
                    <h4 className="text-sky-500 font-black mb-6 uppercase tracking-widest">Logic & Security</h4>
                    <ul className="space-y-4 text-sm text-slate-400 italic">
                      <li>• <strong className="text-white">Tax:</strong> Automatically applies 10% to the combined total.</li>
                      <li>• <strong className="text-white">Security:</strong> PIN is set to <span className="bg-white text-black px-2 font-black rounded">1234</span>.</li>
                      <li>• <strong className="text-white">Persistence:</strong> Data is stored in MongoDB database.</li>
                      <li>• <strong className="text-white">Workflow:</strong> Click status pills on cards to move from Draft to Paid.</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/95 backdrop-blur-xl flex items-center justify-center p-4 z-[200]">
          <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] w-full max-w-lg p-10 shadow-2xl">
            <h2 className="text-3xl font-black text-white mb-8 italic uppercase underline decoration-sky-500 tracking-tighter">
              Configure Job
            </h2>
            <div className="space-y-6">
              <input 
                type="text" 
                placeholder="Task Title (e.g., Switchboard Upgrade)" 
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full bg-slate-800 border border-slate-700 rounded-2xl p-5 text-white outline-none"
                data-testid="modal-task-name"
              />
              
              <div className="grid grid-cols-2 gap-4">
                <input 
                  type="number" 
                  placeholder="Materials Cost ($)" 
                  value={formData.materials}
                  onChange={(e) => setFormData({...formData, materials: parseFloat(e.target.value) || 0})}
                  className="bg-slate-800 border border-slate-700 rounded-2xl p-5 text-white outline-none"
                  data-testid="modal-materials"
                />
                <select 
                  value={formData.status}
                  onChange={(e) => setFormData({...formData, status: e.target.value})}
                  className="bg-slate-800 border border-slate-700 rounded-2xl p-5 text-white outline-none"
                  data-testid="modal-status"
                >
                  <option value="Draft">Draft</option>
                  <option value="Active">Active</option>
                  <option value="Completed">Completed</option>
                  <option value="Paid">Paid</option>
                </select>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <select 
                  value={formData.complexity}
                  onChange={(e) => setFormData({...formData, complexity: e.target.value})}
                  className="bg-slate-800 border border-slate-700 rounded-2xl p-5 text-white outline-none"
                  data-testid="modal-complexity"
                >
                  <option value="Low">Low (2h)</option>
                  <option value="Medium">Medium (5h)</option>
                  <option value="High">High (13h)</option>
                </select>
                <select 
                  value={formData.role}
                  onChange={(e) => setFormData({...formData, role: e.target.value})}
                  className="bg-slate-800 border border-slate-700 rounded-2xl p-5 text-white outline-none"
                  data-testid="modal-role"
                >
                  <option value="Apprentice">Apprentice ($30/h)</option>
                  <option value="Tradesman">Tradesman ($65/h)</option>
                  <option value="Master">Master ($110/h)</option>
                </select>
              </div>
              
              <div className="flex gap-4 pt-6">
                <button 
                  onClick={createTask}
                  className="flex-1 bg-sky-600 text-white font-black py-5 rounded-2xl hover:bg-sky-500 transition-all uppercase"
                  data-testid="modal-save-button"
                >
                  Save Job
                </button>
                <button 
                  onClick={() => { setShowModal(false); resetForm(); }}
                  className="flex-1 bg-slate-800 text-slate-400 font-black py-5 rounded-2xl uppercase"
                  data-testid="modal-cancel-button"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <SWMSModal 
        showSWMSModal={showSWMSModal}
        swmsForm={swmsForm}
        setSwmsForm={setSwmsForm}
        createSWMS={createSWMS}
        setShowSWMSModal={setShowSWMSModal}
        resetSWMSForm={resetSWMSForm}
        addWorker={addWorker}
        removeWorker={removeWorker}
        updateWorker={updateWorker}
        addHighRiskActivity={addHighRiskActivity}
        removeHighRiskActivity=  {removeHighRiskActivity}
        updateHighRiskActivity={updateHighRiskActivity}
        addHazard={addHazard}
        removeHazard={removeHazard}
        updateHazard={updateHazard}
        addControlMeasure={addControlMeasure}
        updateControlMeasure={updateControlMeasure}
        removeControlMeasure={removeControlMeasure}
        addPPE={addPPE}
        updatePPE={updatePPE}
        removePPE={removePPE}
      />

      {/* Team Modal */}
      {showTeamModal && selectedTask && (
        <TeamModal
          task={selectedTask}
          onClose={() => {
            setShowTeamModal(false);
            setSelectedTask(null);
          }}
          onSuccess={() => {
            fetchTasks();
          }}
        />
      )}

      {/* Comments Panel */}
      {showComments && commentTaskId && (
        <CommentsPanel
          taskId={commentTaskId}
          onClose={() => {
            setShowComments(false);
            setCommentTaskId(null);
          }}
        />
      )}
    </div>
  );
}

export default App;
