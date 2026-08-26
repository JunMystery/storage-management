import React, { useState, useEffect } from 'react';
import { X, AlertCircle } from 'lucide-react';
import { User, Role } from '../../types';
import { request } from '../../lib/api';
import { AVAILABLE_VIEWS } from '../UserModals';
import { ViewPermissionsSelector } from './ViewPermissionsSelector';

interface EditUserModalProps {
  isOpen: boolean;
  user: User | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const EditUserModal: React.FC<EditUserModalProps> = ({ isOpen, user, onClose, onSuccess }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Role>('operator');
  const [isActive, setIsActive] = useState(true);
  const [allowedViews, setAllowedViews] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || '');
      setEmail(user.email || '');
      setRole(user.role || 'operator');
      setIsActive(user.is_active ?? true);
      setAllowedViews(
        user.allowed_views && user.allowed_views.length > 0
          ? user.allowed_views
          : AVAILABLE_VIEWS.map((v) => v.id)
      );
    }
  }, [user]);

  if (!isOpen || !user) return null;

  const toggleView = (viewId: string) => {
    if (allowedViews.includes(viewId)) {
      setAllowedViews(allowedViews.filter((id) => id !== viewId));
    } else {
      setAllowedViews([...allowedViews, viewId]);
    }
  };

  const selectAllViews = () => setAllowedViews(AVAILABLE_VIEWS.map((v) => v.id));
  const clearAllViews = () => setAllowedViews([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      await request<User>(`/api/v1/users/${user.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          full_name: fullName,
          email,
          role,
          is_active: isActive,
          allowed_views: allowedViews,
        }),
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to update user');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-surface border border-border rounded-xl w-full max-w-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-surface-elevated/40">
          <div>
            <h3 className="text-base font-bold text-white tracking-wide">⚙️ Edit User & Permissions</h3>
            <p className="text-xs text-slate-400">Account: @{user.username}</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name *</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full bg-surface-elevated border border-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address *</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-surface-elevated border border-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Role Hierarchy</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
                className="w-full bg-surface-elevated border border-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="admin">Administrator (Full Access)</option>
                <option value="manager">Manager (Approve & Audit)</option>
                <option value="operator">Operator (Operations)</option>
                <option value="viewer">Viewer (Read-Only)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Account Status</label>
              <select
                value={isActive ? 'true' : 'false'}
                onChange={(e) => setIsActive(e.target.value === 'true')}
                className="w-full bg-surface-elevated border border-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="true">Active Account (Allowed to Login)</option>
                <option value="false">Disabled / Revoked</option>
              </select>
            </div>
          </div>

          <ViewPermissionsSelector
            allowedViews={allowedViews}
            onToggleView={toggleView}
            onSelectAll={selectAllViews}
            onReset={clearAllViews}
          />

          <div className="flex justify-end space-x-3 pt-4 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-surface-elevated"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-lg text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
