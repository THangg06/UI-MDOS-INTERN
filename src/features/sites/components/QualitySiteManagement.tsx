import React, { useState } from 'react';
import { MapPinPlus, X } from 'lucide-react';
import { QualityLayout } from '@/components/layout/QualityLayout';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useQuality } from '@/features/quality/state/QualityContext';
import { isReadOnlyRole } from '@/features/quality/roleUi';
import { Site, WorkflowStatus } from '@/types/quality';

import { useLanguage } from '@/features/quality/i18n';
export function QualitySiteManagement() {
  const { t } = useLanguage();
  const { state, currentUser, route, navigate, createSite, updateSite } = useQuality();
  const readOnly = isReadOnlyRole(currentUser.role);

  const selectedProject =
    state.projects.find((p) => p.id === route.projectId) || state.projects[0];

  const [projectFilterId, setProjectFilterId] = useState(selectedProject.id);
  const activeProject =
    state.projects.find((p) => p.id === projectFilterId) || state.projects[0];
  const projectSites = state.sites.filter((s) => s.projectId === activeProject.id);

  const [modalMode, setModalMode] = useState<'add' | 'edit' | null>(null);
  const [editingSite, setEditingSite] = useState<Site | null>(null);
  const [siteCode, setSiteCode] = useState('');
  const [siteName, setSiteName] = useState('');
  const [siteAddress, setSiteAddress] = useState('');
  const [siteManager, setSiteManager] = useState('');
  const [siteStatus, setSiteStatus] = useState<WorkflowStatus>('In Progress');

  const openAddModal = () => {
    setEditingSite(null);
    setModalMode('add');
    setSiteCode(`SITE-HCM-0${projectSites.length + 1}`);
    setSiteName('');
    setSiteAddress(activeProject.location);
    setSiteManager('Nguyen Van Minh');
    setSiteStatus('In Progress');
  };

  const openEditModal = (site: Site) => {
    setEditingSite(site);
    setModalMode('edit');
    setSiteCode(site.code);
    setSiteName(site.name);
    setSiteAddress(site.address);
    setSiteManager(site.manager);
    setSiteStatus(site.status);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!siteCode.trim() || !siteName.trim()) return;
    if (modalMode === 'add') {
      createSite({
        code: siteCode.trim().toUpperCase(),
        projectId: activeProject.id,
        name: siteName.trim(),
        address: siteAddress.trim() || activeProject.location,
        manager: siteManager.trim() || 'Nguyen Van Minh',
        status: siteStatus,
      });
    } else if (modalMode === 'edit' && editingSite) {
      updateSite(editingSite.id, {
        code: siteCode.trim().toUpperCase(),
        name: siteName.trim(),
        address: siteAddress.trim(),
        manager: siteManager.trim(),
        status: siteStatus,
      });
    }
    setModalMode(null);
  };

  return (
    <QualityLayout
      activeNav="sites"
      breadcrumbs={[
        { label: 'Projects', onClick: () => navigate({ screen: 'projects' }) },
        {
          label: activeProject.code,
          onClick: () => navigate({ screen: 'project-details', projectId: activeProject.id }),
        },
        { label: 'Sites' },
      ]}
      contextBadge={activeProject.name}
      contextIcon="apartment"
    >
      {/* Page Header */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl font-semibold text-on-surface">{t("Site Management")}</h1>
          <p className="text-sm text-on-surface-variant mt-1">
            {t("Sites belonging to")} {activeProject.code} — {activeProject.name}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            aria-label={t("Select Project")}
            value={activeProject.id}
            onChange={(e) => setProjectFilterId(e.target.value)}
            className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-[13px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          >
            {state.projects
              .filter((p) => p.status !== 'Archived')
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.code} — {p.name}
                </option>
              ))}
          </select>
          {!readOnly && <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container transition-colors whitespace-nowrap"
          >
            <MapPinPlus className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>{t("Add Site")}</span>
          </button>}
        </div>
      </section>

      {/* Site Table */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface border-b border-outline-variant">
              <tr>
                <th scope="col" className="px-4 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                  {t("Site Code")}
                </th>
                <th scope="col" className="px-4 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                  {t("Site Name")}
                </th>
                <th scope="col" className="px-4 py-3 text-xs font-semibold text-on-surface-variant">
                  {t("Address")}
                </th>
                <th scope="col" className="px-4 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                  {t("Site Manager")}
                </th>
                <th scope="col" className="px-4 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                  {t("Issues")}
                </th>
                <th scope="col" className="px-4 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                  {t("Status")}
                </th>
                <th scope="col" className="px-4 py-3 text-xs font-semibold text-on-surface-variant text-right whitespace-nowrap">
                  {t("Actions")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {projectSites.map((site) => {
                const openIssues = state.issues.filter(
                  (i) => i.siteId === site.id && i.status !== 'Verified / Closed'
                ).length;
                return (
                  <tr key={site.id} className="hover:bg-surface-container-low/50 transition-colors">
                    <td className="px-4 py-3 font-mono text-[13px] text-primary tabular-nums whitespace-nowrap">
                      {site.code}
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-on-surface whitespace-nowrap">
                      {site.name}
                    </td>
                    <td className="px-4 py-3 text-[13px] text-on-surface-variant">{site.address}</td>
                    <td className="px-4 py-3 text-[13px] text-on-surface whitespace-nowrap">
                      {site.manager}
                    </td>
                    <td className="px-4 py-3 font-mono text-[13px] text-on-surface tabular-nums whitespace-nowrap">
                      {openIssues}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <StatusBadge status={site.status} />
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            navigate({
                              screen: 'site-details',
                              projectId: activeProject.id,
                              siteId: site.id,
                            })
                          }
                          className="px-2.5 py-1 rounded border border-outline-variant text-xs font-semibold text-on-surface hover:bg-surface-container-low"
                        >
                          {t("View Site")}
                        </button>
                        {!readOnly && <button
                          type="button"
                          onClick={() => openEditModal(site)}
                          className="px-2.5 py-1 rounded border border-outline-variant text-xs font-semibold text-on-surface hover:bg-surface-container-low"
                        >
                          {t("Edit Site")}
                        </button>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <nav
          aria-label={t("Pagination")}
          className="px-4 py-3 border-t border-outline-variant bg-surface-container-lowest flex items-center justify-between gap-4"
        >
          <span className="text-[13px] text-on-surface-variant tabular-nums">
            {t("Showing")} {projectSites.length === 0 ? 0 : 1}–{projectSites.length} {t("of")}{' '}
            {projectSites.length} {t("sites")}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled
              className="px-2.5 py-1 rounded border border-outline-variant text-xs font-semibold text-on-surface-variant bg-surface cursor-not-allowed"
            >
              {t("Previous")}
            </button>
            <button type="button" className="px-2.5 py-1 rounded bg-primary text-on-primary font-mono text-xs">
              1
            </button>
            <button
              type="button"
              disabled
              className="px-2.5 py-1 rounded border border-outline-variant text-xs font-semibold text-on-surface-variant bg-surface cursor-not-allowed"
            >
              {t("Next")}
            </button>
          </div>
        </nav>
      </section>

      {/* Add / Edit Site Modal */}
      {modalMode && (
        <div className="fixed inset-0 z-50 bg-scrim/50 flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="site-modal-title"
            className="w-full max-w-lg rounded-lg bg-surface-container-lowest border border-outline-variant shadow-xl overflow-hidden"
          >
            <header className="px-6 py-4 border-b border-outline-variant flex items-start justify-between gap-4">
              <div>
                <h2 id="site-modal-title" className="font-title text-base font-semibold text-on-surface">
                  {modalMode === 'add' ? t('Add Site') : `Edit Site — ${editingSite?.code}`}
                </h2>
                <p className="text-[13px] text-on-surface-variant">
                  {t("Project:")} {activeProject.code} — {activeProject.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                aria-label={t("Close dialog")}
                className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </header>
            <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-on-surface">{t("Site Code")}</span>
                  <input
                    type="text"
                    required
                    value={siteCode}
                    onChange={(e) => setSiteCode(e.target.value)}
                    className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-mono text-[13px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </label>
                <label className="flex flex-col gap-1.5 sm:col-span-2">
                  <span className="text-xs font-semibold text-on-surface">{t("Site Name")}</span>
                  <input
                    type="text"
                    required
                    value={siteName}
                    onChange={(e) => setSiteName(e.target.value)}
                    placeholder={t("e.g., Tower S11 — Lot A5")}
                    className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t("Address")}</span>
                <input
                  type="text"
                  required
                  value={siteAddress}
                  onChange={(e) => setSiteAddress(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-on-surface">{t("Site Manager")}</span>
                  <input
                    type="text"
                    required
                    value={siteManager}
                    onChange={(e) => setSiteManager(e.target.value)}
                    className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-on-surface">{t("Status")}</span>
                  <select
                    value={siteStatus}
                    onChange={(e) => setSiteStatus(e.target.value as WorkflowStatus)}
                    className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="In Progress">{t("In Progress")}</option>
                    <option value="Pending Review">{t("Pending Review")}</option>
                    <option value="Resolved">{t("Resolved")}</option>
                    <option value="Verified / Closed">{t("Verified / Closed")}</option>
                  </select>
                </label>
              </div>
              <div className="pt-3 border-t border-outline-variant flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="px-4 py-2 rounded border border-outline-variant bg-surface-container-lowest text-sm font-medium text-on-surface hover:bg-surface-container-low"
                >
                  {t("Cancel")}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container"
                >
                  {t("Save Site")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </QualityLayout>
  );
}
