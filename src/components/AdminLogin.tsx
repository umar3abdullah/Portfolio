import React, { useState } from 'react';
import { Lock, Eye, EyeOff, ArrowLeft, AlertCircle } from 'lucide-react';
import { supabase, hasSupabaseConfig } from '../services/supabaseClient';

interface AdminLoginProps {
  onLoginSuccess: (tokenOrFlag: string) => void;
  onBack: () => void;
}

const AdminLogin: React.FC<AdminLoginProps> = ({ onLoginSuccess, onBack }) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isSupabase = hasSupabaseConfig();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isSupabase && supabase) {
        const { data, error: authError } = await supabase.auth.signInWithPassword({
          email: 'admin@umarportfolio.com',
          password,
        });

        if (authError) {
          throw new Error('Incorrect password.');
        }

        if (data.session) {
          onLoginSuccess(data.session.access_token);
        } else {
          throw new Error('Authentication failed.');
        }
      } else {
        // Direct single strong password check
        if (password === 'F00lish#PortfolioUmar') {
          localStorage.setItem('portfolio_admin_auth', 'true');
          onLoginSuccess('local-session-active');
        } else {
          throw new Error('Incorrect password.');
        }
      }
    } catch (err: any) {
      setError(err.message || 'Incorrect password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white p-4 sm:p-6 lg:p-8">
      {/* Top Left Back Button */}
      <button
        onClick={onBack}
        className="absolute top-6 left-6 inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors duration-200 text-sm font-semibold"
      >
        <ArrowLeft size={18} />
        Back to Portfolio
      </button>

      <div className="w-full max-w-md bg-gray-900/60 backdrop-blur-md border border-gray-800 rounded-2xl p-8 shadow-2xl animate-fade-in">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-gray-800 text-white mb-4 border border-gray-700 shadow-inner">
            <Lock size={26} />
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-white mb-2">
            Admin Panel
          </h2>
          <p className="text-sm text-gray-400">
            Enter the admin password to manage videos
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-3 bg-red-950/50 border border-red-800 text-red-300 p-4 rounded-lg text-sm mb-6">
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-1.5">
              Admin Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                <Lock size={18} />
              </span>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full bg-gray-950 border border-gray-800 rounded-xl py-3 pl-11 pr-10 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-700 focus:border-transparent transition-all duration-200"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-white transition-colors duration-150"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-white text-gray-950 font-bold py-3.5 rounded-xl hover:bg-gray-100 active:scale-[0.98] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-white flex justify-center items-center gap-2 shadow-lg shadow-white/5 disabled:opacity-50 disabled:pointer-events-none"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-gray-950 border-t-transparent rounded-full animate-spin"></div>
            ) : (
              'Sign In'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;

