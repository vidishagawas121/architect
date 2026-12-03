import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Lock, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const AdminLoginPage: React.FC = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/admin');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#171717] text-[#F5F3EE] flex items-center justify-center px-6">
      <div className="w-full max-w-md bg-white text-[#202020] p-8 md:p-12 space-y-8 shadow-2xl">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#A66B50]">
            <Lock className="w-3.5 h-3.5" /> Protected Studio Access
          </div>
          <h1 className="font-display text-3xl font-medium">Northway Admin</h1>
          <p className="text-xs text-[#77736C]">
            Sign in with your assigned studio staff or administrator credentials.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-4 py-3">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] text-[#77736C] mb-2">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@northwayarchitects.com"
              className="w-full border border-[#202020]/20 px-4 py-3 text-sm bg-[#F5F3EE]/50 focus:outline-none focus:border-[#A66B50]"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] text-[#77736C] mb-2">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full border border-[#202020]/20 px-4 py-3 text-sm bg-[#F5F3EE]/50 focus:outline-none focus:border-[#A66B50]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#171717] text-white py-4 text-xs uppercase tracking-[0.2em] hover:bg-[#A66B50] transition-colors disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In'} <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-4 border-t border-[#202020]/10 text-center">
          <Link to="/" className="text-xs uppercase tracking-[0.18em] text-[#77736C] hover:text-[#202020]">
            ← Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
};
