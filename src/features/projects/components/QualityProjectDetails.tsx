import React, { useState } from 'react';
import { Edit3, MapPinPlus, X } from 'lucide-react';
import { QualityLayout } from '@/components/layout/QualityLayout';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useQuality } from '@/features/quality/state/QualityContext';
import { isReadOnlyRole } from '@/features/quality/roleUi';
import { ProjectStatus } from '@/types/quality';

import { useLanguage } from '@/features/quality/i18n';
function formatDisplayDate(iso: string): string {
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[parseInt(parts[1], 10) - 1] ?? 'Jan'} ${parts[2]}, ${parts[0]}`;
}

export function QualityProjectDetails() {
  const { t } = useLanguage();
  const { state, currentUser, route, navigate, updateProject, createSite } = useQuality();
  const readOnly = isReadOnlyRole(currentUser.role);

  const project =
    state.projects.find((p) => p.id === route.projectId) || state.projects[0];
  const projectSites = state.sites.filter((s) => s.projectId === project.id);

  const [activeTab, setActiveTab] = useState<'overview' | 'sites' | 'info'>('overview');
  const [editOpen, setEditOpen] = useState(false);
  const [addSiteOpen, setAddSiteOpen] = useState(false);

  const [editName, setEditName] = useState(project.name);
  const [editClient, setEditClient] = useState(project.client);
  const [editRep, setEditRep] = useState(project.clientRep);
  const [editStatus, setEditStatus] = useState<ProjectStatus>(project.status);
  const [editDesc, setEditDesc] = useState(project.description);

  const [siteCode, setSiteCode] = useState(`SITE-VN-0${projectSites.length + 1}`);
  const [siteName, setSiteName] = useState('');
  const [siteAddress, setSiteAddress] = useState(project.location);
  const [siteManager, setSiteManager] = useState('Nguyen Van Minh');

  const openEditModal = () => {
    setEditName(project.name);
    setEditClient(project.client);
    setEditRep(project.clientRep);
    setEditStatus(project.status);
    setEditDesc(project.description);
    setEditOpen(true);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProject(project.id, {
      name: editName.trim() || project.name,
      client: editClient.trim() || project.client,
      clientRep: editRep.trim() || project.clientRep,
      status: editStatus,
      description: editDesc.trim() || project.description,
    });
    setEditOpen(false);
  };

  const handleAddSiteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!siteCode.trim() || !siteName.trim()) return;
    createSite({
      code: siteCode.trim().toUpperCase(),
      projectId: project.id,
      name: siteName.trim(),
      address: siteAddress.trim() || project.location,
      manager: siteManager.trim() || 'Nguyen Van Minh',
      status: 'In Progress',
    });
    setAddSiteOpen(false);
    setSiteName('');
    setSiteCode(`SITE-VN-0${projectSites.length + 2}`);
  };

  const getSiteIssueCount = (siteId: string) =>
    state.issues.filter((i) => i.siteId === siteId && i.status !== 'Verified / Closed').length;

  return (
    <QualityLayout
      activeNav="projects"
      breadcrumbs={[
        { label: 'Projects', onClick: () => navigate({ screen: 'projects' }) },
        { label: project.code },
      ]}
      contextBadge={project.name}
      contextIcon="apartment"
    >
      {/* Project Header */}
      <section className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[13px] text-primary px-2 py-0.5 rounded bg-primary-90/50">
              {project.code}
            </span>
            <StatusBadge status={project.status} />
          </div>
          <h1 className="font-headline text-2xl font-semibold text-on-surface mt-1">
            {project.name}
          </h1>
          <p className="text-sm text-on-surface-variant">
            {t("Client:")} {project.client} · {formatDisplayDate(project.startDate)} –{' '}
            {formatDisplayDate(project.endDate)}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!readOnly && <button
            type="button"
            onClick={openEditModal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded border border-outline-variant bg-surface-container-lowest text-on-surface text-sm font-medium hover:bg-surface-container-low whitespace-nowrap"
          >
            <Edit3 className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>{t("Edit Project")}</span>
          </button>}
          {!readOnly && <button
            type="button"
            onClick={() => setAddSiteOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container whitespace-nowrap"
          >
            <MapPinPlus className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>{t("Add Site")}</span>
          </button>}
        </div>
      </section>

      {/* Project Tabs */}
      <div className="w-full">
        <div
          role="tablist"
          aria-label={t("Project details sections")}
          className="flex items-center gap-6 border-b border-outline-variant"
        >
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'overview'}
            onClick={() => setActiveTab('overview')}
            className={`pb-3 border-b-2 text-sm font-medium whitespace-nowrap transition-colors ${
              activeTab === 'overview'
                ? 'border-primary text-primary'
                : 'border-transparent text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {t("Overview")}
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'sites'}
            onClick={() => setActiveTab('sites')}
            className={`pb-3 border-b-2 text-sm font-medium whitespace-nowrap transition-colors ${
              activeTab === 'sites'
                ? 'border-primary text-primary'
                : 'border-transparent text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {t("Sites (")}{projectSites.length})
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'info'}
            onClick={() => setActiveTab('info')}
            className={`pb-3 border-b-2 text-sm font-medium whitespace-nowrap transition-colors ${
              activeTab === 'info'
                ? 'border-primary text-primary'
                : 'border-transparent text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {t("Project Information")}
          </button>
        </div>

        {/* Panel 1: Overview */}
        {activeTab === 'overview' && (
          <div className="pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 flex flex-col gap-4">
              <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-2">
                <h2 className="font-title text-base font-semibold text-on-surface">
                  {t("Project Description")}
                </h2>
                <p className="text-sm text-on-surface-variant leading-relaxed">{t(project.description)}</p>
              </article>

              <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
                <header className="flex items-center justify-between">
                  <h2 className="font-title text-base font-semibold text-on-surface">
                    {t("Associated Sites")}
                  </h2>
                  <button
                    type="button"
                    onClick={() => navigate({ screen: 'sites', projectId: project.id })}
                    className="font-mono text-xs text-primary hover:underline tabular-nums"
                  >
                    {t("Manage")} {projectSites.length} {t("Sites")}
                  </button>
                </header>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {projectSites.map((site) => {
                    const openCount = getSiteIssueCount(site.id);
                    return (
                      <button
                        key={site.id}
                        type="button"
                        onClick={() =>
                          navigate({ screen: 'site-details', projectId: project.id, siteId: site.id })
                        }
                        className="text-left p-4 rounded border border-outline-variant bg-surface/50 hover:border-primary transition-colors flex flex-col gap-1"
                      >
                        <div className="flex items-center justify-between gap-2 w-full">
                          <span className="font-mono text-xs text-primary">{site.code}</span>
                          <span className="text-xs font-semibold text-on-surface-variant">
                            {t(site.status)}
                          </span>
                        </div>
                        <span className="font-title text-[15px] font-semibold text-on-surface">
                          {site.name}
                        </span>
                        <span className="text-[13px] text-on-surface-variant tabular-nums">
                          {t("Mgr:")} {site.manager} · {openCount} {t("active issues")}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </article>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-4">
              <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
                <h2 className="font-title text-base font-semibold text-on-surface">
                  {t("Client & Governance")}
                </h2>
                <dl className="grid grid-cols-1 gap-2 divide-y divide-outline-variant">
                  <div className="pt-1 flex justify-between gap-2">
                    <dt className="text-[13px] text-on-surface-variant">{t("Client")}</dt>
                    <dd className="text-xs font-semibold text-on-surface">{project.client}</dd>
                  </div>
                  <div className="pt-2 flex justify-between gap-2">
                    <dt className="text-[13px] text-on-surface-variant">{t("Client Representative")}</dt>
                    <dd className="text-xs font-semibold text-on-surface">{project.clientRep}</dd>
                  </div>
                  <div className="pt-2 flex justify-between gap-2">
                    <dt className="text-[13px] text-on-surface-variant">{t("Start Date")}</dt>
                    <dd className="font-mono text-xs text-on-surface tabular-nums">
                      {formatDisplayDate(project.startDate)}
                    </dd>
                  </div>
                  <div className="pt-2 flex justify-between gap-2">
                    <dt className="text-[13px] text-on-surface-variant">{t("Target End Date")}</dt>
                    <dd className="font-mono text-xs text-on-surface tabular-nums">
                      {formatDisplayDate(project.endDate)}
                    </dd>
                  </div>
                  <div className="pt-2 flex justify-between gap-2">
                    <dt className="text-[13px] text-on-surface-variant">{t("QA/QC Lead")}</dt>
                    <dd className="text-xs font-semibold text-on-surface">{project.qaLead}</dd>
                  </div>
                </dl>
              </article>
            </div>
          </div>
        )}

        {/* Panel 2: Sites */}
        {activeTab === 'sites' && (
          <div className="pt-6">
            <div className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-outline-variant flex items-center justify-between gap-4">
                <p className="text-sm text-on-surface-variant">
                  {projectSites.length} {t("associated sites registered under")} {project.code}.
                </p>
                <button
                  type="button"
                  onClick={() => navigate({ screen: 'sites', projectId: project.id })}
                  className="px-3 py-1.5 rounded border border-outline-variant text-xs font-semibold text-on-surface hover:bg-surface-container-low"
                >
                  {t("Open Site Management")}
                </button>
              </div>
              <div className="divide-y divide-outline-variant">
                {projectSites.map((site) => (
                  <div
                    key={site.id}
                    className="px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 hover:bg-surface-container-low/40"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-primary">{site.code}</span>
                        <span className="text-sm font-medium text-on-surface">{site.name}</span>
                      </div>
                      <div className="text-[13px] text-on-surface-variant">
                        {site.address} {t("· Manager:")} {site.manager}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={site.status} compact />
                      <button
                        type="button"
                        onClick={() =>
                          navigate({ screen: 'site-details', projectId: project.id, siteId: site.id })
                        }
                        className="px-3 py-1 rounded border border-outline-variant text-xs font-semibold text-on-surface hover:bg-surface-container-low"
                      >
                        {t("View Site")}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Panel 3: Project Information */}
        {activeTab === 'info' && (
          <div className="pt-6">
            <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-3">
              <h2 className="font-title text-base font-semibold text-on-surface">
                {t("Compliance & Inspection Protocol")}
              </h2>
              <p className="text-sm text-on-surface-variant">
                {t("Standard ISO 9001 quality plan and OSHA site safety protocol apply to all")}{' '}
                {project.code} {t("contractors and sub-tier suppliers. All critical safety observations and concrete pour deviations require documented photo evidence and QA/QC director sign-off before closure.")}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Edit Project Modal */}
      {editOpen && (
        <div className="fixed inset-0 z-50 bg-scrim/50 flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-proj-title"
            className="w-full max-w-lg rounded-lg bg-surface-container-lowest border border-outline-variant shadow-xl overflow-hidden"
          >
            <header className="px-6 py-4 border-b border-outline-variant flex items-center justify-between">
              <h2 id="edit-proj-title" className="font-title text-base font-semibold text-on-surface">
                {t("Edit Project —")} {project.code}
              </h2>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                aria-label={t("Close dialog")}
                className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </header>
            <form onSubmit={handleEditSubmit} className="p-6 flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t("Project Name")}</span>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-on-surface">{t("Client")}</span>
                  <input
                    type="text"
                    required
                    value={editClient}
                    onChange={(e) => setEditClient(e.target.value)}
                    className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-on-surface">{t("Status")}</span>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as ProjectStatus)}
                    className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="In Progress">{t("In Progress")}</option>
                    <option value="Pending Review">{t("Pending Review")}</option>
                    <option value="Draft">{t("Draft")}</option>
                    <option value="Verified / Closed">{t("Verified / Closed")}</option>
                  </select>
                </label>
              </div>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t("Client Representative")}</span>
                <input
                  type="text"
                  value={editRep}
                  onChange={(e) => setEditRep(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t("Description")}</span>
                <textarea
                  rows={3}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </label>
              <div className="pt-3 border-t border-outline-variant flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  className="px-4 py-2 rounded border border-outline-variant text-sm font-medium text-on-surface hover:bg-surface-container-low"
                >
                  {t("Cancel")}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container"
                >
                  {t("Save Changes")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Site Modal */}
      {addSiteOpen && (
        <div className="fixed inset-0 z-50 bg-scrim/50 flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-site-proj-title"
            className="w-full max-w-lg rounded-lg bg-surface-container-lowest border border-outline-variant shadow-xl overflow-hidden"
          >
            <header className="px-6 py-4 border-b border-outline-variant flex items-start justify-between">
              <div>
                <h2 id="add-site-proj-title" className="font-title text-base font-semibold text-on-surface">
                  {t("Add Site")}
                </h2>
                <p className="text-[13px] text-on-surface-variant">
                  {t("Project:")} {project.code} — {project.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAddSiteOpen(false)}
                aria-label={t("Close dialog")}
                className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </header>
            <form onSubmit={handleAddSiteSubmit} className="p-6 flex flex-col gap-4">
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
              <div className="pt-3 border-t border-outline-variant flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddSiteOpen(false)}
                  className="px-4 py-2 rounded border border-outline-variant text-sm font-medium text-on-surface hover:bg-surface-container-low"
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
