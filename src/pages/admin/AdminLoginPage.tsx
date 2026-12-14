import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Lock, ShieldAlert } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { useAuth } from '@/contexts/AuthContext';
import { useStore } from '@/contexts/StoreContext';

export function AdminLoginPage() {
  const { isAdmin, loading, signInAsAdmin } = useAuth();
  const { settings } = useStore();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!loading && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await signInAsAdmin(email, password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid administrator credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-cream-50 via-lavender-50 to-blush-50 px-4">
      <Seo title="Admin Login" />
      <div className="w-full max-w-md editorial-card rounded-[2rem] p-8 space-y-6">
        <div className="text-center space-y-2">
          <img
            src={settings.logo_url || '/brand/crave-and-bake-logo.jpg'}
            alt={settings.store_name}
            className="mx-auto h-16 w-16 rounded-full object-cover border border-lavender-300"
          />
          <h1 className="font-display text-3xl font-semibold text-plum-900">
            Admin Portal
          </h1>
          <p className="text-xs text-plum-800/70">
            Authorized {settings.store_name} administrators only.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-plum-900 mb-1">Admin Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@craveandbake.com"
              className="w-full rounded-xl border border-lavender-200 bg-white px-3.5 py-2.5 text-sm focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-plum-900 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-lavender-200 bg-white px-3.5 py-2.5 text-sm focus:outline-none"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2.5 text-xs text-rose-800">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-plum-800 py-3 text-sm font-semibold text-cream-50 hover:bg-plum-900 disabled:opacity-50 transition"
          >
            <Lock className="h-4 w-4" />
            {submitting ? 'Signing in...' : 'Sign In to Dashboard'}
          </button>
        </form>
      </div>
    </div>
  );
}
