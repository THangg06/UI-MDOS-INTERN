import { useMemo, useState } from 'react';
import { useOperations } from '@/features/operations/state/OperationsContext';
import { CqmsUser } from '@/types/operations';

import { useLanguage } from '@/features/quality/i18n';
export function OperationsUserManagement() {
  const { t } = useLanguage();
  const { users, projects, navigate } = useOperations();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All Roles');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [scopeFilter, setScopeFilter] = useState('ALL');

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (
        search &&
        !u.fullName.toLowerCase().includes(search.toLowerCase()) &&
        !u.email.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      if (roleFilter !== 'All Roles' && u.role !== roleFilter) return false;
      if (statusFilter !== 'All Statuses' && u.status !== statusFilter) return false;
      if (scopeFilter !== 'ALL') {
        const hasProject = u.scopes.some((s) => s.projectId === scopeFilter);
        if (!hasProject && !u.allProjectsReadOnly) return false;
      }
      return true;
    });
  }, [users, search, roleFilter, statusFilter, scopeFilter]);

  const formatScope = (user: CqmsUser) => {
    if (user.allProjectsReadOnly) return 'All Projects (Read-Only)';
    if (!user.scopes.length) return 'No Assigned Scope';
    return user.scopes
      .map((s) => {
        const proj = projects.find((p) => p.id === s.projectId);
        if (!proj) return '';
        const siteNames = s.siteIds
          .map((sid) => proj.sites.find((st) => st.id === sid)?.name)
          .filter(Boolean);
        return siteNames.length > 0 ? `${proj.code} (${siteNames.join(', ')})` : proj.code;
      })
      .filter(Boolean)
      .join(' · ');
  };

  const roleBadgeClass = (role: CqmsUser['role']) => {
    switch (role) {
      case 'QA/QC Engineer':
        return 'bg-info-container text-on-info-container';
      case 'Site Manager':
        return 'bg-primary-90 text-primary-10';
      case 'Director':
        return 'bg-assigned-container text-on-assigned-container';
      default:
        return 'bg-surface-variant text-on-surface-variant';
    }
  };

  const statusBadgeClass = (status: CqmsUser['status']) => {
    switch (status) {
      case 'Active':
        return 'bg-success-container text-on-success-container';
      case 'Suspended':
        return 'bg-error-container text-on-error-container';
      default:
        return 'bg-surface-variant text-on-surface-variant';
    }
  };

  return (
    <main className="flex-1 p-4 lg:p-6 flex flex-col gap-6">
      {/* Page Header & Sub-navigation Tabs */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-headline text-[24px] leading-[32px] font-semibold tracking-[-0.25px] text-on-surface">
            {t("User Management")}
          </h1>
          <p className="font-body text-[14px] leading-[20px] text-on-surface-variant mt-1 text-balance">
            {t("Manage system users and access.")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigate('roles')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-outline bg-surface-container-lowest text-on-surface font-label text-[14px] font-medium hover:bg-surface whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {t("admin_panel_settings")}
            </span>
            <span>{t("Role Matrix")}</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('user-form', { editingUserId: null })}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-secondary text-on-secondary font-label text-[14px] font-medium hover:opacity-95 shadow-sm whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {t("person_add")}
            </span>
            <span>{t("Add User")}</span>
          </button>
        </div>
      </section>

      {/* Filters */}
      <section
        aria-label={t("User Filters")}
        className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="flex flex-col gap-1">
          <label
            htmlFor="user-search"
            className="font-label text-[11px] font-medium text-on-surface-variant"
          >
            {t("Search")}
          </label>
          <input
            id="user-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("Search by name or email...")}
            className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-[13px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="user-role"
            className="font-label text-[11px] font-medium text-on-surface-variant"
          >
            {t("Role")}
          </label>
          <select
            id="user-role"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-[13px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option>{t("All Roles")}</option>
            <option>{t("Technical Officer")}</option>
            <option>{t("QA/QC Engineer")}</option>
            <option>{t("Site Manager")}</option>
            <option>{t("Director")}</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="user-status"
            className="font-label text-[11px] font-medium text-on-surface-variant"
          >
            {t("Status")}
          </label>
          <select
            id="user-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-[13px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option>{t("All Statuses")}</option>
            <option>{t("Active")}</option>
            <option>{t("Inactive")}</option>
            <option>{t("Suspended")}</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="user-scope"
            className="font-label text-[11px] font-medium text-on-surface-variant"
          >
            {t("Project / Site Scope")}
          </label>
          <select
            id="user-scope"
            value={scopeFilter}
            onChange={(e) => setScopeFilter(e.target.value)}
            className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-[13px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="ALL">{t("All Projects & Sites")}</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.code} · {p.name.split(' — ')[0]}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Users Table */}
      <section
        aria-label={t("User Directory")}
        className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface border-b border-outline-variant">
                <th
                  scope="col"
                  className="px-4 py-3 font-label text-[12px] font-semibold text-on-surface-variant whitespace-nowrap"
                >
                  {t("Full Name")}
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 font-label text-[12px] font-semibold text-on-surface-variant whitespace-nowrap"
                >
                  {t("Email")}
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 font-label text-[12px] font-semibold text-on-surface-variant whitespace-nowrap"
                >
                  {t("Role")}
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 font-label text-[12px] font-semibold text-on-surface-variant whitespace-nowrap"
                >
                  {t("Assigned Project / Site")}
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 font-label text-[12px] font-semibold text-on-surface-variant whitespace-nowrap"
                >
                  {t("Account Status")}
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 font-label text-[12px] font-semibold text-on-surface-variant whitespace-nowrap"
                >
                  {t("Created Date")}
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 font-label text-[12px] font-semibold text-on-surface-variant text-right whitespace-nowrap"
                >
                  {t("Actions")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center font-body text-[13px] text-on-surface-variant"
                  >
                    {t("No users match the selected filters.")}
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-surface/60">
                    <td className="px-4 py-3.5 font-label text-[12px] font-semibold text-on-surface whitespace-nowrap">
                      {user.fullName}
                    </td>
                    <td className="px-4 py-3.5 font-body text-[13px] text-on-surface-variant whitespace-nowrap">
                      {user.email}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-label text-[11px] font-medium ${roleBadgeClass(
                          user.role
                        )}`}
                      >
                        {t(user.role)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-body text-[13px] text-on-surface whitespace-nowrap">
                      {formatScope(user)}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-label text-[11px] font-medium ${statusBadgeClass(
                          user.status
                        )}`}
                      >
                        {t(user.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[12px] font-medium text-on-surface-variant tabular-nums whitespace-nowrap">
                      {user.createdDate}
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => navigate('user-form', { editingUserId: user.id })}
                        className="font-label text-[12px] font-semibold text-primary hover:underline"
                      >
                        {t("Edit")}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
