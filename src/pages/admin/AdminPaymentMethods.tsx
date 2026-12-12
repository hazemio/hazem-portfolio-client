import React, { useState, useEffect } from 'react';
import {
  FiCreditCard,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiCheck,
  FiX,
  FiRefreshCw,
  FiSmartphone,
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import { paymentsApi } from '../../api';
import { PaymentMethod } from '../../types';

export default function AdminPaymentMethods() {
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit / Add modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMethod, setEditingMethod] = useState<PaymentMethod | null>(null);
  const [formData, setFormData] = useState({
    type: 'VODAFONE_CASH',
    displayName: '',
    accountIdentifier: '',
    accountName: '',
    instructions: '',
    instructionsTr: '',
    isActive: true,
  });

  const fetchMethods = async () => {
    try {
      setLoading(true);
      const res = await paymentsApi.getMethodsAdmin();
      setMethods(res.data || []);
    } catch {
      toast.error('Failed to load payment methods');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMethods();
  }, []);

  const openModal = (method?: PaymentMethod) => {
    if (method) {
      setEditingMethod(method);
      setFormData({
        type: method.type,
        displayName: method.displayName,
        accountIdentifier: method.accountIdentifier,
        accountName: method.accountName || '',
        instructions: method.instructions || '',
        instructionsTr: method.instructionsTr || '',
        isActive: method.isActive,
      });
    } else {
      setEditingMethod(null);
      setFormData({
        type: 'VODAFONE_CASH',
        displayName: 'Vodafone Cash',
        accountIdentifier: '01061730030',
        accountName: 'Hazem Gamal',
        instructions: 'Transfer the required deposit or final balance to Vodafone Cash wallet 01061730030 and upload your transfer confirmation screenshot.',
        instructionsTr: 'قم بتحويل المبلغ المطلوب لمحفظة فودافون كاش 01061730030 ورفع لقطة شاشة التحويل.',
        isActive: true,
      });
    }
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.displayName || !formData.accountIdentifier) {
      toast.error('Please fill in display name and account number/identifier');
      return;
    }

    try {
      if (editingMethod) {
        await paymentsApi.updateMethod(editingMethod.id, formData);
        toast.success('Payment method updated');
      } else {
        await paymentsApi.createMethod(formData);
        toast.success('Payment method added');
      }
      setModalOpen(false);
      fetchMethods();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save payment method');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this payment method?')) return;
    try {
      await paymentsApi.deleteMethod(id);
      toast.success('Payment method deleted');
      fetchMethods();
    } catch {
      toast.error('Failed to delete payment method');
    }
  };

  const handleToggleActive = async (method: PaymentMethod) => {
    try {
      await paymentsApi.updateMethod(method.id, { isActive: !method.isActive });
      toast.success(`Method ${!method.isActive ? 'activated' : 'deactivated'}`);
      fetchMethods();
    } catch {
      toast.error('Failed to toggle status');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-[var(--text-primary)]">
            Payment Method Settings
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Configure Egyptian payment gateways (Vodafone Cash wallet, InstaPay handle, bank transfers)
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={fetchMethods}
            className="btn-secondary py-2 px-3 text-xs flex items-center gap-1.5"
          >
            <FiRefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>

          <button
            onClick={() => openModal()}
            className="btn-primary py-2 px-4 text-xs flex items-center gap-1.5"
          >
            <FiPlus size={15} />
            <span>Add Payment Method</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {methods.map((m) => (
          <div
            key={m.id}
            className={`glass-light p-6 rounded-2xl border transition-all ${
              m.isActive ? 'border-[var(--border)]' : 'border-dashed border-[var(--border)] opacity-60'
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-brand-500/10 text-brand-400 flex items-center justify-center font-bold">
                  <FiSmartphone size={18} />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-[var(--text-primary)]">{m.displayName}</h3>
                  <span className="text-[10px] font-mono text-brand-400 font-semibold">{m.type}</span>
                </div>
              </div>

              <span
                onClick={() => handleToggleActive(m)}
                className={`cursor-pointer px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                  m.isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/10 text-[var(--text-muted)]'
                }`}
              >
                {m.isActive ? 'Active' : 'Disabled'}
              </span>
            </div>

            <div className="bg-black/20 p-3 rounded-xl border border-white/5 mb-4 text-xs">
              <div className="text-[11px] text-[var(--text-muted)] mb-0.5">Wallet / Account:</div>
              <code className="text-sm font-mono font-bold text-emerald-400 block select-all">
                {m.accountIdentifier}
              </code>
              {m.accountName && (
                <div className="text-[11px] text-[var(--text-muted)] mt-1">
                  Name: <strong>{m.accountName}</strong>
                </div>
              )}
            </div>

            {m.instructions && (
              <p className="text-xs text-[var(--text-secondary)] mb-4 leading-relaxed">
                {m.instructions}
              </p>
            )}

            <div className="pt-3 border-t border-[var(--border)]/60 flex items-center justify-end gap-2 text-xs">
              <button
                onClick={() => openModal(m)}
                className="btn-secondary py-1.5 px-3 flex items-center gap-1.5"
              >
                <FiEdit2 size={13} />
                <span>Edit</span>
              </button>
              <button
                onClick={() => handleDelete(m.id)}
                className="btn-secondary py-1.5 px-3 text-accent-rose hover:bg-rose-500/10 flex items-center gap-1.5"
              >
                <FiTrash2 size={13} />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Edit / Add Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md" onClick={() => setModalOpen(false)} />
          <div className="relative z-10 max-w-lg w-full bg-[var(--bg-secondary)] border border-[var(--border)] rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border)] mb-4">
              <h3 className="font-bold text-base text-[var(--text-primary)]">
                {editingMethod ? 'Edit Payment Method' : 'Add New Payment Method'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-[var(--text-muted)] hover:text-white">
                <FiX size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block text-[var(--text-secondary)] mb-1">Type *</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="input-field w-full text-xs"
                >
                  <option value="VODAFONE_CASH">Vodafone Cash</option>
                  <option value="INSTAPAY">InstaPay</option>
                  <option value="BANK_TRANSFER">Bank Wire Transfer</option>
                  <option value="OTHER">Other Custom Gateway</option>
                </select>
              </div>

              <div>
                <label className="block text-[var(--text-secondary)] mb-1">Display Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Vodafone Cash (فودافون كاش)"
                  value={formData.displayName}
                  onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                  className="input-field w-full text-xs"
                />
              </div>

              <div>
                <label className="block text-[var(--text-secondary)] mb-1">Wallet Number / InstaPay Address *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 01061730030 or username@instapay"
                  value={formData.accountIdentifier}
                  onChange={(e) => setFormData({ ...formData, accountIdentifier: e.target.value })}
                  className="input-field w-full text-xs"
                />
              </div>

              <div>
                <label className="block text-[var(--text-secondary)] mb-1">Account Holder Name (Optional)</label>
                <input
                  type="text"
                  placeholder="Hazem Gamal"
                  value={formData.accountName}
                  onChange={(e) => setFormData({ ...formData, accountName: e.target.value })}
                  className="input-field w-full text-xs"
                />
              </div>

              <div>
                <label className="block text-[var(--text-secondary)] mb-1">Instructions for Client (English)</label>
                <textarea
                  rows={2}
                  value={formData.instructions}
                  onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                  className="input-field w-full text-xs resize-none"
                />
              </div>

              <div>
                <label className="block text-[var(--text-secondary)] mb-1">Instructions for Client (Arabic)</label>
                <textarea
                  rows={2}
                  dir="rtl"
                  value={formData.instructionsTr}
                  onChange={(e) => setFormData({ ...formData, instructionsTr: e.target.value })}
                  className="input-field w-full text-xs resize-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="rounded border-[var(--border)] text-brand-500"
                />
                <label htmlFor="isActive" className="text-xs text-[var(--text-primary)] cursor-pointer">
                  Active & Visible to Clients
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--border)]">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
