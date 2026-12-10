import React, { useState } from 'react';
import { useOperations } from '@/features/operations/state/OperationsContext';
import { AccountStatus, ProjectScope, UserRole } from '@/types/operations';

import { useLanguage } from '@/features/quality/i18n';
export function OperationsUserForm() {
  const { t } = useLanguage();
  const { users, projects, editingUserId, saveUser, navigate } = useOperations();

  const existingUser = editingUserId ? users.find((u) => u.id === editingUserId) : null;

  const [fullName, setFullName] = useState(existingUser?.fullName || '');
  const [email, setEmail] = useState(existingUser?.email || '');
  const [role, setRole] = useState<UserRole>(existingUser?.role || 'QA/QC Engineer');
  const [status, setStatus] = useState<AccountStatus>(existingUser?.status || 'Active');
  const [scopes, setScopes] = useState<ProjectScope[]>(
    existingUser?.scopes ||
      (projects[0]?.sites[0]
        ? [{ projectId: projects[0].id, siteIds: [projects[0].sites[0].id] }]
        : [])
  );

  const isProjectSelected = (projectId: string) =>
    scopes.some((s) => s.projectId === projectId);

  const isSiteSelected = (projectId: string, siteId: string) =>
    scopes.some((s) => s.projectId === projectId && s.siteIds.includes(siteId));

  const toggleProject = (projectId: string) => {
    const project = projects.find((p) => p.id === projectId);
    if (!project) return;
    setScopes((prev) => {
      if (prev.some((s) => s.projectId === projectId)) {
        return prev.filter((s) => s.projectId !== projectId);
      }
      return [...prev, { projectId, siteIds: project.sites.map((st) => st.id) }];
    });
  };

  const toggleSite = (projectId: string, siteId: string) => {
    setScopes((prev) => {
      const existing = prev.find((s) => s.projectId === projectId);
      if (!existing) {
        return [...prev, { projectId, siteIds: [siteId] }];
      }
      const hasSite = existing.siteIds.includes(siteId);
      const nextSiteIds = hasSite
        ? existing.siteIds.filter((id) => id !== siteId)
        : [...existing.siteIds, siteId];
      if (nextSiteIds.length === 0) {
        return prev.filter((s) => s.projectId !== projectId);
      }
      return prev.map((s) => (s.projectId === projectId ? { ...s, siteIds: nextSiteIds } : s));
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) return;
    saveUser({
      id: existingUser?.id,
      fullName: fullName.trim(),
      email: email.trim(),
      role,
      status,
      allProjectsReadOnly: role === 'Director' && scopes.length === projects.length,
      scopes,
    });
  };

  return (
    <main className="flex-1 p-4 lg:p-6 max-w-4xl w-full mx-auto flex flex-col gap-6">
      <section>
        <h1 className="font-headline text-[24px] leading-[32px] font-semibold tracking-[-0.25px] text-on-surface">
          {existingUser ? t('Edit User Access') : t('Create User Account')}
        </h1>
        <p className="font-body text-[14px] leading-[20px] text-on-surface-variant mt-1 text-balance">
          {t("Configure user role and explicit project-to-site access scope.")}
        </p>
      </section>

      <form
        onSubmit={handleSubmit}
        className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-6"
      >
        {/* Account Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="full-name"
              className="font-label text-[12px] font-semibold text-on-surface"
            >
              {t("Full Name")}
            </label>
            <input
              id="full-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={t("e.g., Elena Vance")}
              className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-[14px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="font-label text-[12px] font-semibold text-on-surface">
              {t("Email")}
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("name@cqms.vn")}
              className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-[14px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="role" className="font-label text-[12px] font-semibold text-on-surface">
              {t("Role")}
            </label>
            <select
              id="role"
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-[14px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
                            <option value="Technical Officer">{t("Technical Officer")}</option>
              <option value="QA/QC Engineer">{t("QA/QC Engineer")}</option>
              <option value="Site Manager">{t("Site Manager")}</option>
              <option value="Director">{t("Director")}</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="account-status"
              className="font-label text-[12px] font-semibold text-on-surface"
            >
              {t("Account Status")}
            </label>
            <select
              id="account-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as AccountStatus)}
              className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-[14px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="Active">{t("Active")}</option>
              <option value="Inactive">{t("Inactive")}</option>
              <option value="Suspended">{t("Suspended")}</option>
            </select>
          </div>
        </div>

        {/* Clear Project & Site Access Scope */}
        <section
          aria-label={t("Project and Site Access Scope")}
          className="flex flex-col gap-4 pt-4 border-t border-outline-variant"
        >
          <div>
            <h2 className="font-title text-[16px] leading-[24px] font-semibold text-on-surface">
              {t("Project & Site Access Scope")}
            </h2>
            <p className="font-body text-[13px] text-on-surface-variant">
              {t("Users can only view and act on issues, NCRs, and evidence within their assigned projects and sites.")}
            </p>
          </div>

          {projects.map((proj) => {
            const granted = isProjectSelected(proj.id);
            return (
              <div
                key={proj.id}
                className="border border-outline-variant rounded-md p-4 bg-surface/40 flex flex-col gap-2"
              >
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={granted}
                      onChange={() => toggleProject(proj.id)}
                      className="rounded text-primary focus:ring-primary"
                    />
                    <span className="font-label text-[14px] font-medium text-on-surface">
                      {proj.code} · {proj.name}
                    </span>
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded font-label text-[11px] font-medium whitespace-nowrap ${
                      granted
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-surface-variant text-on-surface-variant'
                    }`}
                  >
                    {granted ? t('Project Access Granted') : t('No Access')}
                  </span>
                </label>

                <div className="pl-6 grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {proj.sites.map((site) => {
                    const siteChecked = isSiteSelected(proj.id, site.id);
                    return (
                      <label
                        key={site.id}
                        className={`flex items-center gap-2 p-2.5 rounded border bg-surface-container-lowest cursor-pointer ${
                          siteChecked ? 'border-primary/40' : 'border-outline-variant'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={siteChecked}
                          onChange={() => toggleSite(proj.id, site.id)}
                          className="rounded text-primary focus:ring-primary"
                        />
                        <span
                          className={`font-body text-[13px] ${
                            siteChecked ? 'text-on-surface' : 'text-on-surface-variant'
                          }`}
                        >
                          {site.code} · {site.name}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </section>

        {/* Form Actions */}
        <div className="pt-4 border-t border-outline-variant flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => navigate('users')}
            className="px-4 py-2 rounded border border-outline bg-surface-container-lowest text-on-surface font-label text-[14px] font-medium hover:bg-surface"
          >
            {t("Cancel")}
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded bg-secondary text-on-secondary font-label text-[14px] font-medium hover:opacity-95 shadow-sm"
          >
            {t("Save")}
          </button>
        </div>
      </form>
    </main>
  );
}
