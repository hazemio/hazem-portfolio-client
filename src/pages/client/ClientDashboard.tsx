import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiFolder,
  FiPlus,
  FiArrowRight,
  FiCheckCircle,
  FiClock,
  FiCreditCard,
  FiAlertCircle,
  FiMessageSquare,
  FiRefreshCw,
} from 'react-icons/fi';
import { clientProjectsApi } from '../../api';
import { ClientProject } from '../../types';
import { useCustomerAuthStore } from '../../store';

const STATUS_CONFIG: Record<string, { label: string; bg: string; text: string; border: string }> = {
  NEW_REQUEST: { label: 'New Request', bg: 'bg-sky-500/10', text: 'text-sky-400', border: 'border-sky-500/30' },
  IN_PROGRESS: { label: 'In Progress', bg: 'bg-indigo-500/10', text: 'text-indigo-400', border: 'border-indigo-500/30' },
  REVIEW: { label: 'Under Review', bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/30' },
  AWAITING_PAYMENT: { label: 'Awaiting Payment', bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/30' },
  COMPLETED: { label: 'Completed', bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/30' },
  CANCELLED: { label: 'Cancelled', bg: 'bg-rose-500/10', text: 'text-rose-400', border: 'border-rose-500/30' },
};

export default function ClientDashboard() {
  const { customer } = useCustomerAuthStore();
  const [projects, setProjects] = useState<ClientProject[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const res = await clientProjectsApi.getMyProjects();
      setProjects(res.data || []);
    } catch (err) {
      console.error('Failed to load projects', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const totalAgreed = projects.reduce((acc, p) => acc + (p.agreedPrice || 0), 0);
  const totalPaid = projects.reduce((acc, p) => acc + (p.paidAmount || 0), 0);
  const totalBalance = Math.max(0, totalAgreed - totalPaid);
  const activeCount = projects.filter((p) => p.status !== 'COMPLETED' && p.status !== 'CANCELLED').length;
  const completedCount = projects.filter((p) => p.status === 'COMPLETED').length;

  return (
    <div className="container-custom pt-8 sm:pt-12">
      {/* Welcome Banner */}
      <div className="glass-light rounded-3xl p-6 sm:p-10 border border-[var(--border)] mb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-brand-400 bg-brand-500/10 px-3 py-1 rounded-full mb-3 inline-block">
              Client Portal Workspace
            </span>
            <h1 className="font-display font-bold text-2xl sm:text-4xl text-[var(--text-primary)]">
              Welcome, <span className="gradient-text">{customer?.name || 'Partner'}</span>
            </h1>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] mt-2 max-w-xl">
              Track project milestones, chat with Hazem Gamal in real-time, submit payments via Vodafone Cash or InstaPay, and review deliverables.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchProjects}
              className="btn-secondary py-2 px-3 text-xs flex items-center gap-1.5"
              title="Refresh projects"
            >
              <FiRefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              <span>Refresh</span>
            </button>
            <a
              href="/#services"
              className="btn-primary py-2.5 px-4 text-xs sm:text-sm flex items-center gap-2 shadow-brand shrink-0"
            >
              <FiPlus size={16} />
              <span>Request New Service</span>
            </a>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8 pt-8 border-t border-[var(--border)]">
          <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] mb-1">
              <FiFolder size={14} className="text-brand-400" />
              <span>Total Projects</span>
            </div>
            <div className="text-2xl font-display font-bold text-[var(--text-primary)]">
              {projects.length}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] mb-1">
              <FiClock size={14} className="text-indigo-400" />
              <span>Active Workspaces</span>
            </div>
            <div className="text-2xl font-display font-bold text-indigo-400">
              {activeCount}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] mb-1">
              <FiCheckCircle size={14} className="text-emerald-400" />
              <span>Completed</span>
            </div>
            <div className="text-2xl font-display font-bold text-emerald-400">
              {completedCount}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] mb-1">
              <FiCreditCard size={14} className="text-amber-400" />
              <span>Outstanding Balance</span>
            </div>
            <div className="text-2xl font-display font-bold text-amber-400">
              ${totalBalance.toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      {/* Projects List Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-display font-bold text-xl sm:text-2xl text-[var(--text-primary)]">
          Your Projects
        </h2>
        <span className="text-xs text-[var(--text-muted)] font-mono">
          {projects.length} {projects.length === 1 ? 'Project' : 'Projects'} Found
        </span>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="glass-light p-6 rounded-2xl border border-[var(--border)] h-48 animate-pulse" />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && projects.length === 0 && (
        <div className="glass-light p-12 rounded-3xl border border-[var(--border)] text-center max-w-lg mx-auto my-12">
          <FiFolder size={44} className="text-brand-500/40 mx-auto mb-4" />
          <h3 className="font-display font-bold text-xl text-[var(--text-primary)] mb-2">
            No Projects Yet
          </h3>
          <p className="text-sm text-[var(--text-secondary)] mb-6">
            You don't have any active projects yet. Browse available engineering services to request your first workspace!
          </p>
          <a href="/#services" className="btn-primary inline-flex items-center gap-2">
            <span>Explore Services</span>
            <FiArrowRight size={15} />
          </a>
        </div>
      )}

      {/* Projects Grid */}
      {!loading && projects.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {projects.map((project) => {
            const statusConfig = STATUS_CONFIG[project.status] || STATUS_CONFIG.NEW_REQUEST;
            const completedMilestones = project.milestones?.filter((m) => m.status === 'COMPLETED').length || 0;
            const totalMilestones = project.milestones?.length || 0;
            const progressPercent = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;

            return (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-light rounded-2xl p-6 border border-[var(--border)] hover:border-brand-500/40 transition-all duration-300 card-hover flex flex-col justify-between group"
              >
                <div>
                  {/* Top Header */}
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span
                      className={`inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-full border ${statusConfig.bg} ${statusConfig.text} ${statusConfig.border}`}
                    >
                      {statusConfig.label}
                    </span>
                    <span className="text-xs font-mono text-[var(--text-muted)]">
                      Ref #{project.id.slice(-6).toUpperCase()}
                    </span>
                  </div>

                  {/* Title & Service */}
                  <h3 className="font-display font-bold text-xl text-[var(--text-primary)] group-hover:text-brand-400 transition-colors mb-2">
                    {project.title}
                  </h3>
                  {project.description && (
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] line-clamp-2 mb-4">
                      {project.description}
                    </p>
                  )}

                  {/* Financial Bar */}
                  <div className="bg-white/5 rounded-xl p-3 border border-white/5 mb-4">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-[var(--text-muted)]">Financial Accounts</span>
                      <span className="font-mono font-semibold text-[var(--text-primary)]">
                        {project.currency} {project.paidAmount.toFixed(2)} / {project.currency} {project.agreedPrice.toFixed(2)}
                      </span>
                    </div>
                    {project.agreedPrice > 0 && (
                      <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-brand-500 to-accent-cyan h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${Math.min(100, Math.round((project.paidAmount / project.agreedPrice) * 100))}%`,
                          }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Milestones status */}
                  {totalMilestones > 0 && (
                    <div className="flex items-center justify-between text-xs text-[var(--text-muted)] mb-2">
                      <span>Milestones Completed</span>
                      <span className="font-medium text-[var(--text-primary)]">
                        {completedMilestones} of {totalMilestones} ({progressPercent}%)
                      </span>
                    </div>
                  )}
                </div>

                {/* Bottom CTA */}
                <div className="pt-4 border-t border-[var(--border)]/60 flex items-center justify-between">
                  <span className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
                    <FiMessageSquare size={13} className="text-brand-400" />
                    <span>Dedicated Chat Active</span>
                  </span>

                  <Link
                    to={`/client/projects/${project.id}`}
                    className="btn-primary py-2 px-4 text-xs flex items-center gap-1.5 group-hover:shadow-brand"
                  >
                    <span>Open Workspace</span>
                    <FiArrowRight size={14} />
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
