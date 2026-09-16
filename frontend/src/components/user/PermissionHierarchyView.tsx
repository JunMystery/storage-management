import React, { useState, useMemo } from 'react';
import { Layers, Lock, Search } from 'lucide-react';
import { PermissionGroup } from '../../types';
import { useI18n } from '../../i18n/useI18n';

interface PermissionHierarchyViewProps {
  catalog: PermissionGroup[];
  hasRolePermission: (role: string, permId: string) => boolean;
}

const ROLES = ['admin', 'manager', 'operator', 'viewer'] as const;

const GUARDRAIL_MAP: Record<string, string[]> = {
  'audits:conduct': ['Chỉ thực hiện trên phiếu được gán (Assignee Guard)', 'Hỗ trợ lưu tạm phiên đếm dở dang'],
  'audits:reconcile': ['Khóa quyền chỉnh sửa số liệu của nhân viên', 'Tự động tính chênh lệch so với sổ sách'],
  'audits:finalize': ['Tự động ghi Double-entry Movement Ledger', 'Không thể hoàn tác sau khi phê duyệt chốt'],
  'audits:delete': ['Chỉ cấp cho Quản trị viên hệ thống'],
  'inventory:view_cost': ['Dữ liệu tài chính nhạy cảm', 'Che mờ (Masking) với vai trò kỹ thuật viên'],
  'inventory:adjust': ['Giới hạn tự điều chỉnh tối đa ±50 pcs/lần', 'Vượt định mức chuyển duyệt cấp 2'],
  'assets:mount': ['Kiểm tra xung đột chiếm dụng slot U', 'Kiểm tra tải điện PDU tủ rack'],
  'assets:delete': ['Thiết bị không được có ràng buộc đơn hàng hoặc kiểm kê'],
  'procurement:approve': ['Hạn mức phê duyệt tối đa $50,000/lần'],
  'users:permissions': ['Chỉ Super Administrator'],
};

