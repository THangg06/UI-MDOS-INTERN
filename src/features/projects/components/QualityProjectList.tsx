import React, { useMemo, useState } from 'react';
import { AlertTriangle, Building2, Plus, RefreshCw, Search, Trash2, X } from 'lucide-react';
import { QualityLayout } from '@/components/layout/QualityLayout';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useQuality } from '@/features/quality/state/QualityContext';
import { isReadOnlyRole } from '@/features/quality/roleUi';
import { Project, ProjectStatus } from '@/types/quality';

import { useLanguage } from '@/features/quality/i18n';
function formatDisplayDate(iso: string): string {
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[parseInt(parts[1], 10) - 1] ?? 'Jan'} ${parts[2]}, ${parts[0]}`;
}

export function QualityProjectList() {
  const { t } = useLanguage();
  const { state, currentUser, navigate, createProject, archiveProject } = useQuality();
  const readOnly = isReadOnlyRole(currentUser.role);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [archiveTarget, setArchiveTarget] = useState<Project | null>(null);

  const [newCode, setNewCode] = useState('PRJ-VN-06');
  const [newName, setNewName] = useState('');
  const [newLocation, setNewLocation] = useState('Da Nang, Vietnam');
  const [newClient, setNewClient] = useState('');
  const [newStart, setNewStart] = useState('2026-01-10');
  const [newEnd, setNewEnd] = useState('2027-06-30');
  const [newDesc, setNewDesc] = useState('');

  const visibleProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.projects.filter((p) => {
      if (p.status === 'Archived') return false;
      const matchesQ =
        !q ||
        p.code.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.client.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
      const matchesDate =
        dateFilter === 'all' ||
        (dateFilter === '2025' && p.startDate.startsWith('2025')) ||
        (dateFilter === '2026' && p.endDate.startsWith('2026'));
      return matchesQ && matchesStatus && matchesDate;
    });
  }, [state.projects, searchQuery, statusFilter, dateFilter]);

  const handleRefresh = () => {
    setIsLoading(true);
    window.setTimeout(() => setIsLoading(false), 450);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim() || !newName.trim() || !newClient.trim()) return;
    createProject({
      code: newCode.trim().toUpperCase(),
      name: newName.trim(),
      location: newLocation.trim() || 'Vietnam',
      client: newClient.trim(),
      clientRep: 'Project Representative',
      qaLead: 'Elena Vance',
      startDate: newStart,
      endDate: newEnd,
      status: 'In Progress' as ProjectStatus,
      description:
        newDesc.trim() ||
        'Construction quality and safety governance package managed under ISO 9001 and OSHA compliance protocols.',
    });
    setCreateOpen(false);
    setNewCode(`PRJ-VN-0${state.projects.length + 2}`);
    setNewName('');
    setNewClient('');
    setNewDesc('');
  };

  return (
    <QualityLayout
      activeNav="projects"
      breadcrumbs={[{ label: 'Workspace' }, { label: 'Projects' }]}
      contextBadge={`Vietnam Portfolio · ${visibleProjects.length} Projects`}
      contextIcon="apartment"
    >
      {/* Page Header */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl font-semibold text-on-surface">{t("Projects")}</h1>
          <p className="text-sm text-on-surface-variant mt-1">{t("Manage construction projects")}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleRefresh}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded border border-outline-variant bg-surface-container-lowest text-on-surface text-sm font-medium hover:bg-surface-container-low whitespace-nowrap"
          >
            <RefreshCw className={`w-[18px] h-[18px] ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{t("Refresh")}</span>
          </button>
          {!readOnly && <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container transition-colors whitespace-nowrap"
          >
            <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>{t("Create Project")}</span>
          </button>}
        </div>
      </section>

      {/* Filter Bar */}
      <section
        aria-label={t("Project Filters")}
        className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-sm flex flex-wrap items-end gap-4"
      >
        <label className="flex flex-col gap-1 flex-1 min-w-[220px]">
          <span className="text-[11px] font-medium text-on-surface-variant">{t("Search")}</span>
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-outline absolute left-3 pointer-events-none" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("Search by project name or code...")}
              className="w-full rounded border border-outline-variant bg-surface-container-lowest pl-9 pr-3 py-1.5 text-[13px] text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </label>

        <label className="flex flex-col gap-1 w-48">
          <span className="text-[11px] font-medium text-on-surface-variant">{t("Project Status")}</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-1.5 text-[13px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="all">{t("All Statuses")}</option>
            <option value="In Progress">{t("In Progress")}</option>
            <option value="Pending Review">{t("Pending Review")}</option>
            <option value="Draft">{t("Draft")}</option>
            <option value="Verified / Closed">{t("Verified / Closed")}</option>
          </select>
        </label>

        <label className="flex flex-col gap-1 w-48">
          <span className="text-[11px] font-medium text-on-surface-variant">{t("Date Range")}</span>
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-1.5 text-[13px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="all">{t("All Dates (2024–2027)")}</option>
            <option value="2025">{t("Started in 2025")}</option>
            <option value="2026">{t("Ending in 2026")}</option>
          </select>
        </label>
      </section>

      {/* Loading Skeleton or Table */}
      {isLoading ? (
        <div
          aria-busy="true"
          className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 flex flex-col gap-3"
        >
          <div className="h-5 w-48 rounded bg-surface-variant" />
          <div className="h-12 w-full rounded bg-surface-variant" />
          <div className="h-12 w-full rounded bg-surface-variant" />
          <div className="h-12 w-full rounded bg-surface-variant" />
        </div>
      ) : (
        <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden">
          {visibleProjects.length === 0 ? (
            <div className="p-8 text-center flex flex-col items-center gap-2">
              <Building2 className="w-8 h-8 text-outline" aria-hidden="true" />
              <h2 className="font-title text-base font-semibold text-on-surface">
                {t("No projects match your filters")}
              </h2>
              <p className="text-[13px] text-on-surface-variant max-w-sm">
                {t("Adjust your search keyword or status filter to view authorized construction projects.")}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                  setDateFilter('all');
                }}
                className="mt-2 px-4 py-1.5 rounded border border-outline-variant bg-surface-container-lowest text-sm font-medium text-on-surface hover:bg-surface-container-low"
              >
                {t("Clear Filters")}
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface border-b border-outline-variant">
                  <tr>
                    <th scope="col" className="px-4 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                      {t("Project Code")}
                    </th>
                    <th scope="col" className="px-4 py-3 text-xs font-semibold text-on-surface-variant">
                      {t("Project Name")}
                    </th>
                    <th scope="col" className="px-4 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                      {t("Client")}
                    </th>
                    <th scope="col" className="px-4 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                      {t("Start Date")}
                    </th>
                    <th scope="col" className="px-4 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                      {t("End Date")}
                    </th>
                    <th scope="col" className="px-4 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                      {t("Sites")}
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
                  {visibleProjects.map((project) => {
                    const siteCount = state.sites.filter((s) => s.projectId === project.id).length;
                    return (
                      <tr
                        key={project.id}
                        className="hover:bg-surface-container-low/50 transition-colors"
                      >
                        <td className="px-4 py-3 font-mono text-[13px] text-primary tabular-nums whitespace-nowrap">
                          {project.code}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => navigate({ screen: 'project-details', projectId: project.id })}
                            className="text-left group"
                          >
                            <div className="text-sm font-medium text-on-surface group-hover:text-primary">
                              {project.name}
                            </div>
                            <div className="text-[13px] text-on-surface-variant">{project.location}</div>
                          </button>
                        </td>
                        <td className="px-4 py-3 text-[13px] text-on-surface whitespace-nowrap">
                          {project.client}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-on-surface-variant tabular-nums whitespace-nowrap">
                          {formatDisplayDate(project.startDate)}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-on-surface-variant tabular-nums whitespace-nowrap">
                          {formatDisplayDate(project.endDate)}
                        </td>
                        <td className="px-4 py-3 font-mono text-[13px] text-on-surface tabular-nums whitespace-nowrap">
                          {siteCount}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <StatusBadge status={project.status} />
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => navigate({ screen: 'project-details', projectId: project.id })}
                              className="px-2.5 py-1 rounded border border-outline-variant text-xs font-semibold text-on-surface hover:bg-surface-container-low"
                            >
                              {t("View")}
                            </button>
                            <button
                              type="button"
                              onClick={() => navigate({ screen: 'sites', projectId: project.id })}
                              className="px-2.5 py-1 rounded border border-outline-variant text-xs font-semibold text-on-surface hover:bg-surface-container-low"
                            >
                              {t("Sites")}
                            </button>
                            {!readOnly && <button
                              type="button"
                              onClick={() => setArchiveTarget(project)}
                              aria-label={`Archive ${project.code}`}
                              className="inline-flex items-center justify-center w-8 h-8 rounded text-on-surface-variant hover:bg-error-container hover:text-error"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <nav
            aria-label={t("Pagination")}
            className="px-4 py-3 border-t border-outline-variant bg-surface-container-lowest flex items-center justify-between gap-4"
          >
            <span className="text-[13px] text-on-surface-variant tabular-nums">
              {t("Showing")} {visibleProjects.length === 0 ? 0 : 1}–{visibleProjects.length} {t("of")}{' '}
              {visibleProjects.length} {t("projects")}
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
      )}

      {/* Create Project Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-scrim/50 flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-project-title"
            className="w-full max-w-lg rounded-lg bg-surface-container-lowest border border-outline-variant shadow-xl overflow-hidden"
          >
            <header className="px-6 py-4 border-b border-outline-variant flex items-start justify-between gap-4">
              <div>
                <h2 id="create-project-title" className="font-title text-base font-semibold text-on-surface">
                  {t("Create Project")}
                </h2>
                <p className="text-[13px] text-on-surface-variant">
                  {t("Register a new construction project in CQMS.")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                aria-label={t("Close dialog")}
                className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </header>
            <form onSubmit={handleCreateSubmit} className="p-6 flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-on-surface">{t("Project Code")}</span>
                  <input
                    type="text"
                    required
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    placeholder={t("PRJ-VN-06")}
                    className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-mono text-[13px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </label>
                <label className="flex flex-col gap-1.5 sm:col-span-2">
                  <span className="text-xs font-semibold text-on-surface">{t("Project Name")}</span>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder={t("e.g., Da Nang Coastal Viaduct")}
                    className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-on-surface">{t("Client Organization")}</span>
                  <input
                    type="text"
                    required
                    value={newClient}
                    onChange={(e) => setNewClient(e.target.value)}
                    placeholder={t("e.g., Sun Group Infrastructure")}
                    className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-on-surface">{t("Location")}</span>
                  <input
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-on-surface">{t("Start Date")}</span>
                  <input
                    type="date"
                    value={newStart}
                    onChange={(e) => setNewStart(e.target.value)}
                    className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-mono text-[13px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-on-surface">{t("End Date")}</span>
                  <input
                    type="date"
                    value={newEnd}
                    onChange={(e) => setNewEnd(e.target.value)}
                    className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-mono text-[13px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t("Project Description")}</span>
                <textarea
                  rows={2}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder={t("Scope, structural systems, and compliance protocols...")}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </label>
              <div className="pt-3 border-t border-outline-variant flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 rounded border border-outline-variant bg-surface-container-lowest text-sm font-medium text-on-surface hover:bg-surface-container-low"
                >
                  {t("Cancel")}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container"
                >
                  {t("Save Project")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Archive Project Confirmation Dialog */}
      {archiveTarget && (
        <div className="fixed inset-0 z-50 bg-scrim/50 flex items-center justify-center p-4">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-project-title"
            className="w-full max-w-md rounded-lg bg-surface-container-lowest border border-outline-variant shadow-xl overflow-hidden"
          >
            <header className="px-6 pt-6 pb-2 flex items-center gap-2.5">
              <AlertTriangle className="w-6 h-6 text-error shrink-0" aria-hidden="true" />
              <h2 id="delete-project-title" className="font-title text-base font-semibold text-on-surface">
                {t("Archive project?")}
              </h2>
            </header>
            <div className="px-6 pb-6">
              <p className="text-sm text-on-surface-variant">
                {t("Are you sure you want to archive “")}{archiveTarget.code} — {archiveTarget.name}{t("”? Associated sites will become read-only.")}
              </p>
            </div>
            <footer className="px-6 py-4 border-t border-outline-variant bg-surface flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setArchiveTarget(null)}
                className="px-4 py-2 rounded border border-outline-variant bg-surface-container-lowest text-sm font-medium text-on-surface hover:bg-surface-container-low"
              >
                {t("Cancel")}
              </button>
              <button
                type="button"
                onClick={() => {
                  archiveProject(archiveTarget.id);
                  setArchiveTarget(null);
                }}
                className="px-4 py-2 rounded bg-error text-on-error text-sm font-medium hover:bg-on-error-container"
              >
                {t("Confirm Archive")}
              </button>
            </footer>
          </div>
        </div>
      )}
    </QualityLayout>
  );
}
