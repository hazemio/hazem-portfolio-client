import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { FiFolder, FiPlusCircle, FiLogOut, FiMoon, FiSun, FiUser, FiArrowLeft } from 'react-icons/fi';
import { useCustomerAuthStore, useThemeStore } from '../../store';
import { customerAuthApi } from '../../api';
import toast from 'react-hot-toast';
import { useEffect } from 'react';

export default function ClientLayout() {
  const { customer, logoutCustomer, setCustomer } = useCustomerAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Refresh client profile
    customerAuthApi.me()
      .then((res) => {
        if (res.data) setCustomer(res.data);
      })
      .catch(() => {});
  }, [setCustomer]);

  const handleLogout = async () => {
    try {
      await customerAuthApi.logout();
    } catch {}
    logoutCustomer();
    toast.success('Signed out of client workspace');
    navigate('/client/login');
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] flex flex-col">
      {/* Top Client Navbar */}
      <header className="sticky top-0 z-40 bg-[var(--bg-secondary)]/90 backdrop-blur-md border-b border-[var(--border)]">
        <div className="container-custom flex items-center justify-between h-16">
          {/* Left Brand & Back */}
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2 group">
              <span className="font-display font-black text-xl gradient-text">HG.</span>
              <span className="hidden sm:inline-block text-xs font-mono font-semibold uppercase tracking-wider text-[var(--text-muted)] bg-white/5 px-2 py-0.5 rounded">
                Client Workspace
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
              <Link
                to="/client/dashboard"
                className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
                  location.pathname === '/client/dashboard'
                    ? 'text-brand-400 bg-brand-500/10 font-semibold'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/5'
                }`}
              >
                <FiFolder size={15} />
                <span>My Projects</span>
              </Link>
              <a
                href="/#services"
                className="px-3 py-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/5 transition-colors flex items-center gap-1.5"
              >
                <FiPlusCircle size={15} />
                <span>Request Another Service</span>
              </a>
            </nav>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-3">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/5 rounded-lg transition-colors"
              title="Toggle theme"
            >
              {theme === 'dark' ? <FiSun size={17} /> : <FiMoon size={17} />}
            </button>

            {/* User Profile Info */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-white/5 border border-[var(--border)] rounded-full text-xs">
              <div className="w-5 h-5 rounded-full bg-brand-500/20 text-brand-400 flex items-center justify-center font-bold">
                {customer?.name?.charAt(0).toUpperCase() || 'C'}
              </div>
              <span className="font-medium text-[var(--text-primary)] truncate max-w-[130px]">
                {customer?.name || 'Client'}
              </span>
            </div>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="btn-secondary py-1.5 px-3 text-xs flex items-center gap-1.5 text-accent-rose hover:text-accent-rose"
              title="Sign Out"
            >
              <FiLogOut size={14} />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 pb-16">
        <Outlet />
      </main>

      {/* Subtle Footer */}
      <footer className="border-t border-[var(--border)] py-6 text-center text-xs text-[var(--text-muted)]">
        <div className="container-custom flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>Hazem Gamal Client Services &bull; Secure Project Portal</p>
          <Link to="/" className="hover:text-brand-400 transition-colors flex items-center gap-1">
            <FiArrowLeft size={12} />
            <span>Return to Portfolio</span>
          </Link>
        </div>
      </footer>
    </div>
  );
}
