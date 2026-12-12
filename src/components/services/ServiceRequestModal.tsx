import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  FiX,
  FiSend,
  FiCheckCircle,
  FiArrowRight,
  FiDollarSign,
  FiCalendar,
  FiUser,
  FiMail,
  FiPhone,
  FiBriefcase,
  FiFileText,
  FiLock,
  FiCopy,
  FiCheck,
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import { clientProjectsApi } from '../../api';
import { Service } from '../../types';
import { useCustomerAuthStore } from '../../store';
import { useNavigate } from 'react-router-dom';

interface ServiceRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  service?: Service | null;
  servicesList?: Service[];
}

export default function ServiceRequestModal({
  isOpen,
  onClose,
  service,
  servicesList = [],
}: ServiceRequestModalProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { customer, loginCustomer } = useCustomerAuthStore();

  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    service?.id || ''
  );
  const [formData, setFormData] = useState({
    name: customer?.name || '',
    email: customer?.email || '',
    phone: customer?.phone || '',
    company: customer?.company || '',
    description: '',
    budget: '',
    preferredDeadline: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [successResult, setSuccessResult] = useState<{
    projectId: string;
    requestId: string;
    accountCreated?: boolean;
    tempPassword?: string;
  } | null>(null);
  const [copiedPassword, setCopiedPassword] = useState(false);

  // Sync selected service if prop changes
  React.useEffect(() => {
    if (service?.id) {
      setSelectedServiceId(service.id);
    }
  }, [service]);

  if (!isOpen) return null;

  const currentService =
    servicesList.find((s) => s.id === selectedServiceId) || service;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.email.trim() || !formData.description.trim()) {
      toast.error(t('services.fillRequired', 'Please fill in all required fields'));
      return;
    }

    setSubmitting(true);
    try {
      const res = await clientProjectsApi.submitRequest({
        serviceId: selectedServiceId || undefined,
        serviceTitle: currentService?.title || undefined,
        customerName: formData.name,
        customerEmail: formData.email,
        customerPhone: formData.phone || undefined,
        customerCompany: formData.company || undefined,
        description: formData.description,
        budget: formData.budget || undefined,
        preferredDeadline: formData.preferredDeadline || undefined,
      });

      const data = res.data;
      setSuccessResult({
        projectId: data.projectId,
        requestId: data.requestId,
        accountCreated: data.accountCreated,
        tempPassword: data.tempPassword,
      });

      // If user was newly created, auto log them in
      if (data.token && data.customerId) {
        loginCustomer(data.token, {
          id: data.customerId,
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          company: formData.company,
          createdAt: new Date().toISOString(),
        });
      }

      toast.success(t('services.requestSuccess', 'Service request submitted successfully!'));
    } catch (err: any) {
      toast.error(
        err.response?.data?.message ||
          t('services.requestFailed', 'Failed to submit request. Please try again.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const copyPassword = () => {
    if (successResult?.tempPassword) {
      navigator.clipboard.writeText(successResult.tempPassword);
      setCopiedPassword(true);
      toast.success('Password copied to clipboard!');
      setTimeout(() => setCopiedPassword(false), 2500);
    }
  };

  const handleGoToWorkspace = () => {
    onClose();
    if (successResult?.projectId) {
      navigate(`/client/projects/${successResult.projectId}`);
    } else {
      navigate('/client/dashboard');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/80 backdrop-blur-md"
      />

      {/* Modal Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-2xl bg-[var(--bg-secondary)] border border-[var(--border)] rounded-2xl shadow-2xl overflow-hidden z-10 my-8"
      >
        {/* Top Header Glow */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-500 via-accent-cyan to-brand-500" />

        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-[var(--border)]">
          <div>
            <h3 className="font-display font-bold text-xl sm:text-2xl text-[var(--text-primary)]">
              {successResult
                ? t('services.requestConfirmed', 'Request Confirmed!')
                : t('services.requestTitle', 'Request Engineering Service')}
            </h3>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
              {successResult
                ? t('services.confirmedSub', 'Your dedicated client workspace is ready')
                : t('services.requestSubtitle', 'Submit your project details to receive a tailored proposal')}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/5 rounded-lg transition-colors"
          >
            <FiX size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 max-h-[75vh] overflow-y-auto">
          {successResult ? (
            /* Success State */
            <div className="py-4 text-center space-y-6">
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400">
                <FiCheckCircle size={36} />
              </div>

              <div>
                <h4 className="font-display font-bold text-xl text-[var(--text-primary)]">
                  Project Workspace Created!
                </h4>
                <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto mt-2">
                  Thank you, <strong>{formData.name}</strong>. Reference{' '}
                  <code className="text-brand-400 font-mono font-bold">
                    #{successResult.requestId.slice(-6).toUpperCase()}
                  </code>{' '}
                  has been initiated.
                </p>
              </div>

              {/* Temporary Password Box */}
              {successResult.tempPassword && (
                <div className="glass-light p-4 rounded-xl border border-brand-500/30 max-w-md mx-auto text-left">
                  <div className="flex items-center gap-2 text-xs font-semibold text-brand-400 mb-2">
                    <FiLock size={14} />
                    <span>Your Client Workspace Access Credentials</span>
                  </div>
                  <div className="space-y-1.5 text-xs text-[var(--text-secondary)]">
                    <div>
                      <span className="text-[var(--text-muted)]">Login Email: </span>
                      <strong className="text-[var(--text-primary)]">{formData.email}</strong>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <div>
                        <span className="text-[var(--text-muted)]">Password: </span>
                        <code className="bg-black/30 text-emerald-400 px-2 py-0.5 rounded font-mono font-bold">
                          {successResult.tempPassword}
                        </code>
                      </div>
                      <button
                        type="button"
                        onClick={copyPassword}
                        className="btn-secondary py-1 px-2.5 text-xs flex items-center gap-1.5"
                      >
                        {copiedPassword ? <FiCheck size={12} /> : <FiCopy size={12} />}
                        <span>{copiedPassword ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] mt-2">
                    We also sent these credentials to your inbox for safe keeping.
                  </p>
                </div>
              )}

              <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={handleGoToWorkspace}
                  className="btn-primary w-full sm:w-auto flex items-center justify-center gap-2"
                >
                  <span>Open Project Workspace & Chat</span>
                  <FiArrowRight size={16} />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-secondary w-full sm:w-auto"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            /* Service Request Form */
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Service Selection */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                  Select Service
                </label>
                <select
                  value={selectedServiceId}
                  onChange={(e) => setSelectedServiceId(e.target.value)}
                  className="input-field w-full text-sm"
                >
                  <option value="">Custom Engineering Project</option>
                  {servicesList.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title} {s.price ? `(From $${s.price})` : ''}
                    </option>
                  ))}
                </select>
                {currentService && (
                  <p className="text-xs text-brand-400 mt-1">
                    {currentService.duration ? `⏱ Estimated Duration: ${currentService.duration}` : ''}
                  </p>
                )}
              </div>

              {/* Name & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                    Your Name *
                  </label>
                  <div className="relative">
                    <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={16} />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Sarah Jenkins"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="input-field w-full pl-10 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                    Email Address *
                  </label>
                  <div className="relative">
                    <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={16} />
                    <input
                      type="email"
                      required
                      placeholder="sarah@company.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="input-field w-full pl-10 text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Phone & Company */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                    Phone / WhatsApp (Optional)
                  </label>
                  <div className="relative">
                    <FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={16} />
                    <input
                      type="tel"
                      placeholder="+20 100 000 0000"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="input-field w-full pl-10 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                    Company / Organization (Optional)
                  </label>
                  <div className="relative">
                    <FiBriefcase className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={16} />
                    <input
                      type="text"
                      placeholder="Acme Corp"
                      value={formData.company}
                      onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                      className="input-field w-full pl-10 text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Budget & Timeline */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                    Approximate Budget
                  </label>
                  <div className="relative">
                    <FiDollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={16} />
                    <input
                      type="text"
                      placeholder="e.g. $500 - $1,500 or EGP"
                      value={formData.budget}
                      onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                      className="input-field w-full pl-10 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                    Target Completion Date
                  </label>
                  <div className="relative">
                    <FiCalendar className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={16} />
                    <input
                      type="text"
                      placeholder="e.g. In 2 weeks or ASAP"
                      value={formData.preferredDeadline}
                      onChange={(e) => setFormData({ ...formData, preferredDeadline: e.target.value })}
                      className="input-field w-full pl-10 text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                  Project Description & Requirements *
                </label>
                <div className="relative">
                  <textarea
                    rows={4}
                    required
                    placeholder="Briefly describe what you'd like to build, any design references, specific features, or goals..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="input-field w-full text-sm resize-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-[var(--border)]">
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-secondary"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary flex items-center gap-2"
                >
                  {submitting ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <FiSend size={15} />
                  )}
                  <span>{submitting ? 'Submitting...' : 'Submit Request & Open Workspace'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
}
