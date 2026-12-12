import { useState, useEffect } from 'react';
import {
  FiCreditCard,
  FiCheck,
  FiX,
  FiRefreshCw,
  FiExternalLink,
  FiImage,
  FiDollarSign,
  FiAlertCircle,
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import { paymentsApi } from '../../api';
import { Payment } from '../../types';

export default function AdminPayments() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  // Receipt Preview Modal
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // Reject Modal
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const res = await paymentsApi.getAllAdmin(statusFilter || undefined);
      setPayments(res.data || []);
    } catch {
      toast.error('Failed to load payments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [statusFilter]);

  const handleVerify = async (id: string) => {
    try {
      await paymentsApi.verifyPayment(id);
      toast.success('Payment verified and applied to project balance!');
      fetchPayments();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Verification failed');
    }
  };

  const handleReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingId || !rejectReason.trim()) {
      toast.error('Please enter a rejection reason');
      return;
    }

    try {
      await paymentsApi.rejectPayment(rejectingId, rejectReason.trim());
      toast.success('Payment rejected and client notified');
      setRejectingId(null);
      setRejectReason('');
      fetchPayments();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Rejection failed');
    }
  };

  const pendingCount = payments.filter((p) => p.status === 'PENDING_VERIFICATION').length;

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-[var(--text-primary)]">
            Payment Receipts & Verification
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Verify manual transfers from Vodafone Cash and InstaPay, apply balances, or reject fraudulent receipts
          </p>
        </div>

        <button
          onClick={fetchPayments}
          className="btn-secondary py-2 px-3 text-xs flex items-center gap-1.5 self-start sm:self-auto"
        >
          <FiRefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-[var(--border)] pb-3 text-xs font-semibold overflow-x-auto">
        <button
          onClick={() => setStatusFilter('')}
          className={`py-1.5 px-3 rounded-lg transition-colors ${
            statusFilter === ''
              ? 'bg-brand-500 text-white shadow-brand'
              : 'text-[var(--text-secondary)] hover:bg-white/5'
          }`}
        >
          All Payments ({payments.length})
        </button>

        <button
          onClick={() => setStatusFilter('PENDING_VERIFICATION')}
          className={`py-1.5 px-3 rounded-lg transition-colors flex items-center gap-1.5 ${
            statusFilter === 'PENDING_VERIFICATION'
              ? 'bg-amber-500 text-black font-bold'
              : 'text-amber-400 hover:bg-amber-500/10'
          }`}
        >
          <span>Pending Verification</span>
          {pendingCount > 0 && (
            <span className="bg-amber-600 text-white text-[10px] px-1.5 py-0.2 rounded-full font-bold">
              {pendingCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setStatusFilter('VERIFIED')}
          className={`py-1.5 px-3 rounded-lg transition-colors ${
            statusFilter === 'VERIFIED'
              ? 'bg-emerald-600 text-white font-bold'
              : 'text-emerald-400 hover:bg-emerald-500/10'
          }`}
        >
          Verified
        </button>

        <button
          onClick={() => setStatusFilter('REJECTED')}
          className={`py-1.5 px-3 rounded-lg transition-colors ${
            statusFilter === 'REJECTED'
              ? 'bg-rose-600 text-white font-bold'
              : 'text-rose-400 hover:bg-rose-500/10'
          }`}
        >
          Rejected
        </button>
      </div>

      {/* Payments Table */}
      <div className="glass-light rounded-2xl border border-[var(--border)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/5 border-b border-[var(--border)] text-[var(--text-muted)] uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-4">Date</th>
                <th className="p-4">Project</th>
                <th className="p-4">Client</th>
                <th className="p-4">Method & Sender</th>
                <th className="p-4">Amount Claimed</th>
                <th className="p-4">Receipt Screenshot</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60 text-[var(--text-secondary)]">
              {loading ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-[var(--text-muted)]">
                    Loading payments...
                  </td>
                </tr>
              ) : payments.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-[var(--text-muted)]">
                    No payment receipts found.
                  </td>
                </tr>
              ) : (
                payments.map((p) => {
                  const isPending = p.status === 'PENDING_VERIFICATION';
                  const isVerified = p.status === 'VERIFIED';
                  const isRejected = p.status === 'REJECTED';

                  return (
                    <tr key={p.id} className="hover:bg-white/5 transition-colors">
                      <td className="p-4 font-mono text-[11px] whitespace-nowrap">
                        {new Date(p.createdAt).toLocaleDateString()}
                      </td>

                      <td className="p-4 font-bold text-[var(--text-primary)]">
                        {p.project?.title || 'Unknown Project'}
                      </td>

                      <td className="p-4">
                        <div className="font-semibold text-[var(--text-primary)]">{p.customer?.name}</div>
                        <div className="text-[11px] text-[var(--text-muted)]">{p.customer?.email}</div>
                      </td>

                      <td className="p-4">
                        <div className="font-semibold text-brand-400">
                          {p.paymentMethod?.displayName || 'Direct Wallet'}
                        </div>
                        {p.senderAccount && (
                          <div className="font-mono text-[11px] text-[var(--text-muted)] mt-0.5">
                            Sender: {p.senderAccount}
                          </div>
                        )}
                        {p.transactionReference && (
                          <div className="font-mono text-[10px] text-[var(--text-muted)]">
                            Ref: {p.transactionReference}
                          </div>
                        )}
                      </td>

                      <td className="p-4 font-mono font-bold text-sm text-emerald-400 whitespace-nowrap">
                        {p.currency} {p.amount.toFixed(2)}
                      </td>

                      <td className="p-4">
                        {p.receiptUrl ? (
                          <button
                            onClick={() => setPreviewImage(p.receiptUrl || null)}
                            className="flex items-center gap-1.5 text-brand-400 hover:text-brand-300 font-semibold"
                          >
                            <FiImage size={14} />
                            <span>Preview</span>
                          </button>
                        ) : (
                          <span className="text-[var(--text-muted)]">No file</span>
                        )}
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
                          <span className="block text-[10px] text-rose-400 mt-0.5 max-w-[150px] truncate" title={p.rejectionReason}>
                            {p.rejectionReason}
                          </span>
                        )}
                      </td>

                      <td className="p-4 text-right">
                        {isPending && (
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleVerify(p.id)}
                              className="btn-primary py-1.5 px-3 text-xs bg-emerald-600 hover:bg-emerald-500 border-emerald-500 flex items-center gap-1"
                            >
                              <FiCheck size={14} />
                              <span>Verify</span>
                            </button>
                            <button
                              onClick={() => setRejectingId(p.id)}
                              className="btn-secondary py-1.5 px-3 text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 flex items-center gap-1"
                            >
                              <FiX size={14} />
                              <span>Reject</span>
                            </button>
                          </div>
                        )}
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
          RECEIPT PREVIEW MODAL
      ───────────────────────────────────────────────────────────── */}
      {previewImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md" onClick={() => setPreviewImage(null)} />
          <div className="relative z-10 max-w-2xl bg-[var(--bg-secondary)] border border-[var(--border)] rounded-2xl overflow-hidden shadow-2xl p-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border)] mb-3">
              <h3 className="font-bold text-sm">Receipt Image Preview</h3>
              <button onClick={() => setPreviewImage(null)} className="text-[var(--text-muted)] hover:text-white">
                <FiX size={18} />
              </button>
            </div>
            <img src={previewImage} alt="Receipt preview" className="rounded-xl max-h-[70vh] w-auto mx-auto object-contain" />
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          REJECTION MODAL
      ───────────────────────────────────────────────────────────── */}
      {rejectingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md" onClick={() => setRejectingId(null)} />
          <div className="relative z-10 max-w-md w-full bg-[var(--bg-secondary)] border border-[var(--border)] rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border)] mb-4">
              <h3 className="font-bold text-base text-rose-400">Reject Payment Receipt</h3>
              <button onClick={() => setRejectingId(null)} className="text-[var(--text-muted)] hover:text-white">
                <FiX size={18} />
              </button>
            </div>

            <form onSubmit={handleReject} className="space-y-4 text-xs">
              <div>
                <label className="block text-[var(--text-secondary)] mb-1">Reason for Rejection *</label>
                <textarea
                  rows={3}
                  required
                  placeholder="e.g. Transfer not received in wallet, invalid transaction code, or incorrect amount..."
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  className="input-field w-full text-xs resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border)]">
                <button type="button" onClick={() => setRejectingId(null)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary bg-rose-600 hover:bg-rose-500 border-rose-500">
                  Confirm Rejection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
