import { useLanguage } from '@/features/quality/i18n';
import React, { useMemo, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { QualityLayout } from '@/components/layout/QualityLayout';
import { useQuality } from '@/features/quality/state/QualityContext';
import { UserAccount } from '@/types/quality';

const ROLES: UserAccount['role'][] = ['Technical Officer', 'QA/QC Engineer', 'Site Manager', 'Director'];

export function QualityUserManagement() {
  const { t } = useLanguage();
  const { state, currentUser, addUser, toggleUserStatus } = useQuality();

  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserAccount['role']>('QA/QC Engineer');
  const [assignedProject, setAssignedProject] = useState('PRJ-VN-01 — Vinhomes Grand Park');

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.users.filter((u) => {
      if (
        q &&
        !u.name.toLowerCase().includes(q) &&
        !u.email.toLowerCase().includes(q) &&
        !u.assignedProject.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      return true;
    });
  }, [state.users, query, roleFilter]);

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    addUser({
      name: name.trim(),
      email: email.trim(),
      role,
      assignedProject,
      status: 'Active',
    });
    setModalOpen(false);
    setName('');
    setEmail('');
  };

  return (
    <QualityLayout
      activeNav="users"
      breadcrumbs={[{ label: 'Administration' }, { label: 'User Management' }]}
      contextBadge={`${state.users.filter((u) => u.status === 'Active').length} Active Users`}
      contextIcon="apartment"
    >
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl font-semibold text-on-surface">
            {t("User Management")}
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">
            {t("Manage technical officers, QA/QC engineers, site managers, and management access.")}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container whitespace-nowrap shrink-0"
        >
          <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
          <span>{t("Add User")}</span>
        </button>
      </section>

      {/* Filter Bar */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-sm flex flex-wrap gap-3 items-end">
        <label className="flex flex-col gap-1 flex-1 min-w-[220px]">
          <span className="text-[11px] font-medium text-on-surface-variant">{t("Search Directory")}</span>
          <div className="relative flex items-center">
            <Search
              className="w-4 h-4 text-outline absolute left-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("Name, email, or assigned project...")}
              className="w-full rounded border border-outline-variant bg-surface-container-lowest pl-9 pr-3 py-1.5 text-[13px] text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </label>

        <label className="flex flex-col gap-1 min-w-[180px]">
          <span className="text-[11px] font-medium text-on-surface-variant">{t("Role")}</span>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded border border-outline-variant bg-surface-container-lowest px-2.5 py-1.5 text-[13px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="all">{t("All Roles")}</option>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {t(r)}
              </option>
            ))}
          </select>
        </label>
      </section>

      {/* User Directory Table */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface border-b border-outline-variant">
              <tr>
                <th className="px-4 py-3 text-xs font-semibold text-on-surface-variant">{t("User")}</th>
                <th className="px-4 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                  {t("Role")}
                </th>
                <th className="px-4 py-3 text-xs font-semibold text-on-surface-variant">
                  {t("Assigned Project")}
                </th>
                <th className="px-4 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                  {t("Last Active")}
                </th>
                <th className="px-4 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                  {t("Status")}
                </th>
                <th className="px-4 py-3 text-xs font-semibold text-on-surface-variant text-right whitespace-nowrap">
                  {t("Access")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filteredUsers.map((u) => {
                const isSelf = u.id === currentUser.id;
                return (
                  <tr key={u.id} className="hover:bg-surface-container-low/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center text-xs font-semibold shrink-0">
                          {u.initials}
                        </span>
                        <div>
                          <div className="text-[13px] font-medium text-on-surface">{u.name}</div>
                          <div className="text-xs text-on-surface-variant">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[13px] text-on-surface whitespace-nowrap">
                      {t(u.role)}
                    </td>
                    <td className="px-4 py-3 text-[13px] text-on-surface-variant">
                      {u.assignedProject}
                    </td>
                    <td className="px-4 py-3 text-xs font-mono text-on-surface-variant whitespace-nowrap">
                      {u.lastActive}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold ${
                          u.status === 'Active'
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-surface-variant text-on-surface-variant'
                        }`}
                      >
                        {t(u.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      {isSelf ? (
                        <span className="text-xs text-on-surface-variant">{t("Current Session")}</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => toggleUserStatus(u.id)}
                          className="px-2.5 py-1 rounded border border-outline-variant text-xs font-semibold text-on-surface hover:bg-surface-container-low"
                        >
                          {u.status === 'Active' ? t('Deactivate') : t('Activate')}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add User Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-scrim/50 flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-user-title"
            className="w-full max-w-md rounded-lg bg-surface-container-lowest border border-outline-variant shadow-xl overflow-hidden"
          >
            <header className="px-6 py-4 border-b border-outline-variant flex items-center justify-between">
              <h2 id="add-user-title" className="font-title text-base font-semibold text-on-surface">
                {t("Add Workspace User")}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label={t("Close dialog")}
                className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </header>
            <form onSubmit={handleAddUser} className="p-6 flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t("Full Name")}</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t("e.g., Doan Minh Khang")}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t("Enterprise Email")}</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t("khang.doan@cqms.vn")}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t("Role")}</span>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserAccount['role'])}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {t(r)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t("Assigned Project")}</span>
                <select
                  value={assignedProject}
                  onChange={(e) => setAssignedProject(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="All Authorized Projects">{t("All Authorized Projects")}</option>
                  {state.projects.map((p) => (
                    <option key={p.id} value={`${p.code} — ${p.name.split('—')[0].trim()}`}>
                      {p.code} — {p.name.split('—')[0].trim()}
                    </option>
                  ))}
                </select>
              </label>
              <div className="pt-3 border-t border-outline-variant flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded border border-outline-variant text-sm font-medium text-on-surface hover:bg-surface-container-low"
                >
                  {t("Cancel")}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container"
                >
                  {t("Create User")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </QualityLayout>
  );
}
