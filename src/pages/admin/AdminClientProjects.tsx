import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiSend,
  FiPackage,
  FiCheck,
  FiX,
  FiPlus,
  FiTrash2,
  FiSearch,
  FiRefreshCw,
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { clientProjectsApi, chatApi, deliveriesApi } from '../../api';
import { ClientProject, ChatMessage, ProjectMilestone } from '../../types';

const STATUSES = [
  'NEW_REQUEST',
  'IN_PROGRESS',
  'REVIEW',
  'AWAITING_PAYMENT',
  'COMPLETED',
  'CANCELLED',
];

function extractProject(raw: any): ClientProject | null {
  const candidate = raw?.data?.data ?? raw?.data?.project ?? raw?.data ?? raw?.project ?? raw;
  if (!candidate || typeof candidate !== 'object') return null;

  const id = candidate.id ?? candidate._id;
  if (!id) return null;

  return {
    ...candidate,
    id: String(id),
    title: candidate.title ?? 'Untitled Project',
    status: candidate.status ?? 'NEW_REQUEST',
    currency: candidate.currency ?? 'USD',
    agreedPrice: Number(candidate.agreedPrice ?? 0),
    paidAmount: Number(candidate.paidAmount ?? 0),
    milestones: Array.isArray(candidate.milestones) ? candidate.milestones : [],
    conversation: candidate.conversation
      ? {
          ...candidate.conversation,
          messages: Array.isArray(candidate.conversation.messages)
            ? candidate.conversation.messages
            : [],
        }
      : undefined,
  };
}

function extractList<T>(raw: any): T[] {
  const list = raw?.data?.data ?? raw?.data?.projects ?? raw?.data ?? raw;
  return Array.isArray(list) ? list : [];
}

