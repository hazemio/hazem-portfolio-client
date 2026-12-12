import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiArrowLeft,
  FiFolder,
  FiMessageSquare,
  FiCreditCard,
  FiPackage,
  FiCheckCircle,
  FiClock,
  FiAlertCircle,
  FiSend,
  FiPaperclip,
  FiExternalLink,
  FiDownload,
  FiRefreshCw,
  FiUpload,
  FiCheck,
  FiX,
  FiDollarSign,
  FiSmartphone,
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import { clientProjectsApi, chatApi, paymentsApi, deliveriesApi } from '../../api';
import { ClientProject, ChatMessage, PaymentMethod, Payment, ProjectDelivery } from '../../types';
import { useCustomerAuthStore } from '../../store';

const STATUS_CONFIG: Record<string, { label: string; bg: string; text: string; border: string }> = {
  NEW_REQUEST: { label: 'New Request', bg: 'bg-sky-500/10', text: 'text-sky-400', border: 'border-sky-500/30' },
  IN_PROGRESS: { label: 'In Progress', bg: 'bg-indigo-500/10', text: 'text-indigo-400', border: 'border-indigo-500/30' },
  REVIEW: { label: 'Under Review', bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/30' },
  AWAITING_PAYMENT: { label: 'Awaiting Payment', bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/30' },
  COMPLETED: { label: 'Completed', bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/30' },
  CANCELLED: { label: 'Cancelled', bg: 'bg-rose-500/10', text: 'text-rose-400', border: 'border-rose-500/30' },
};

export default function ClientProjectWorkspace() {
  const { projectId } = useParams<{ projectId: string }>();
  const { customer } = useCustomerAuthStore();

  const [project, setProject] = useState<ClientProject | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'chat' | 'payments' | 'deliveries'>('overview');
  const [loading, setLoading] = useState(true);

  // Chat State
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);
  const [uploadingAttachment, setUploadingAttachment] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Payments State
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [selectedMethodId, setSelectedMethodId] = useState('');
  const [senderAccount, setSenderAccount] = useState('');
  const [txnRef, setTxnRef] = useState('');
  const [paymentNotes, setPaymentNotes] = useState('');
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [submittingPayment, setSubmittingPayment] = useState(false);

  // Deliveries / Revision State
  const [revisionModalOpen, setRevisionModalOpen] = useState(false);
  const [selectedDeliveryId, setSelectedDeliveryId] = useState('');
  const [revisionNotes, setRevisionNotes] = useState('');
  const [submittingRevision, setSubmittingRevision] = useState(false);
  const [acceptingDelivery, setAcceptingDelivery] = useState(false);

  // 1. Fetch Project Details
  const fetchProjectData = async () => {
    if (!projectId) return;
    try {
      const res = await clientProjectsApi.getMyProject(projectId);
      setProject(res.data);
      if (res.data.conversation?.messages) {
        setMessages(res.data.conversation.messages);
      }
    } catch (err: any) {
      toast.error('Failed to load project details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectData();
    // Load payment methods
    paymentsApi.getActiveMethods()
      .then((res) => {
        setPaymentMethods(res.data || []);
        if (res.data?.length > 0) setSelectedMethodId(res.data[0].id);
      })
      .catch(() => {});
  }, [projectId]);

  // 2. Chat Polling
  useEffect(() => {
    if (!projectId || activeTab !== 'chat') return;

    const interval = setInterval(async () => {
      try {
        const lastMsg = messages[messages.length - 1];
        const since = lastMsg?.createdAt;
        const res = await chatApi.getMessages(projectId, since);
        if (res.data && res.data.length > 0) {
          setMessages((prev) => {
            const existingIds = new Set(prev.map((m) => m.id));
            const newOnes = res.data.filter((m: ChatMessage) => !existingIds.has(m.id));
            return newOnes.length > 0 ? [...prev, ...newOnes] : prev;
          });
        }
      } catch {}
    }, 4000);

    return () => clearInterval(interval);
  }, [projectId, activeTab, messages]);

  // Auto-scroll chat to bottom
  useEffect(() => {
    if (activeTab === 'chat') {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, activeTab]);

  // 3. Send Chat Message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectId || !chatInput.trim() || sendingMsg) return;

    setSendingMsg(true);
    const content = chatInput.trim();
    setChatInput('');

    try {
      const res = await chatApi.sendMessage(projectId, {
        message: content,
        messageType: 'TEXT',
      });
      setMessages((prev) => [...prev, res.data]);
    } catch (err) {
      toast.error('Failed to send message');
      setChatInput(content);
    } finally {
      setSendingMsg(false);
    }
  };

  // Upload Chat Attachment
  const handleChatFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !projectId) return;

    setUploadingAttachment(true);
    try {
      const uploadRes = await chatApi.uploadAttachment(projectId, file);
      const res = await chatApi.sendMessage(projectId, {
        message: `Attached file: ${uploadRes.data.fileName}`,
        messageType: 'IMAGE',
        fileUrl: uploadRes.data.url,
        fileName: uploadRes.data.fileName,
        fileSize: uploadRes.data.fileSize,
      });
      setMessages((prev) => [...prev, res.data]);
      toast.success('File uploaded');
    } catch (err) {
      toast.error('Failed to upload file');
    } finally {
      setUploadingAttachment(false);
      e.target.value = '';
    }
  };

  // 4. Submit Payment
  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectId || !paymentAmount || isNaN(Number(paymentAmount))) {
      toast.error('Please enter a valid payment amount');
      return;
    }

    setSubmittingPayment(true);
    try {
      let receiptUrl: string | undefined;

      if (receiptFile) {
        const uploadRes = await paymentsApi.uploadReceipt(receiptFile);
        receiptUrl = uploadRes.data.url;
      }

      await paymentsApi.submitPayment({
        projectId,
        paymentMethodId: selectedMethodId || undefined,
        amount: parseFloat(paymentAmount),
        transactionReference: txnRef || undefined,
        senderAccount: senderAccount || undefined,
        receiptUrl,
        notes: paymentNotes || undefined,
      });

      toast.success('Payment receipt submitted! Hazem will verify shortly.');
      setPaymentModalOpen(false);
      setPaymentAmount('');
      setTxnRef('');
      setSenderAccount('');
      setPaymentNotes('');
      setReceiptFile(null);
      await fetchProjectData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Payment submission failed');
    } finally {
      setSubmittingPayment(false);
    }
  };

  // 5. Accept Delivery
  const handleAcceptDelivery = async (deliveryId: string) => {
    setAcceptingDelivery(true);
    try {
      await deliveriesApi.acceptDelivery(deliveryId);
      toast.success('Project delivery accepted! Thank you.');
      await fetchProjectData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to accept delivery');
    } finally {
      setAcceptingDelivery(false);
    }
  };

  // 6. Request Revision
  const handleRequestRevision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDeliveryId || !revisionNotes.trim()) {
      toast.error('Please specify revision requests or feedback');
      return;
    }

    setSubmittingRevision(true);
    try {
      await deliveriesApi.requestRevision(selectedDeliveryId, revisionNotes.trim());
      toast.success('Revision request submitted to Hazem');
      setRevisionModalOpen(false);
      setRevisionNotes('');
      await fetchProjectData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to submit revision');
    } finally {
      setSubmittingRevision(false);
    }
  };

  if (loading) {
    return (
      <div className="container-custom pt-16 flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs text-[var(--text-muted)] font-mono">Loading Workspace...</span>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="container-custom pt-16 text-center">
        <FiAlertCircle size={44} className="text-accent-rose mx-auto mb-3" />
        <h2 className="text-xl font-bold">Project Not Found</h2>
        <Link to="/client/dashboard" className="btn-primary mt-4 inline-flex items-center gap-2">
          <FiArrowLeft size={16} />
          <span>Back to Projects</span>
        </Link>
      </div>
    );
  }

  const statusConfig = STATUS_CONFIG[project.status] || STATUS_CONFIG.NEW_REQUEST;
  const remainingBalance = Math.max(0, project.agreedPrice - project.paidAmount);

  return (
    <div className="container-custom pt-6 sm:pt-10">
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between mb-4">
        <Link
          to="/client/dashboard"
          className="inline-flex items-center gap-2 text-xs text-[var(--text-muted)] hover:text-brand-400 transition-colors"
        >
          <FiArrowLeft size={14} />
          <span>Back to Projects</span>
        </Link>
        <button
          onClick={fetchProjectData}
          className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] flex items-center gap-1.5"
        >
          <FiRefreshCw size={12} />
          <span>Sync</span>
        </button>
      </div>

      {/* Project Header Banner */}
      <div className="glass-light rounded-3xl p-6 sm:p-8 border border-[var(--border)] mb-8 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2 flex-wrap">
              <span
                className={`text-xs font-semibold px-3 py-1 rounded-full border ${statusConfig.bg} ${statusConfig.text} ${statusConfig.border}`}
              >
                {statusConfig.label}
              </span>
              <span className="text-xs font-mono text-[var(--text-muted)]">
                Ref #{project.id.slice(-6).toUpperCase()}
              </span>
              {project.service?.badge && (
                <span className="text-xs font-mono font-semibold uppercase text-brand-400 bg-brand-500/10 px-2.5 py-0.5 rounded">
                  {project.service.badge}
                </span>
              )}
            </div>

            <h1 className="font-display font-bold text-2xl sm:text-3xl text-[var(--text-primary)]">
              {project.title}
            </h1>
            {project.description && (
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-2 max-w-2xl">
                {project.description}
              </p>
            )}
          </div>

          {/* Quick Financial Snapshot */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-right min-w-[170px]">
              <span className="text-xs text-[var(--text-muted)] block mb-0.5">Remaining Balance</span>
              <span className={`text-xl font-display font-bold ${remainingBalance > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                {project.currency} {remainingBalance.toFixed(2)}
              </span>
              <span className="text-[11px] text-[var(--text-muted)] block mt-0.5">
                Paid: {project.currency} {project.paidAmount.toFixed(2)} of {project.agreedPrice.toFixed(2)}
              </span>
            </div>

            {remainingBalance > 0 && (
              <button
                onClick={() => setPaymentModalOpen(true)}
                className="btn-primary py-3 px-4 text-xs font-bold flex items-center gap-2 shadow-brand"
              >
                <FiCreditCard size={16} />
                <span>Pay via Vodafone/InstaPay</span>
              </button>
            )}
          </div>
        </div>

        {/* Workspace Navigation Tabs */}
        <div className="flex items-center gap-2 mt-8 pt-6 border-t border-[var(--border)] overflow-x-auto pb-1">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'overview'
                ? 'bg-brand-500 text-white shadow-brand'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/5'
            }`}
          >
            <FiFolder size={16} />
            <span>Overview & Milestones</span>
          </button>

          <button
            onClick={() => setActiveTab('chat')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'chat'
                ? 'bg-brand-500 text-white shadow-brand'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/5'
            }`}
          >
            <FiMessageSquare size={16} />
            <span>Private Chat with Hazem</span>
            {messages.length > 0 && (
              <span className="bg-white/20 text-white text-[10px] px-1.5 py-0.5 rounded-full font-mono">
                {messages.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('payments')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'payments'
                ? 'bg-brand-500 text-white shadow-brand'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/5'
            }`}
          >
            <FiCreditCard size={16} />
            <span>Payments & Methods</span>
            {project.payments && project.payments.length > 0 && (
              <span className="bg-white/20 text-white text-[10px] px-1.5 py-0.5 rounded-full font-mono">
                {project.payments.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('deliveries')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'deliveries'
                ? 'bg-brand-500 text-white shadow-brand'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/5'
            }`}
          >
            <FiPackage size={16} />
            <span>Deliveries & Acceptance</span>
            {project.deliveries && project.deliveries.length > 0 && (
              <span className="bg-white/20 text-white text-[10px] px-1.5 py-0.5 rounded-full font-mono">
                {project.deliveries.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* TAB CONTENT */}

      {/* 1. OVERVIEW & MILESTONES */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Milestones Roadmap */}
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-light rounded-3xl p-6 sm:p-8 border border-[var(--border)]">
              <h3 className="font-display font-bold text-lg text-[var(--text-primary)] mb-6 flex items-center gap-2">
                <FiClock className="text-brand-400" />
                <span>Project Milestone Roadmap</span>
              </h3>

              {(!project.milestones || project.milestones.length === 0) ? (
                <div className="p-8 text-center text-xs text-[var(--text-muted)] border border-dashed border-[var(--border)] rounded-2xl">
                  Milestones are currently being defined by Hazem Gamal based on your requirements.
                </div>
              ) : (
                <div className="space-y-4">
                  {project.milestones.map((milestone, i) => {
                    const isDone = milestone.status === 'COMPLETED';
                    const isInProgress = milestone.status === 'IN_PROGRESS';

                    return (
                      <div
                        key={milestone.id}
                        className={`p-4 rounded-2xl border transition-all ${
                          isDone
                            ? 'bg-emerald-500/5 border-emerald-500/30'
                            : isInProgress
                            ? 'bg-indigo-500/5 border-indigo-500/30'
                            : 'bg-white/5 border-[var(--border)]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                                isDone
                                  ? 'bg-emerald-500 text-white'
                                  : isInProgress
                                  ? 'bg-indigo-500 text-white animate-pulse'
                                  : 'bg-white/10 text-[var(--text-muted)]'
                              }`}
                            >
                              {isDone ? <FiCheck size={14} /> : i + 1}
                            </div>
                            <div>
                              <h4 className="font-semibold text-sm text-[var(--text-primary)]">
                                {milestone.title}
                              </h4>
                              {milestone.description && (
                                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                                  {milestone.description}
                                </p>
                              )}
                            </div>
                          </div>

                          <span
                            className={`text-[10px] font-mono font-semibold uppercase px-2 py-0.5 rounded ${
                              isDone
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : isInProgress
                                ? 'bg-indigo-500/20 text-indigo-400'
                                : 'bg-white/10 text-[var(--text-muted)]'
                            }`}
                          >
                            {milestone.status.replace('_', ' ')}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Project Details Brief */}
            <div className="glass-light rounded-3xl p-6 sm:p-8 border border-[var(--border)]">
              <h3 className="font-display font-bold text-lg text-[var(--text-primary)] mb-4">
                Service Brief & Requirements
              </h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap">
                {project.serviceRequest?.description || project.description || 'No additional details provided.'}
              </p>
            </div>
          </div>

          {/* Right Column: Project Details & Activity Log */}
          <div className="space-y-6">
            {/* Meta card */}
            <div className="glass-light rounded-3xl p-6 border border-[var(--border)]">
              <h4 className="font-display font-bold text-sm uppercase tracking-wider text-[var(--text-muted)] mb-4">
                Workspace Summary
              </h4>
              <div className="space-y-3 text-xs">
                <div className="flex justify-between py-1.5 border-b border-[var(--border)]">
                  <span className="text-[var(--text-muted)]">Client Contact:</span>
                  <span className="font-semibold">{project.customer?.name}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-[var(--border)]">
                  <span className="text-[var(--text-muted)]">Client Email:</span>
                  <span className="font-semibold">{project.customer?.email}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-[var(--border)]">
                  <span className="text-[var(--text-muted)]">Payment Status:</span>
                  <span className="font-semibold text-brand-400">
                    {project.paymentStatus.replace('_', ' ')}
                  </span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-[var(--text-muted)]">Created Date:</span>
                  <span>{new Date(project.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            {/* Activity Stream */}
            <div className="glass-light rounded-3xl p-6 border border-[var(--border)]">
              <h4 className="font-display font-bold text-sm uppercase tracking-wider text-[var(--text-muted)] mb-4">
                Recent Workspace Activity
              </h4>
              <div className="space-y-3">
                {project.activities && project.activities.length > 0 ? (
                  project.activities.slice(0, 8).map((act) => (
                    <div key={act.id} className="text-xs pb-3 border-b border-[var(--border)]/60 last:border-0 last:pb-0">
                      <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] mb-1">
                        <span className="font-semibold text-brand-400">{act.actorName}</span>
                        <span>{new Date(act.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <p className="text-[var(--text-secondary)]">{act.details || act.action.replace('_', ' ')}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-[var(--text-muted)]">No activity logged yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. PRIVATE CHAT */}
      {activeTab === 'chat' && (
        <div className="glass-light rounded-3xl border border-[var(--border)] overflow-hidden flex flex-col h-[650px]">
          {/* Chat Top Banner */}
          <div className="p-4 px-6 border-b border-[var(--border)] bg-white/5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-brand-500/20 text-brand-400 border border-brand-500/30 flex items-center justify-center font-bold">
                HG
              </div>
              <div>
                <h4 className="font-bold text-sm text-[var(--text-primary)]">Hazem Gamal</h4>
                <p className="text-xs text-emerald-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                  <span>Direct Project Support Active</span>
                </p>
              </div>
            </div>
            <span className="text-xs text-[var(--text-muted)] hidden sm:inline">
              Ref: {project.title}
            </span>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 p-6 overflow-y-auto space-y-4">
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center text-xs text-[var(--text-muted)]">
                <FiMessageSquare size={36} className="text-brand-500/30 mb-2" />
                <p>Welcome to your private project chat.</p>
                <p>Feel free to leave notes, feedback, questions, or share attachments here.</p>
              </div>
            )}

            {messages.map((msg) => {
              const isMe = msg.senderType === 'CUSTOMER';
              const isSystem = msg.senderType === 'SYSTEM';

              if (isSystem) {
                return (
                  <div key={msg.id} className="text-center my-3">
                    <span className="inline-block text-[11px] text-[var(--text-muted)] bg-white/5 px-3 py-1 rounded-full border border-white/5 font-mono">
                      {msg.message}
                    </span>
                  </div>
                );
              }

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                >
                  <span className="text-[10px] text-[var(--text-muted)] mb-1 px-1">
                    {msg.senderName} &bull; {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <div
                    className={`max-w-md sm:max-w-lg p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                      isMe
                        ? 'bg-brand-500 text-white rounded-br-none shadow-brand'
                        : 'bg-white/10 text-[var(--text-primary)] rounded-bl-none border border-white/10'
                    }`}
                  >
                    {msg.fileUrl && (
                      <div className="mb-2">
                        {msg.fileUrl.match(/\.(jpeg|jpg|png|gif|webp)$/i) ? (
                          <a href={msg.fileUrl} target="_blank" rel="noopener noreferrer">
                            <img
                              src={msg.fileUrl}
                              alt={msg.fileName || 'Attachment'}
                              className="rounded-lg max-h-56 object-cover hover:opacity-90 transition-opacity"
                            />
                          </a>
                        ) : (
                          <a
                            href={msg.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 p-2 bg-black/20 rounded-lg hover:underline"
                          >
                            <FiDownload size={14} />
                            <span className="truncate">{msg.fileName || 'Download attachment'}</span>
                          </a>
                        )}
                      </div>
                    )}
                    <p className="whitespace-pre-wrap">{msg.message}</p>
                  </div>
                </div>
              );
            })}
            <div ref={chatBottomRef} />
          </div>

          {/* Chat Input Bar */}
          <form onSubmit={handleSendMessage} className="p-4 border-t border-[var(--border)] bg-white/5 flex items-center gap-3">
            <label className="p-2.5 rounded-xl text-[var(--text-muted)] hover:text-brand-400 hover:bg-white/10 cursor-pointer transition-colors">
              <FiPaperclip size={18} />
              <input
                type="file"
                className="hidden"
                onChange={handleChatFileUpload}
                disabled={uploadingAttachment}
              />
            </label>

            <input
              type="text"
              placeholder={uploadingAttachment ? 'Uploading attachment...' : 'Type a message to Hazem...'}
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              disabled={uploadingAttachment}
              className="input-field flex-1 text-sm py-2.5"
            />

            <button
              type="submit"
              disabled={sendingMsg || !chatInput.trim()}
              className="btn-primary py-2.5 px-4 flex items-center gap-1.5 shrink-0"
            >
              <FiSend size={15} />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      )}

      {/* 3. PAYMENTS & METHODS */}
      {activeTab === 'payments' && (
        <div className="space-y-8">
          {/* Configured Payment Methods (Vodafone Cash & InstaPay) */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-lg text-[var(--text-primary)]">
                Accepted Payment Methods
              </h3>
              <button
                onClick={() => setPaymentModalOpen(true)}
                className="btn-primary py-2 px-3 text-xs flex items-center gap-1.5"
              >
                <FiCreditCard size={14} />
                <span>Submit Payment Receipt</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {paymentMethods.map((method) => (
                <div
                  key={method.id}
                  className="glass-light p-6 rounded-2xl border border-[var(--border)] hover:border-brand-500/40 transition-all"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-bold text-base text-[var(--text-primary)] flex items-center gap-2">
                      <FiSmartphone className="text-brand-400" />
                      <span>{method.displayName}</span>
                    </span>
                    <span className="text-[10px] font-mono uppercase bg-brand-500/10 text-brand-400 px-2 py-0.5 rounded font-bold">
                      {method.type}
                    </span>
                  </div>

                  <div className="bg-black/20 p-3 rounded-xl border border-white/5 mb-3">
                    <span className="text-[11px] text-[var(--text-muted)] block">Transfer Account / Wallet:</span>
                    <code className="text-base font-mono font-bold text-emerald-400 select-all block mt-0.5">
                      {method.accountIdentifier}
                    </code>
                    {method.accountName && (
                      <span className="text-xs text-[var(--text-secondary)] block mt-1">
                        Holder: <strong>{method.accountName}</strong>
                      </span>
                    )}
                  </div>

                  {method.instructions && (
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {method.instructions}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Payment Receipts History */}
          <div>
            <h3 className="font-display font-bold text-lg text-[var(--text-primary)] mb-4">
              Payment Transactions & Receipt History
            </h3>

            {(!project.payments || project.payments.length === 0) ? (
              <div className="glass-light p-8 rounded-2xl border border-[var(--border)] text-center text-xs text-[var(--text-muted)]">
                No payments submitted yet. Use the "Submit Payment Receipt" button above after transferring via Vodafone Cash or InstaPay.
              </div>
            ) : (
              <div className="glass-light rounded-2xl border border-[var(--border)] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-white/5 border-b border-[var(--border)] text-[var(--text-muted)] uppercase tracking-wider text-[10px]">
                      <tr>
                        <th className="p-4">Date</th>
                        <th className="p-4">Method</th>
                        <th className="p-4">Amount</th>
                        <th className="p-4">Reference</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Receipt</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]/60 text-[var(--text-secondary)]">
                      {project.payments.map((p) => {
                        const isVerified = p.status === 'VERIFIED';
                        const isPending = p.status === 'PENDING_VERIFICATION';
                        const isRejected = p.status === 'REJECTED';

                        return (
                          <tr key={p.id} className="hover:bg-white/5 transition-colors">
                            <td className="p-4 font-mono text-[11px]">
                              {new Date(p.createdAt).toLocaleDateString()}
                            </td>
                            <td className="p-4 font-semibold text-[var(--text-primary)]">
                              {p.paymentMethod?.displayName || 'Direct Transfer'}
                            </td>
                            <td className="p-4 font-bold font-mono text-emerald-400">
                              {p.currency} {p.amount.toFixed(2)}
                            </td>
                            <td className="p-4 font-mono text-[11px]">
                              {p.transactionReference || p.senderAccount || 'N/A'}
                            </td>
                            <td className="p-4">
                              <span
                                className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                  isVerified
                                    ? 'bg-emerald-500/20 text-emerald-400'
                                    : isPending
                                    ? 'bg-amber-500/20 text-amber-400 animate-pulse'
                                    : 'bg-rose-500/20 text-rose-400'
                                }`}
                              >
                                {p.status.replace('_', ' ')}
                              </span>
                              {isRejected && p.rejectionReason && (
                                <span className="block text-[10px] text-rose-400 mt-1">
                                  {p.rejectionReason}
                                </span>
                              )}
                            </td>
                            <td className="p-4">
                              {p.receiptUrl ? (
                                <a
                                  href={p.receiptUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-brand-400 hover:underline flex items-center gap-1 font-semibold"
                                >
                                  <span>View Receipt</span>
                                  <FiExternalLink size={12} />
                                </a>
                              ) : (
                                <span className="text-[var(--text-muted)]">No file</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. DELIVERIES & ACCEPTANCE */}
      {activeTab === 'deliveries' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-lg text-[var(--text-primary)]">
              Official Project Deliverables & Release
            </h3>
          </div>

          {(!project.deliveries || project.deliveries.length === 0) ? (
            <div className="glass-light p-12 rounded-3xl border border-[var(--border)] text-center max-w-md mx-auto my-8">
              <FiPackage size={40} className="text-brand-500/30 mx-auto mb-3" />
              <h4 className="font-display font-bold text-lg text-[var(--text-primary)] mb-1">
                Development in Progress
              </h4>
              <p className="text-xs text-[var(--text-secondary)]">
                Once milestones are finished, Hazem Gamal will issue an official delivery here containing production links, code repositories, and asset files.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {project.deliveries.map((delivery) => {
                const isAccepted = delivery.status === 'ACCEPTED';
                const isRevision = delivery.status === 'REVISION_REQUESTED';

                return (
                  <div
                    key={delivery.id}
                    className="glass-light rounded-3xl p-6 sm:p-8 border border-[var(--border)] shadow-xl relative overflow-hidden"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                      <div>
                        <span
                          className={`text-xs font-bold px-3 py-1 rounded-full border mb-2 inline-block ${
                            isAccepted
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                              : isRevision
                              ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                              : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30'
                          }`}
                        >
                          {delivery.status.replace('_', ' ')}
                        </span>
                        <h4 className="font-display font-bold text-xl text-[var(--text-primary)]">
                          {delivery.title}
                        </h4>
                        <span className="text-xs text-[var(--text-muted)] font-mono">
                          Delivered on {new Date(delivery.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      {/* Financial Settlement Bar */}
                      <div className="bg-white/5 border border-white/5 rounded-2xl p-3 px-5 text-right">
                        <span className="text-[11px] text-[var(--text-muted)] block">Remaining Balance:</span>
                        <span
                          className={`text-lg font-display font-bold ${
                            delivery.remainingBalance > 0 ? 'text-amber-400' : 'text-emerald-400'
                          }`}
                        >
                          {project.currency} {delivery.remainingBalance.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    {/* Delivery Notes */}
                    <div className="bg-black/20 p-4 rounded-2xl border border-white/5 mb-6 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap">
                      <strong className="text-[var(--text-primary)] block mb-1">Delivery Notes:</strong>
                      {delivery.message}
                    </div>

                    {/* Links & Files */}
                    <div className="flex flex-wrap items-center gap-4 mb-6 text-xs">
                      {delivery.liveUrl && (
                        <a
                          href={delivery.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-primary py-2 px-4 flex items-center gap-1.5 shadow-brand"
                        >
                          <span>Open Live Production Demo</span>
                          <FiExternalLink size={14} />
                        </a>
                      )}
                      {delivery.repoUrl && (
                        <a
                          href={delivery.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-secondary py-2 px-4 flex items-center gap-1.5"
                        >
                          <span>View Code Repository</span>
                          <FiExternalLink size={14} />
                        </a>
                      )}
                    </div>

                    {/* Deliverable File Downloads */}
                    {delivery.files && delivery.files.length > 0 && (
                      <div className="mb-6 pt-4 border-t border-[var(--border)]">
                        <strong className="text-xs uppercase tracking-wider text-[var(--text-muted)] block mb-2">
                          Deliverable Assets & Packages
                        </strong>
                        <div className="flex flex-wrap gap-2">
                          {delivery.files.map((f, idx) => (
                            <a
                              key={idx}
                              href={f}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1.5 rounded-lg bg-white/5 border border-[var(--border)] text-xs text-brand-400 hover:bg-white/10 flex items-center gap-1.5"
                            >
                              <FiDownload size={13} />
                              <span>Asset Package #{idx + 1}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Actions: Accept or Request Revision */}
                    {!isAccepted && (
                      <div className="pt-6 border-t border-[var(--border)] flex flex-wrap items-center justify-end gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedDeliveryId(delivery.id);
                            setRevisionModalOpen(true);
                          }}
                          className="btn-secondary text-xs"
                        >
                          Request Revisions / Adjustments
                        </button>
                        <button
                          type="button"
                          disabled={acceptingDelivery}
                          onClick={() => handleAcceptDelivery(delivery.id)}
                          className="btn-primary py-2.5 px-5 text-xs font-bold bg-emerald-600 hover:bg-emerald-500 border-emerald-500 flex items-center gap-2"
                        >
                          <FiCheck size={16} />
                          <span>Accept Project Delivery</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          PAYMENT SUBMISSION MODAL (Vodafone Cash & InstaPay)
      ───────────────────────────────────────────────────────────── */}
      {paymentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md" onClick={() => setPaymentModalOpen(false)} />
          <div className="relative w-full max-w-lg bg-[var(--bg-secondary)] border border-[var(--border)] rounded-2xl shadow-2xl p-6 z-10 my-8">
            <div className="flex items-center justify-between pb-4 border-b border-[var(--border)] mb-5">
              <h3 className="font-display font-bold text-lg text-[var(--text-primary)]">
                Submit Transfer Receipt
              </h3>
              <button onClick={() => setPaymentModalOpen(false)} className="text-[var(--text-muted)] hover:text-white">
                <FiX size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmitPayment} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1">
                  Payment Method *
                </label>
                <select
                  value={selectedMethodId}
                  onChange={(e) => setSelectedMethodId(e.target.value)}
                  className="input-field w-full text-xs"
                  required
                >
                  {paymentMethods.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.displayName} ({m.accountIdentifier})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1">
                  Transferred Amount ({project.currency}) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder={`Remaining balance: ${remainingBalance}`}
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  className="input-field w-full text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1">
                  Sender Wallet / Phone / InstaPay Handle
                </label>
                <input
                  type="text"
                  placeholder="e.g. 010xxxxxxxx or name@instapay"
                  value={senderAccount}
                  onChange={(e) => setSenderAccount(e.target.value)}
                  className="input-field w-full text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1">
                  Transaction Reference / Code (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Txn #123456789"
                  value={txnRef}
                  onChange={(e) => setTxnRef(e.target.value)}
                  className="input-field w-full text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1">
                  Upload Receipt Screenshot (Recommended)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
                  className="input-field w-full text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1">
                  Additional Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={paymentNotes}
                  onChange={(e) => setPaymentNotes(e.target.value)}
                  className="input-field w-full text-xs resize-none"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-[var(--border)]">
                <button
                  type="button"
                  onClick={() => setPaymentModalOpen(false)}
                  className="btn-secondary"
                  disabled={submittingPayment}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingPayment}
                  className="btn-primary flex items-center gap-1.5"
                >
                  {submittingPayment ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <FiUpload size={14} />
                  )}
                  <span>{submittingPayment ? 'Submitting...' : 'Submit for Verification'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          REVISION REQUEST MODAL
      ───────────────────────────────────────────────────────────── */}
      {revisionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md" onClick={() => setRevisionModalOpen(false)} />
          <div className="relative w-full max-w-lg bg-[var(--bg-secondary)] border border-[var(--border)] rounded-2xl shadow-2xl p-6 z-10 my-8">
            <div className="flex items-center justify-between pb-4 border-b border-[var(--border)] mb-5">
              <h3 className="font-display font-bold text-lg text-[var(--text-primary)]">
                Request Project Revisions
              </h3>
              <button onClick={() => setRevisionModalOpen(false)} className="text-[var(--text-muted)] hover:text-white">
                <FiX size={20} />
              </button>
            </div>

            <form onSubmit={handleRequestRevision} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1">
                  Detailed Notes & Feedback *
                </label>
                <textarea
                  rows={5}
                  required
                  placeholder="Detail the specific adjustments, design changes, or bug fixes needed..."
                  value={revisionNotes}
                  onChange={(e) => setRevisionNotes(e.target.value)}
                  className="input-field w-full text-xs resize-none"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-[var(--border)]">
                <button
                  type="button"
                  onClick={() => setRevisionModalOpen(false)}
                  className="btn-secondary"
                  disabled={submittingRevision}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingRevision}
                  className="btn-primary flex items-center gap-1.5"
                >
                  {submittingRevision ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <FiSend size={14} />
                  )}
                  <span>Submit Revisions</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
