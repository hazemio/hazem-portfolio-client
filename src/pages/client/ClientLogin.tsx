import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiMail, FiLock, FiArrowRight, FiArrowLeft, FiShield } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { customerAuthApi } from '../../api';
import { useCustomerAuthStore } from '../../store';

export default function ClientLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginCustomer, isCustomerAuthenticated } = useCustomerAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // Redirect if already logged in
  React.useEffect(() => {
    if (isCustomerAuthenticated) {
      const from = (location.state as any)?.from?.pathname || '/client/dashboard';
      navigate(from, { replace: true });
    }
  }, [isCustomerAuthenticated, navigate, location]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error('Please enter your email and password');
      return;
    }

    setLoading(true);
    try {
      const res = await customerAuthApi.login({ email, password });
      const { token, customer } = res.data;

      loginCustomer(token, customer);
      toast.success(`Welcome back, ${customer.name}!`);

      const from = (location.state as any)?.from?.pathname || '/client/dashboard';
      navigate(from, { replace: true });
    } catch (err: any) {
      toast.error(
        err.response?.data?.message || 'Login failed. Please verify your credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center relative z-10 mb-8">
        <Link to="/" className="inline-block group mb-4">
          <span className="font-display font-black text-3xl gradient-text">HG.</span>
        </Link>
        <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--text-primary)]">
          Client Workspace Login
        </h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Sign in to track project milestones, chat with Hazem, and review deliverables
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4"
      >
        <div className="glass-light p-6 sm:p-8 rounded-2xl border border-[var(--border)] shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={17} />
                <input
                  type="email"
                  required
                  placeholder="your-email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field w-full pl-11 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                Password
              </label>
              <div className="relative">
                <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={17} />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field w-full pl-11 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3 shadow-brand text-sm"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Sign In to Workspace</span>
                  <FiArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-[var(--border)] text-center text-xs text-[var(--text-secondary)] space-y-3">
            <p>
              Don't have an account yet?{' '}
              <Link to="/client/register" className="text-brand-400 font-semibold hover:underline">
                Create Client Account
              </Link>
            </p>
            <p>
              Looking to request a new project?{' '}
              <a href="/#services" className="text-brand-400 font-semibold hover:underline">
                Browse Services & Submit Request
              </a>
            </p>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
          >
            <FiArrowLeft size={13} />
            <span>Back to Hazem Gamal Portfolio</span>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
