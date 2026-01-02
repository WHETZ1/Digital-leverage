import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login, register } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    full_name: '',
    company_name: '',
    role: 'admin'
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = isLogin 
        ? await login(formData.email, formData.password)
        : await register(formData);

      if (!result.success) {
        setError(result.error);
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Logo/Brand */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-black text-white tracking-tighter italic uppercase mb-2">
            SMART<span className="text-sky-500">EST</span>
          </h1>
          <p className="text-slate-400 text-sm uppercase tracking-widest font-bold">
            Digital Leverage Platform
          </p>
        </div>

        {/* Auth Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl">
          <div className="flex gap-2 mb-6 bg-slate-800 p-1 rounded-xl">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-3 rounded-lg font-bold text-sm transition-all ${
                isLogin ? 'bg-sky-600 text-white' : 'text-slate-400'
              }`}
            >
              LOGIN
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-3 rounded-lg font-bold text-sm transition-all ${
                !isLogin ? 'bg-sky-600 text-white' : 'text-slate-400'
              }`}
            >
              SIGN UP
            </button>
          </div>

          {error && (
            <div className="bg-red-900/20 border border-red-500/50 text-red-400 p-4 rounded-xl mb-6 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <>
                <input
                  type="text"
                  placeholder="Full Name"
                  value={formData.full_name}
                  onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white outline-none focus:border-sky-500"
                  required
                />
                <input
                  type="text"
                  placeholder="Company Name"
                  value={formData.company_name}
                  onChange={(e) => setFormData({...formData, company_name: e.target.value})}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white outline-none focus:border-sky-500"
                  required
                />
              </>
            )}

            <input
              type="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white outline-none focus:border-sky-500"
              required
            />

            <input
              type="password"
              placeholder="Password"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white outline-none focus:border-sky-500"
              required
            />

            {!isLogin && (
              <select
                value={formData.role}
                onChange={(e) => setFormData({...formData, role: e.target.value})}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white outline-none focus:border-sky-500"
              >
                <option value="admin">Admin (Full Access)</option>
                <option value="supervisor">Supervisor</option>
                <option value="worker">Worker</option>
              </select>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-sky-600 hover:bg-sky-500 text-white font-black py-4 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wider"
            >
              {loading ? 'PLEASE WAIT...' : isLogin ? 'LOGIN' : 'CREATE ACCOUNT'}
            </button>
          </form>

          {isLogin && (
            <div className="mt-6 text-center">
              <p className="text-slate-500 text-sm">
                Demo Account: admin@digitalleverage.com / admin123
              </p>
            </div>
          )}
        </div>

        <div className="mt-6 text-center text-slate-500 text-xs">
          <p>© 2026 Digital Leverage • Tradie Business Platform</p>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
