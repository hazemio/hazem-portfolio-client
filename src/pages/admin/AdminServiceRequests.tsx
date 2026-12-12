import { useState, useEffect } from 'react';
import { FiInbox, FiCheck, FiX, FiRefreshCw, FiExternalLink, FiClock, FiDollarSign } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { clientProjectsApi } from '../../api';
import { ServiceRequest } from '../../types';
import { Link } from 'react-router-dom';

export default function AdminServiceRequests() {
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const res = await clientProjectsApi.getAllRequestsAdmin();
      setRequests(res.data || []);
    } catch {
      toast.error('Failed to load service requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      await clientProjectsApi.updateRequestStatusAdmin(id, status);
      toast.success(`Request marked as ${status}`);
      setRequests((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: status as any } : r))
      );
    } catch {
      toast.error('Failed to update status');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl text-[var(--text-primary)]">
            Service Requests & Inquiries
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Review incoming leads, proposed budgets, and client project specifications
          </p>
        </div>

        <button
          onClick={fetchRequests}
          className="btn-secondary py-2 px-3 text-xs flex items-center gap-1.5"
        >
          <FiRefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span>Refresh</span>
        </button>
      </div>

      <div className="glass-light rounded-2xl border border-[var(--border)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/5 border-b border-[var(--border)] text-[var(--text-muted)] uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-4">Date</th>
                <th className="p-4">Service</th>
                <th className="p-4">Client Details</th>
                <th className="p-4">Budget & Deadline</th>
                <th className="p-4">Brief</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60 text-[var(--text-secondary)]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-[var(--text-muted)]">
                    Loading requests...
                  </td>
                </tr>
              ) : requests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-[var(--text-muted)]">
                    No service requests submitted yet.
                  </td>
                </tr>
              ) : (
                requests.map((r) => (
                  <tr key={r.id} className="hover:bg-white/5 transition-colors">
                    <td className="p-4 font-mono text-[11px] whitespace-nowrap">
                      {new Date(r.createdAt).toLocaleDateString()}
                    </td>

                    <td className="p-4 font-bold text-[var(--text-primary)]">
                      {r.title}
                    </td>

                    <td className="p-4">
                      <div className="font-semibold text-[var(--text-primary)]">{r.customer?.name}</div>
                      <div className="text-[11px] text-[var(--text-muted)]">{r.customer?.email}</div>
                      {r.customer?.phone && (
                        <div className="text-[10px] text-[var(--text-muted)]">{r.customer.phone}</div>
                      )}
                    </td>

                    <td className="p-4">
                      <div className="font-mono text-emerald-400 font-semibold flex items-center gap-1">
                        <FiDollarSign size={12} />
                        <span>{r.budget || 'Negotiable'}</span>
                      </div>
                      {r.preferredDeadline && (
                        <div className="text-[11px] text-[var(--text-muted)] flex items-center gap-1 mt-0.5">
                          <FiClock size={11} />
                          <span>{r.preferredDeadline}</span>
                        </div>
                      )}
                    </td>

                    <td className="p-4 max-w-xs">
                      <p className="line-clamp-2 text-xs text-[var(--text-secondary)]">
                        {r.description}
                      </p>
                    </td>

                    <td className="p-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          r.status === 'ACCEPTED'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : r.status === 'REJECTED'
                            ? 'bg-rose-500/20 text-rose-400'
                            : 'bg-amber-500/20 text-amber-400'
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>

                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {r.status === 'PENDING' && (
                          <>
                            <button
                              onClick={() => handleUpdateStatus(r.id, 'ACCEPTED')}
                              className="p-1.5 text-emerald-400 hover:bg-emerald-500/10 rounded-lg"
                              title="Accept Request"
                            >
                              <FiCheck size={16} />
                            </button>
                            <button
                              onClick={() => handleUpdateStatus(r.id, 'REJECTED')}
                              className="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg"
                              title="Reject Request"
                            >
                              <FiX size={16} />
                            </button>
                          </>
                        )}
                        {r.project && (
                          <Link
                            to={`/tech/mode1/dash/hg/admin/client-projects`}
                            className="text-brand-400 hover:underline flex items-center gap-1 text-[11px] ml-2"
                          >
                            <span>Workspace</span>
                            <FiExternalLink size={12} />
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