export const PermissionHierarchyView: React.FC<PermissionHierarchyViewProps> = ({
  catalog,
  hasRolePermission,
}) => {
  const { t } = useI18n();
  const [activeDomainId, setActiveDomainId] = useState<string>(catalog[0]?.domain || 'audits');
  const [activeActionId, setActiveActionId] = useState<string>('audits:conduct');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const allPermissions = useMemo(
    () => catalog.flatMap((g) => g.permissions.map((p) => ({ ...p, domain: g.domain, domainLabel: g.label }))),
    [catalog]
  );

  const activeGroup = useMemo(
    () => catalog.find((g) => g.domain === activeDomainId) || catalog[0],
    [catalog, activeDomainId]
  );

  const activeAction = useMemo(
    () => allPermissions.find((p) => p.id === activeActionId) || activeGroup?.permissions[0],
    [allPermissions, activeActionId, activeGroup]
  );

  const filteredGroups = useMemo(() => {
    if (!searchQuery.trim()) return catalog;
    const q = searchQuery.toLowerCase();
    return catalog.filter(
      (g) =>
        g.label.toLowerCase().includes(q) ||
        g.permissions.some((p) => p.id.toLowerCase().includes(q) || p.label.toLowerCase().includes(q))
    );
  }, [catalog, searchQuery]);

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface border border-border rounded-xl p-3 shadow-sm text-xs">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder={t('common.search')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface-elevated border border-border rounded-lg pl-8 pr-3 py-1.5 text-xs text-foreground placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>
        <div className="flex items-center space-x-2 text-slate-400 font-mono text-[11px]">
          <Layers className="w-3.5 h-3.5 text-emerald-400" />
          <span>{allPermissions.length} {t('users.customPermissionsCount')}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
        {/* Column 1: Domain */}
        <div className="p-3 rounded-xl bg-surface border border-border space-y-2">
          <div className="flex items-center justify-between border-b border-border/60 pb-2">
            <span className="font-bold text-foreground uppercase tracking-wider text-[11px]">{t('users.domainLevel')}</span>
            <span className="font-mono text-emerald-400 text-[10px]">{filteredGroups.length}</span>
          </div>
          <div className="space-y-1.5 max-h-[460px] overflow-y-auto pr-1">
            {filteredGroups.map((g) => {
              const isSelected = g.domain === activeDomainId;
              return (
                <div
                  key={g.domain}
                  onClick={() => {
                    setActiveDomainId(g.domain);
                    if (g.permissions[0]) setActiveActionId(g.permissions[0].id);
                  }}
                  className={`p-2.5 rounded-lg border cursor-pointer transition flex items-center justify-between ${
                    isSelected
                      ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400'
                      : 'bg-surface-elevated/40 border-border hover:border-slate-600 text-slate-300'
                  }`}
                >
                  <span className="font-semibold truncate pr-1">{g.label}</span>
                  <span className="font-mono text-[10px] text-slate-400 shrink-0">{g.permissions.length}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Column 2: Target Resource */}
        <div className="p-3 rounded-xl bg-surface border border-border space-y-2">
          <div className="flex items-center justify-between border-b border-border/60 pb-2">
            <span className="font-bold text-foreground uppercase tracking-wider text-[11px]">{t('users.resourceLevel')}</span>
            <span className="font-mono text-sky-400 text-[10px]">{activeGroup?.domain}</span>
          </div>
          <div className="p-3 rounded-lg bg-surface-elevated/40 border border-border space-y-2 text-xs">
            <div className="font-bold text-foreground text-sm">{activeGroup?.label}</div>
            <p className="text-slate-400 text-[11px] leading-relaxed">{activeGroup?.description}</p>
            <div className="pt-2 border-t border-border/50 text-[11px] text-slate-400 flex items-center justify-between">
              <span>{t('users.permissions')}:</span>
              <span className="font-mono text-emerald-400 font-bold">{activeGroup?.permissions.length}</span>
            </div>
          </div>
        </div>

        {/* Column 3: Action Verbs */}
        <div className="p-3 rounded-xl bg-surface border border-border space-y-2">
          <div className="flex items-center justify-between border-b border-border/60 pb-2">
            <span className="font-bold text-foreground uppercase tracking-wider text-[11px]">{t('users.actionLevel')}</span>
            <span className="font-mono text-emerald-400 text-[10px]">{activeGroup?.permissions.length} verbs</span>
          </div>
          <div className="space-y-1.5 max-h-[460px] overflow-y-auto pr-1">
            {activeGroup?.permissions.map((p) => {
              const isSelected = p.id === activeActionId;
              return (
                <div
                  key={p.id}
                  onClick={() => setActiveActionId(p.id)}
                  className={`p-2 rounded-lg border cursor-pointer transition space-y-1 ${
                    isSelected
                      ? 'ring-2 ring-sky-400 bg-surface-elevated border-sky-400'
                      : 'bg-surface-elevated/40 border-border hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono font-semibold text-foreground text-[11px] truncate">{p.id}</span>
                    {p.is_dangerous && (
                      <span className="text-rose-400 text-[9px] font-bold" title={t('users.dangerousAction')}>⚠️</span>
                    )}
                  </div>
                  <div className="flex items-center space-x-1.5 pt-1">
                    {ROLES.map((r) => {
                      const allowed = hasRolePermission(r, p.id);
                      return (
                        <span
                          key={r}
                          className={`px-1 py-0.2 rounded text-[9px] uppercase font-bold ${
                            allowed ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-500'
                          }`}
                        >
                          {r.slice(0, 3)}
                        </span>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Column 4: Guardrails & ABAC */}
        <div className="p-3 rounded-xl bg-surface border border-border space-y-3">
          <div className="flex items-center justify-between border-b border-border/60 pb-2">
            <span className="font-bold text-foreground uppercase tracking-wider text-[11px]">{t('users.guardrailLevel')}</span>
            <span className="px-1.5 py-0.2 rounded text-[9px] font-bold font-mono bg-purple-500/10 text-purple-400 border border-purple-500/30">
              ABAC
            </span>
          </div>

          {activeAction && (
            <div className="space-y-3">
              <div className="p-3 rounded-lg bg-surface-elevated border border-border space-y-1">
                <div className="font-mono font-bold text-foreground text-xs">{activeAction.id}</div>
                <p className="text-[11px] text-slate-400">{activeAction.description || activeAction.label}</p>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider flex items-center space-x-1">
                  <Lock className="w-3 h-3 text-purple-400" />
                  <span>{t('users.abacConditions')}</span>
                </div>
                <div className="space-y-1">
                  {(GUARDRAIL_MAP[activeAction.id] || ['Áp dụng chính sách kiểm soát mặc định của phân hệ']).map((g, i) => (
                    <div key={i} className="p-2 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-300 text-[11px] flex items-start space-x-1.5">
                      <span className="text-purple-400 font-bold">•</span>
                      <span>{g}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">{t('users.jwtClaimsPreview')}</span>
                <pre className="p-2 rounded-lg bg-surface-elevated border border-border font-mono text-[10px] text-emerald-400 overflow-x-auto">
{JSON.stringify({ perms: [activeAction.id] }, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