export default function AdminClientProjects() {
  const [projects, setProjects] = useState<ClientProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Selected project for drawer / modal
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [activeProject, setActiveProject] = useState<ClientProject | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [drawerError, setDrawerError] = useState<string | null>(null);
  const [drawerTab, setDrawerTab] = useState<'details' | 'milestones' | 'chat' | 'delivery'>('details');

  // Chat in admin drawer
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const messagesRef = useRef<ChatMessage[]>([]);
  messagesRef.current = messages;

  const [chatInput, setChatInput] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // New Milestone State
  const [newMilestoneTitle, setNewMilestoneTitle] = useState('');
  const [newMilestoneDesc, setNewMilestoneDesc] = useState('');

  // Delivery Form State
  const [deliveryTitle, setDeliveryTitle] = useState('Official Project Delivery');
  const [deliveryMessage, setDeliveryMessage] = useState('');
  const [deliveryLiveUrl, setDeliveryLiveUrl] = useState('');
  const [deliveryRepoUrl, setDeliveryRepoUrl] = useState('');
  const [deliveryFinalPrice, setDeliveryFinalPrice] = useState<number>(0);
  const [submittingDelivery, setSubmittingDelivery] = useState(false);

  // 1. Fetch Projects
  const fetchProjects = useCallback(async () => {
    try {
      setLoading(true);
      const res = await clientProjectsApi.getAllAdmin({
        status: statusFilter || undefined,
        search: search.trim() || undefined,
      });
      setProjects(extractList<ClientProject>(res));
    } catch {
      toast.error('Failed to load client projects');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  // 2. Open Project Workspace Drawer
  const openProjectDrawer = async (id: string) => {
    setSelectedProjectId(id);
    setActiveProject(null);
    setDrawerError(null);
    setMessages([]);
    setDrawerTab('details');
    setLoadingDetails(true);

    try {
      const res = await clientProjectsApi.getAdminOne(id);
      const project = extractProject(res);

      if (!project) {
        throw new Error('Project details payload is missing or invalid');
      }

      setActiveProject(project);
      setDeliveryFinalPrice(Number(project.agreedPrice ?? 0));
      setMessages(project.conversation?.messages ?? []);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        'Failed to load project details';
      setDrawerError(msg);
      toast.error(msg);
    } finally {
      setLoadingDetails(false);
    }
  };

  const closeProjectDrawer = () => {
    setSelectedProjectId(null);
    setActiveProject(null);
    setDrawerError(null);
    setMessages([]);
  };

  // Poll chat when chat tab is active
  useEffect(() => {
    if (!selectedProjectId || drawerTab !== 'chat') return;

    const interval = setInterval(async () => {
      try {
        const currentMessages = messagesRef.current;
        const lastMsg = currentMessages[currentMessages.length - 1];
        const res = await chatApi.getMessages(selectedProjectId, lastMsg?.createdAt);
        const incoming = extractList<ChatMessage>(res);

        if (incoming.length > 0) {
          setMessages((prev) => {
            const existingIds = new Set(prev.map((m) => m.id));
            const newOnes = incoming.filter((m) => !existingIds.has(m.id));
            return newOnes.length > 0 ? [...prev, ...newOnes] : prev;
          });
        }
      } catch {
        // Ignore transient polling errors
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [selectedProjectId, drawerTab]);

  useEffect(() => {
    if (drawerTab === 'chat') {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, drawerTab]);

  // Update Status
  const handleStatusChange = async (projectId: string, newStatus: string) => {
    try {
      await clientProjectsApi.updateAdmin(projectId, { status: newStatus });
      toast.success(`Project status updated to ${newStatus}`);
      fetchProjects();
      if (activeProject?.id === projectId) {
        setActiveProject({ ...activeProject, status: newStatus as ClientProject['status'] });
      }
    } catch {
      toast.error('Failed to update status');
    }
  };

  // Save Financial Field on Blur
  const handleFinancialBlur = async (field: 'agreedPrice' | 'paidAmount', value: number) => {
    if (!activeProject) return;
    try {
      await clientProjectsApi.updateAdmin(activeProject.id, { [field]: value });
      fetchProjects();
    } catch {
      toast.error('Failed to save financial update');
    }
  };

  // Send message from Admin
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId || !chatInput.trim() || sendingMsg) return;

    setSendingMsg(true);
    const content = chatInput.trim();
    setChatInput('');

    try {
      const res = await chatApi.sendMessage(selectedProjectId, {
        message: content,
        messageType: 'TEXT',
      });
      const createdMsg: ChatMessage | undefined = res?.data?.data ?? res?.data;
      if (createdMsg) {
        setMessages((prev) => [...prev, createdMsg]);
      }
    } catch {
      toast.error('Failed to send message');
      setChatInput(content);
    } finally {
      setSendingMsg(false);
    }
  };

  // Add Milestone
  const handleAddMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId || !newMilestoneTitle.trim()) return;

    try {
      const res = await clientProjectsApi.addMilestone(selectedProjectId, {
        title: newMilestoneTitle.trim(),
        description: newMilestoneDesc.trim() || undefined,
        order: (activeProject?.milestones?.length || 0) + 1,
      });
      const createdMilestone: ProjectMilestone | undefined = res?.data?.data ?? res?.data;
      toast.success('Milestone added');
      setNewMilestoneTitle('');
      setNewMilestoneDesc('');
      if (activeProject && createdMilestone) {
        setActiveProject({
          ...activeProject,
          milestones: [...(activeProject.milestones || []), createdMilestone],
        });
      }
      fetchProjects();
    } catch {
      toast.error('Failed to add milestone');
    }
  };

  // Toggle milestone status
  const handleToggleMilestone = async (milestone: ProjectMilestone) => {
    const nextStatus = milestone.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
    try {
      await clientProjectsApi.updateMilestone(milestone.id, { status: nextStatus });
      toast.success(`Milestone marked ${nextStatus}`);
      if (activeProject?.milestones) {
        setActiveProject({
          ...activeProject,
          milestones: activeProject.milestones.map((m) =>
            m.id === milestone.id
              ? { ...m, status: nextStatus as ProjectMilestone['status'] }
              : m
          ),
        });
      }
      fetchProjects();
    } catch {
      toast.error('Failed to update milestone');
    }
  };

  // Delete milestone
  const handleDeleteMilestone = async (milestoneId: string) => {
    try {
      await clientProjectsApi.deleteMilestone(milestoneId);
      setActiveProject((prev) =>
        prev
          ? {
              ...prev,
              milestones: prev.milestones?.filter((m) => m.id !== milestoneId),
            }
          : prev
      );
      toast.success('Milestone removed');
      fetchProjects();
    } catch {
      toast.error('Failed to remove milestone');
    }
  };

  // Initiate Delivery
  const handleInitiateDelivery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId || !deliveryMessage.trim()) {
      toast.error('Please provide delivery notes or release details');
      return;
    }

    setSubmittingDelivery(true);
    try {
      await deliveriesApi.initiateDelivery(selectedProjectId, {
        title: deliveryTitle.trim() || undefined,
        message: deliveryMessage.trim(),
        liveUrl: deliveryLiveUrl.trim() || undefined,
        repoUrl: deliveryRepoUrl.trim() || undefined,
        finalPrice: Number(deliveryFinalPrice) || 0,
      });

      toast.success('Official delivery initiated! Client notified via email.');
      setDeliveryMessage('');
      setDeliveryLiveUrl('');
      setDeliveryRepoUrl('');

      const updated = await clientProjectsApi.getAdminOne(selectedProjectId);
      const updatedProject = extractProject(updated);
      if (updatedProject) {
        setActiveProject(updatedProject);
      }
      fetchProjects();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to initiate delivery');
    } finally {
      setSubmittingDelivery(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-[var(--text-primary)]">
            Client Projects Workspace
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Manage client workspaces, roadmap milestones, private chats, and official deliveries
          </p>
        </div>

        <button
          type="button"
          onClick={fetchProjects}
          className="btn-secondary py-2 px-3 text-xs flex items-center gap-1.5 self-start sm:self-auto"
        >
          <FiRefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filters Bar */}
      <div className="glass-light p-4 rounded-2xl border border-[var(--border)] flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[220px]">
          <FiSearch
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
            size={15}
          />
          <input
            type="text"
            placeholder="Search projects or clients..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchProjects()}
            className="input-field w-full pl-10 text-xs py-2"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-[var(--text-muted)]">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field text-xs py-2"
          >
            <option value="">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.replace(/_/g, ' ')}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Projects Table */}
      <div className="glass-light rounded-2xl border border-[var(--border)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/5 border-b border-[var(--border)] text-[var(--text-muted)] uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-4">Project</th>
                <th className="p-4">Client</th>
                <th className="p-4">Status</th>
                <th className="p-4">Accounts</th>
                <th className="p-4">Milestones</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60 text-[var(--text-secondary)]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-[var(--text-muted)]">
                    Loading client projects...
                  </td>
                </tr>
              ) : projects.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-[var(--text-muted)]">
                    No client projects found.
                  </td>
                </tr>
              ) : (
                projects.map((p) => {
                  const completedM =
                    p.milestones?.filter((m) => m.status === 'COMPLETED').length || 0;
                  const totalM = p.milestones?.length || 0;

                  return (
                    <tr key={p.id} className="hover:bg-white/5 transition-colors">
                      <td className="p-4">
                        <div className="font-bold text-[var(--text-primary)] text-sm mb-0.5">
                          {p.title}
                        </div>
                        <span className="font-mono text-[10px] text-[var(--text-muted)]">
                          Ref #{p.id.slice(-6).toUpperCase()} &bull;{' '}
                          {p.createdAt ? new Date(p.createdAt).toLocaleDateString() : ''}
                        </span>
                      </td>

                      <td className="p-4">
                        <div className="font-semibold text-[var(--text-primary)]">
                          {p.customer?.name}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)]">
                          {p.customer?.email}
                        </div>
                        {p.customer?.phone && (
                          <div className="text-[10px] text-[var(--text-muted)]">
                            {p.customer.phone}
                          </div>
                        )}
                      </td>

                      <td className="p-4">
                        <select
                          value={p.status}
                          onChange={(e) => handleStatusChange(p.id, e.target.value)}
                          className="input-field text-xs py-1 px-2 font-semibold"
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s.replace(/_/g, ' ')}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="p-4 font-mono">
                        <div className="font-bold text-emerald-400">
                          Paid: {p.currency} {Number(p.paidAmount || 0).toFixed(2)}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)]">
                          Total: {p.currency} {Number(p.agreedPrice || 0).toFixed(2)}
                        </div>
                      </td>

                      <td className="p-4">
                        <span className="text-[11px] font-mono text-[var(--text-muted)]">
                          {completedM} of {totalM} Done
                        </span>
                      </td>

                      <td className="p-4 text-right">
                        <button
                          type="button"
                          onClick={() => openProjectDrawer(p.id)}
                          className="btn-primary py-1.5 px-3 text-xs"
                        >
                          Manage Workspace
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          PROJECT MANAGEMENT DRAWER / MODAL
      ───────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {selectedProjectId && (
          <div className="fixed inset-0 z-50 flex items-center justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeProjectDrawer}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            />

            <motion.div
              initial={{ x: 600 }}
              animate={{ x: 0 }}
              exit={{ x: 600 }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="relative w-full max-w-2xl bg-[var(--bg-secondary)] border-l border-[var(--border)] h-full shadow-2xl flex flex-col z-10 overflow-hidden"
            >
              {/* Drawer Header */}
              <div className="p-6 border-b border-[var(--border)] flex items-center justify-between bg-white/5">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono font-bold text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded">
                      Ref #{selectedProjectId.slice(-6).toUpperCase()}
                    </span>
                    {activeProject?.customer?.name && (
                      <span className="text-xs text-[var(--text-muted)]">
                        Client: <strong>{activeProject.customer.name}</strong>
                      </span>
                    )}
                  </div>
                  <h3 className="font-display font-bold text-lg text-[var(--text-primary)]">
                    {activeProject?.title ||
                      (drawerError ? 'Error Loading Project' : 'Loading Project...')}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={closeProjectDrawer}
                  className="p-2 text-[var(--text-muted)] hover:text-white rounded-lg hover:bg-white/10"
                >
                  <FiX size={20} />
                </button>
              </div>

              {/* Drawer Tabs */}
              <div className="flex items-center border-b border-[var(--border)] px-6 bg-white/5 text-xs font-semibold overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setDrawerTab('details')}
                  className={`py-3 px-3 border-b-2 transition-colors ${
                    drawerTab === 'details'
                      ? 'border-brand-500 text-brand-400'
                      : 'border-transparent text-[var(--text-muted)] hover:text-white'
                  }`}
                >
                  Details & Accounts
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerTab('milestones')}
                  className={`py-3 px-3 border-b-2 transition-colors ${
                    drawerTab === 'milestones'
                      ? 'border-brand-500 text-brand-400'
                      : 'border-transparent text-[var(--text-muted)] hover:text-white'
                  }`}
                >
                  Milestones ({activeProject?.milestones?.length || 0})
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerTab('chat')}
                  className={`py-3 px-3 border-b-2 transition-colors flex items-center gap-1.5 ${
                    drawerTab === 'chat'
                      ? 'border-brand-500 text-brand-400'
                      : 'border-transparent text-[var(--text-muted)] hover:text-white'
                  }`}
                >
                  <span>Client Chat</span>
                  {messages.length > 0 && (
                    <span className="bg-brand-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-mono">
                      {messages.length}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerTab('delivery')}
                  className={`py-3 px-3 border-b-2 transition-colors ${
                    drawerTab === 'delivery'
                      ? 'border-brand-500 text-brand-400'
                      : 'border-transparent text-[var(--text-muted)] hover:text-white'
                  }`}
                >
                  Initiate Delivery
                </button>
              </div>

              {/* Drawer Body */}
              <div className="flex-1 p-6 overflow-y-auto space-y-6 text-xs">
                {loadingDetails ? (
                  <div className="py-12 text-center text-[var(--text-muted)]">
                    Loading workspace details...
                  </div>
                ) : drawerError || !activeProject ? (
                  <div className="py-12 text-center space-y-3">
                    <p className="text-rose-400 font-semibold">
                      {drawerError || 'Project details unavailable'}
                    </p>
                    <button
                      type="button"
                      onClick={() => openProjectDrawer(selectedProjectId)}
                      className="btn-secondary py-1.5 px-3 text-xs"
                    >
                      Retry
                    </button>
                  </div>
                ) : (
                  <>
                    {/* 1. DETAILS */}
                    {drawerTab === 'details' && (
                      <div className="space-y-5">
                        {/* Financial setup */}
                        <div className="glass-light p-4 rounded-xl border border-[var(--border)]">
                          <h4 className="font-bold text-sm text-[var(--text-primary)] mb-3">
                            Financial Statement
                          </h4>
                          <div className="grid grid-cols-2 gap-4 text-xs">
                            <div>
                              <label className="text-[var(--text-muted)] block mb-1">
                                Agreed Price ({activeProject.currency})
                              </label>
                              <input
                                type="number"
                                value={activeProject.agreedPrice ?? 0}
                                onChange={(e) =>
                                  setActiveProject({
                                    ...activeProject,
                                    agreedPrice: parseFloat(e.target.value) || 0,
                                  })
                                }
                                onBlur={(e) =>
                                  handleFinancialBlur(
                                    'agreedPrice',
                                    parseFloat(e.target.value) || 0
                                  )
                                }
                                className="input-field w-full text-xs"
                              />
                            </div>
                            <div>
                              <label className="text-[var(--text-muted)] block mb-1">
                                Paid Amount ({activeProject.currency})
                              </label>
                              <input
                                type="number"
                                value={activeProject.paidAmount ?? 0}
                                onChange={(e) =>
                                  setActiveProject({
                                    ...activeProject,
                                    paidAmount: parseFloat(e.target.value) || 0,
                                  })
                                }
                                onBlur={(e) =>
                                  handleFinancialBlur(
                                    'paidAmount',
                                    parseFloat(e.target.value) || 0
                                  )
                                }
                                className="input-field w-full text-xs"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Brief & Requirements */}
                        <div className="glass-light p-4 rounded-xl border border-[var(--border)]">
                          <h4 className="font-bold text-sm text-[var(--text-primary)] mb-2">
                            Requirements Brief
                          </h4>
                          <p className="text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap">
                            {activeProject.serviceRequest?.description ||
                              activeProject.description ||
                              'No description provided.'}
                          </p>
                        </div>

                        {/* Client Information */}
                        <div className="glass-light p-4 rounded-xl border border-[var(--border)]">
                          <h4 className="font-bold text-sm text-[var(--text-primary)] mb-2">
                            Client Profile
                          </h4>
                          <div className="space-y-1 text-xs text-[var(--text-secondary)]">
                            <p>
                              <strong>Name:</strong> {activeProject.customer?.name}
                            </p>
                            <p>
                              <strong>Email:</strong> {activeProject.customer?.email}
                            </p>
                            <p>
                              <strong>Phone:</strong> {activeProject.customer?.phone || 'Not provided'}
                            </p>
                            <p>
                              <strong>Company:</strong>{' '}
                              {activeProject.customer?.company || 'Not provided'}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 2. MILESTONES */}
                    {drawerTab === 'milestones' && (
                      <div className="space-y-6">
                        <form
                          onSubmit={handleAddMilestone}
                          className="glass-light p-4 rounded-xl border border-[var(--border)] space-y-3"
                        >
                          <h4 className="font-bold text-sm text-[var(--text-primary)]">
                            Add Project Milestone
                          </h4>
                          <input
                            type="text"
                            required
                            placeholder="Milestone title (e.g. Database Architecture Setup)"
                            value={newMilestoneTitle}
                            onChange={(e) => setNewMilestoneTitle(e.target.value)}
                            className="input-field w-full text-xs"
                          />
                          <input
                            type="text"
                            placeholder="Short description or deliverables (Optional)"
                            value={newMilestoneDesc}
                            onChange={(e) => setNewMilestoneDesc(e.target.value)}
                            className="input-field w-full text-xs"
                          />
                          <button
                            type="submit"
                            className="btn-primary py-1.5 px-3 text-xs flex items-center gap-1.5"
                          >
                            <FiPlus size={14} />
                            <span>Add Milestone</span>
                          </button>
                        </form>

                        <div className="space-y-2">
                          {activeProject.milestones?.map((m) => (
                            <div
                              key={m.id}
                              className="glass-light p-3.5 rounded-xl border border-[var(--border)] flex items-center justify-between gap-3"
                            >
                              <div className="flex items-center gap-3">
                                <button
                                  type="button"
                                  onClick={() => handleToggleMilestone(m)}
                                  className={`w-6 h-6 rounded-full flex items-center justify-center border ${
                                    m.status === 'COMPLETED'
                                      ? 'bg-emerald-500 border-emerald-500 text-white'
                                      : 'border-[var(--border)] text-transparent hover:border-brand-500'
                                  }`}
                                >
                                  <FiCheck size={12} />
                                </button>
                                <div>
                                  <div
                                    className={`font-semibold ${
                                      m.status === 'COMPLETED'
                                        ? 'line-through text-[var(--text-muted)]'
                                        : 'text-[var(--text-primary)]'
                                    }`}
                                  >
                                    {m.title}
                                  </div>
                                  {m.description && (
                                    <div className="text-[11px] text-[var(--text-muted)]">
                                      {m.description}
                                    </div>
                                  )}
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleDeleteMilestone(m.id)}
                                className="text-accent-rose hover:text-rose-400 p-1"
                              >
                                <FiTrash2 size={14} />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* 3. CHAT */}
                    {drawerTab === 'chat' && (
                      <div className="flex flex-col h-[500px] border border-[var(--border)] rounded-2xl overflow-hidden glass-light">
                        <div className="flex-1 p-4 overflow-y-auto space-y-3">
                          {messages.map((msg) => {
                            const isMe = msg.senderType === 'ADMIN';
                            const isSystem = msg.senderType === 'SYSTEM';

                            if (isSystem) {
                              return (
                                <div key={msg.id} className="text-center my-2">
                                  <span className="text-[10px] text-[var(--text-muted)] bg-white/5 px-2.5 py-0.5 rounded-full font-mono">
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
                                <span className="text-[10px] text-[var(--text-muted)] px-1 mb-0.5">
                                  {msg.senderName} &bull;{' '}
                                  {msg.createdAt
                                    ? new Date(msg.createdAt).toLocaleTimeString([], {
                                        hour: '2-digit',
                                        minute: '2-digit',
                                      })
                                    : ''}
                                </span>
                                <div
                                  className={`max-w-md p-3 rounded-xl text-xs ${
                                    isMe
                                      ? 'bg-brand-500 text-white rounded-br-none shadow-brand'
                                      : 'bg-white/10 text-[var(--text-primary)] rounded-bl-none border border-white/10'
                                  }`}
                                >
                                  {msg.fileUrl && (
                                    <a
                                      href={msg.fileUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-brand-300 hover:underline block mb-1 font-semibold"
                                    >
                                      📎 {msg.fileName || 'View attachment'}
                                    </a>
                                  )}
                                  <p className="whitespace-pre-wrap">{msg.message}</p>
                                </div>
                              </div>
                            );
                          })}
                          <div ref={chatBottomRef} />
                        </div>

                        <form
                          onSubmit={handleSendMessage}
                          className="p-3 border-t border-[var(--border)] bg-white/5 flex items-center gap-2"
                        >
                          <input
                            type="text"
                            placeholder="Reply to client..."
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                            className="input-field flex-1 text-xs py-2"
                          />
                          <button
                            type="submit"
                            disabled={sendingMsg || !chatInput.trim()}
                            className="btn-primary py-2 px-3 text-xs flex items-center gap-1"
                          >
                            <FiSend size={13} />
                            <span>Send</span>
                          </button>
                        </form>
                      </div>
                    )}

                    {/* 4. INITIATE DELIVERY */}
                    {drawerTab === 'delivery' && (
                      <form
                        onSubmit={handleInitiateDelivery}
                        className="glass-light p-5 rounded-2xl border border-[var(--border)] space-y-4"
                      >
                        <div>
                          <h4 className="font-bold text-sm text-[var(--text-primary)]">
                            Initiate Official Project Delivery
                          </h4>
                          <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                            This calculates the settlement balance, updates the project status, sends
                            an acceptance email to the client, and opens review tools.
                          </p>
                        </div>

                        <div>
                          <label className="block text-[var(--text-muted)] mb-1">
                            Delivery Title
                          </label>
                          <input
                            type="text"
                            value={deliveryTitle}
                            onChange={(e) => setDeliveryTitle(e.target.value)}
                            className="input-field w-full text-xs"
                          />
                        </div>

                        <div>
                          <label className="block text-[var(--text-muted)] mb-1">
                            Final Agreed Total ({activeProject.currency}) *
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            required
                            value={deliveryFinalPrice}
                            onChange={(e) =>
                              setDeliveryFinalPrice(parseFloat(e.target.value) || 0)
                            }
                            className="input-field w-full text-xs"
                          />
                          <span className="text-[11px] text-amber-400 mt-1 block">
                            Client Paid: {activeProject.currency}{' '}
                            {Number(activeProject.paidAmount || 0).toFixed(2)} | Remaining Balance:{' '}
                            {activeProject.currency}{' '}
                            {Math.max(
                              0,
                              Number(deliveryFinalPrice) - Number(activeProject.paidAmount || 0)
                            ).toFixed(2)}
                          </span>
                        </div>

                        <div>
                          <label className="block text-[var(--text-muted)] mb-1">
                            Live Demo / Production URL (Optional)
                          </label>
                          <input
                            type="url"
                            placeholder="https://client-production-app.vercel.app"
                            value={deliveryLiveUrl}
                            onChange={(e) => setDeliveryLiveUrl(e.target.value)}
                            className="input-field w-full text-xs"
                          />
                        </div>

                        <div>
                          <label className="block text-[var(--text-muted)] mb-1">
                            GitHub / Code Repository URL (Optional)
                          </label>
                          <input
                            type="url"
                            placeholder="https://github.com/client-org/repo"
                            value={deliveryRepoUrl}
                            onChange={(e) => setDeliveryRepoUrl(e.target.value)}
                            className="input-field w-full text-xs"
                          />
                        </div>

                        <div>
                          <label className="block text-[var(--text-muted)] mb-1">
                            Delivery Notes, Release Summary & Instructions *
                          </label>
                          <textarea
                            rows={4}
                            required
                            placeholder="Summarize the completed deliverables, credentials, or instructions for the client..."
                            value={deliveryMessage}
                            onChange={(e) => setDeliveryMessage(e.target.value)}
                            className="input-field w-full text-xs resize-none"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={submittingDelivery}
                          className="btn-primary w-full py-2.5 flex items-center justify-center gap-2 shadow-brand"
                        >
                          {submittingDelivery ? (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <FiPackage size={15} />
                          )}
                          <span>Dispatch Official Delivery & Notify Client</span>
                        </button>
                      </form>
                    )}
                  </>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
