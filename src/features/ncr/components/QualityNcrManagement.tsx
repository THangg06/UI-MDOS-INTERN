import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, RotateCcw, Search, X } from 'lucide-react';
import { QualityLayout } from '@/components/layout/QualityLayout';
import { SeverityText, StatusBadge } from '@/components/ui/StatusBadge';
import { useQuality } from '@/features/quality/state/QualityContext';
import { canReviewNcr, canResolveNcr } from '@/features/quality/roleUi';
import { IssueCategory, Severity } from '@/types/quality';

import { useLanguage } from '@/features/quality/i18n';
const PAGE_SIZE = 6;

export function QualityNcrManagement() {
  const { t } = useLanguage();
  const { state, route, navigate, createNcr, currentUser } = useQuality();

  const [query, setQuery] = useState('');
  const [projectFilter, setProjectFilter] = useState('all');
  const [siteFilter, setSiteFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState(route.initialStatusFilter || 'all');
  const [assigneeDueFilter, setAssigneeDueFilter] = useState('all');
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (route.initialStatusFilter) {
      setStatusFilter(route.initialStatusFilter);
      setPage(1);
    }
  }, [route.initialStatusFilter]);

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newProjectId, setNewProjectId] = useState(state.projects[0]?.id || 'prj-vn-01');
  const [newSiteId, setNewSiteId] = useState(state.sites[0]?.id || 'site-hcm-01');
  const [newCategory, setNewCategory] = useState<IssueCategory>('Structural Concrete');
  const [newSeverity, setNewSeverity] = useState<Severity>('Major');
  const [newLocation, setNewLocation] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newAssignee, setNewAssignee] = useState('Unassigned');
  const [newDueDate, setNewDueDate] = useState('2026-12-12');

  const activeNcrCount = state.ncrs.filter(
    (n) => n.status !== 'Verified / Closed' && n.status !== 'Rejected / False Positive'
  ).length;

  const availableSites = useMemo(() => {
    if (projectFilter === 'all') return state.sites;
    return state.sites.filter((s) => s.projectId === projectFilter);
  }, [state.sites, projectFilter]);

  const modalProjectSites = useMemo(
    () => state.sites.filter((s) => s.projectId === newProjectId),
    [state.sites, newProjectId]
  );

  const filteredNcrs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.ncrs.filter((ncr) => {
      if (q && !ncr.code.toLowerCase().includes(q) && !ncr.title.toLowerCase().includes(q)) {
        return false;
      }
      if (projectFilter !== 'all' && ncr.projectId !== projectFilter) return false;
      if (siteFilter !== 'all' && ncr.siteId !== siteFilter) return false;
      if (severityFilter !== 'all' && ncr.severity !== severityFilter) return false;
      if (statusFilter !== 'all' && ncr.status !== statusFilter) return false;
      if (assigneeDueFilter === 'overdue') {
        if (!(ncr.isOverdue && ncr.status !== 'Verified / Closed')) return false;
      } else if (assigneeDueFilter !== 'all' && ncr.assignedTo !== assigneeDueFilter) {
        return false;
      }
      return true;
    });
  }, [
    state.ncrs,
    query,
    projectFilter,
    siteFilter,
    severityFilter,
    statusFilter,
    assigneeDueFilter,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredNcrs.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedNcrs = filteredNcrs.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const hasActiveFilters =
    query.trim() !== '' ||
    projectFilter !== 'all' ||
    siteFilter !== 'all' ||
    severityFilter !== 'all' ||
    statusFilter !== 'all' ||
    assigneeDueFilter !== 'all';

  const clearFilters = () => {
    setQuery('');
    setProjectFilter('all');
    setSiteFilter('all');
    setSeverityFilter('all');
    setStatusFilter('all');
    setAssigneeDueFilter('all');
    setPage(1);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const created = createNcr({
      title: newTitle.trim(),
      projectId: newProjectId,
      siteId: newSiteId,
      category: newCategory,
      severity: newSeverity,
      locationSummary: newLocation.trim() || 'General Site Zone',
      description: newDescription.trim() || 'Non-conformance logged directly in NCR register.',
      assignedTo: newAssignee,
      dueDate: newDueDate,
    });
    setCreateModalOpen(false);
    setNewTitle('');
    setNewLocation('');
    setNewDescription('');
    navigate({ screen: 'ncr-detail', ncrId: created.id });
  };

  return (
    <QualityLayout
      activeNav="ncr"
      breadcrumbs={[{ label: 'Workspace' }, { label: 'NCR Management' }]}
      contextBadge={`${activeNcrCount} Active NCRs`}
      contextIcon="ncr"
    >
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl font-semibold text-on-surface">{t("NCR Management")}</h1>
          <p className="text-sm text-on-surface-variant mt-1">
            {t("Track non-conformance reports from triage and assignment through corrective resolution and QA/QC verification.")}
          </p>
        </div>
        {canReviewNcr(currentUser.role) && <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setCreateModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container transition-colors whitespace-nowrap"
          >
            <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>{t("Create NCR")}</span>
          </button>
        </div>}
      </section>

      {/* Multi-Filter Bar */}
      <section
        aria-label={t("NCR Filters")}
        className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3 items-end"
      >
        <label className="flex flex-col gap-1 xl:col-span-2">
          <span className="text-[11px] font-medium text-on-surface-variant">{t("Search")}</span>
          <div className="relative flex items-center">
            <Search
              className="w-4 h-4 text-outline absolute left-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder={t("NCR code or title...")}
              className="w-full rounded border border-outline-variant bg-surface-container-lowest pl-9 pr-3 py-1.5 text-[13px] text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-medium text-on-surface-variant">{t("Project")}</span>
          <select
            value={projectFilter}
            onChange={(e) => {
              setProjectFilter(e.target.value);
              setSiteFilter('all');
              setPage(1);
            }}
            className="rounded border border-outline-variant bg-surface-container-lowest px-2.5 py-1.5 text-[13px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="all">{t("All Projects")}</option>
            {state.projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.code}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-medium text-on-surface-variant">{t("Site")}</span>
          <select
            value={siteFilter}
            onChange={(e) => {
              setSiteFilter(e.target.value);
              setPage(1);
            }}
            className="rounded border border-outline-variant bg-surface-container-lowest px-2.5 py-1.5 text-[13px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="all">{t("All Sites")}</option>
            {availableSites.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name.split('—')[0].trim()}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-medium text-on-surface-variant">{t("Severity")}</span>
          <select
            value={severityFilter}
            onChange={(e) => {
              setSeverityFilter(e.target.value);
              setPage(1);
            }}
            className="rounded border border-outline-variant bg-surface-container-lowest px-2.5 py-1.5 text-[13px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="all">{t("All Severities")}</option>
            <option value="Critical">{t("Critical")}</option>
            <option value="Major">{t("Major")}</option>
            <option value="Minor">{t("Minor")}</option>
          </select>
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-medium text-on-surface-variant">{t("Status")}</span>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded border border-outline-variant bg-surface-container-lowest px-2.5 py-1.5 text-[13px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="all">{t("All Statuses")}</option>
            <option value="Pending Review">{t("Pending Review")}</option>
            <option value="Assigned">{t("Assigned")}</option>
            <option value="In Progress">{t("In Progress")}</option>
            <option value="Resolved">{t("Resolved")}</option>
            <option value="Verified / Closed">{t("Verified / Closed")}</option>
            <option value="Reopened">{t("Reopened")}</option>
            <option value="Draft">{t("Draft")}</option>
            <option value="Rejected / False Positive">{t("Rejected / False Positive")}</option>
          </select>
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-medium text-on-surface-variant">{t("Assigned / Due")}</span>
          <select
            value={assigneeDueFilter}
            onChange={(e) => {
              setAssigneeDueFilter(e.target.value);
              setPage(1);
            }}
            className="rounded border border-outline-variant bg-surface-container-lowest px-2.5 py-1.5 text-[13px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="all">{t("Anyone · Any Date")}</option>
            <option value="overdue">{t("Overdue Only")}</option>
            {state.users.map((u) => (
              <option key={u.id} value={u.name}>
                {u.name}
              </option>
            ))}
          </select>
        </label>
      </section>

      {hasActiveFilters && (
        <div className="flex items-center justify-between -mt-3 px-1">
          <span className="text-xs text-on-surface-variant tabular-nums">
            {t("Showing")} {filteredNcrs.length} {t("matching NCR(s)")}
          </span>
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t("Clear Filters")}</span>
          </button>
        </div>
      )}

      {/* NCR Table */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden">
        {pagedNcrs.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center gap-3">
            <p className="text-sm font-medium text-on-surface">
              {t("No Non-Conformance Reports match the selected filters.")}
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-1 px-4 py-2 rounded border border-outline-variant text-xs font-semibold text-on-surface hover:bg-surface-container-low"
            >
              {t("Clear Filters")}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface border-b border-outline-variant">
                <tr>
                  <th className="px-3 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                    {t("NCR Code")}
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-on-surface-variant">
                    {t("Title")}
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                    {t("Project / Site")}
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                    {t("Severity")}
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                    {t("Assigned To")}
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                    {t("Due Date")}
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                    {t("Status")}
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                    {t("Updated")}
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-on-surface-variant text-right whitespace-nowrap">
                    {t("Actions")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {pagedNcrs.map((ncr) => {
                  const project = state.projects.find((p) => p.id === ncr.projectId);
                  const site = state.sites.find((s) => s.id === ncr.siteId);
                  const shortSite = site ? site.name.split('—')[0].trim() : '—';

                  const renderAction = () => {
                    if (canReviewNcr(currentUser.role) && ncr.status === 'Resolved') {
                      return (
                        <button
                          type="button"
                          onClick={() => navigate({ screen: 'ncr-detail', ncrId: ncr.id })}
                          className="px-2.5 py-1 rounded bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container"
                        >
                          {t("Verify")}
                        </button>
                      );
                    }
                    if (canReviewNcr(currentUser.role) && ncr.status === 'Pending Review') {
                      return (
                        <button
                          type="button"
                          onClick={() => navigate({ screen: 'review-ncr', ncrId: ncr.id })}
                          className="px-2.5 py-1 rounded border border-outline-variant text-on-surface text-xs font-semibold hover:bg-surface-container-low"
                        >
                          {t("Review")}
                        </button>
                      );
                    }
                    if (canResolveNcr(currentUser.role) && (ncr.status === 'In Progress' || ncr.status === 'Assigned')) {
                      return (
                        <button
                          type="button"
                          onClick={() => navigate({ screen: 'ncr-detail', ncrId: ncr.id })}
                          className="px-2.5 py-1 rounded border border-outline-variant text-on-surface text-xs font-semibold hover:bg-surface-container-low"
                        >
                          {t("Resolve")}
                        </button>
                      );
                    }
                    return (
                      <button
                        type="button"
                        onClick={() => navigate({ screen: 'ncr-detail', ncrId: ncr.id })}
                        className="px-2.5 py-1 rounded border border-outline-variant text-on-surface text-xs font-semibold hover:bg-surface-container-low"
                      >
                        {t("View")}
                      </button>
                    );
                  };

                  return (
                    <tr
                      key={ncr.id}
                      onClick={() =>
                        navigate({
                          screen: ncr.status === 'Pending Review' ? 'review-ncr' : 'ncr-detail',
                          ncrId: ncr.id,
                        })
                      }
                      className="hover:bg-surface-container-low/50 cursor-pointer transition-colors"
                    >
                      <td className="px-3 py-3 font-mono text-xs text-primary tabular-nums whitespace-nowrap">
                        {ncr.code}
                      </td>
                      <td className="px-3 py-3 text-[13px] font-medium text-on-surface min-w-[200px]">
                        {t(ncr.title)}
                      </td>
                      <td className="px-3 py-3 text-[13px] text-on-surface-variant whitespace-nowrap">
                        {project?.code || '—'} / {shortSite}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <SeverityText severity={ncr.severity} />
                      </td>
                      <td
                        className={`px-3 py-3 text-[13px] whitespace-nowrap ${
                          ncr.assignedTo === 'Unassigned'
                            ? 'text-on-surface-variant'
                            : 'text-on-surface'
                        }`}
                      >
                        {ncr.assignedTo}
                      </td>
                      <td
                        className={`px-3 py-3 font-mono text-xs tabular-nums whitespace-nowrap ${
                          ncr.isOverdue && ncr.status !== 'Verified / Closed'
                            ? 'text-error font-semibold'
                            : 'text-on-surface-variant'
                        }`}
                      >
                        {ncr.dueDisplay}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <StatusBadge status={ncr.status} compact />
                      </td>
                      <td className="px-3 py-3 font-mono text-xs text-on-surface-variant tabular-nums whitespace-nowrap">
                        {ncr.updatedDisplay}
                      </td>
                      <td
                        className="px-3 py-3 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {renderAction()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <nav
          aria-label={t("Pagination")}
          className="px-4 py-3 border-t border-outline-variant bg-surface-container-lowest flex items-center justify-between gap-4"
        >
          <span className="text-[13px] text-on-surface-variant tabular-nums">
            {t("Showing")} {filteredNcrs.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}–
            {Math.min(safePage * PAGE_SIZE, filteredNcrs.length)} {t("of")} {filteredNcrs.length} {t("NCRs")}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-outline-variant text-xs font-semibold text-on-surface disabled:text-on-surface-variant disabled:bg-surface disabled:cursor-not-allowed hover:bg-surface-container-low"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t("Previous")}</span>
            </button>
            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pNum) => (
              <button
                key={pNum}
                type="button"
                onClick={() => setPage(pNum)}
                className={`px-2.5 py-1 rounded font-mono text-xs ${
                  pNum === safePage
                    ? 'bg-primary text-on-primary'
                    : 'border border-outline-variant text-on-surface hover:bg-surface-container-low'
                }`}
              >
                {pNum}
              </button>
            ))}
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-outline-variant text-xs font-semibold text-on-surface disabled:text-on-surface-variant disabled:bg-surface disabled:cursor-not-allowed hover:bg-surface-container-low"
            >
              <span>{t("Next")}</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </nav>
      </section>

      {/* Create NCR Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 bg-scrim/50 flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-ncr-title"
            className="w-full max-w-lg rounded-lg bg-surface-container-lowest border border-outline-variant shadow-xl overflow-hidden"
          >
            <header className="px-6 py-4 border-b border-outline-variant flex items-center justify-between">
              <h2 id="create-ncr-title" className="font-title text-base font-semibold text-on-surface">
                {t("Log New Non-Conformance Report (NCR)")}
              </h2>
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                aria-label={t("Close dialog")}
                className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </header>
            <form onSubmit={handleCreateSubmit} className="p-6 flex flex-col gap-4 max-h-[82vh] overflow-y-auto">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t("NCR Title")}</span>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={t("e.g., Honeycomb concrete void at Column C4")}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-on-surface">{t("Project")}</span>
                  <select
                    value={newProjectId}
                    onChange={(e) => {
                      const nextPrj = e.target.value;
                      setNewProjectId(nextPrj);
                      const firstSite = state.sites.find((s) => s.projectId === nextPrj);
                      if (firstSite) setNewSiteId(firstSite.id);
                    }}
                    className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    {state.projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.code} — {p.name.split('—')[0].trim()}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-on-surface">{t("Site")}</span>
                  <select
                    value={newSiteId}
                    onChange={(e) => setNewSiteId(e.target.value)}
                    className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    {(modalProjectSites.length > 0 ? modalProjectSites : state.sites).map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.code} — {s.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-on-surface">{t("Category")}</span>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as IssueCategory)}
                    className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="Structural Concrete">{t("Structural Concrete")}</option>
                    <option value="Fall Protection & Safety">{t("Fall Protection & Safety")}</option>
                    <option value="MEP & Electrical">{t("MEP & Electrical")}</option>
                    <option value="PPE & Site Access">{t("PPE & Site Access")}</option>
                    <option value="Waterproofing & Civil">{t("Waterproofing & Civil")}</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-on-surface">{t("Severity")}</span>
                  <select
                    value={newSeverity}
                    onChange={(e) => setNewSeverity(e.target.value as Severity)}
                    className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="Critical">{t("Critical")}</option>
                    <option value="Major">{t("Major")}</option>
                    <option value="Minor">{t("Minor")}</option>
                  </select>
                </label>
              </div>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t("Location Summary")}</span>
                <input
                  type="text"
                  required
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  placeholder={t("e.g., Zone A · Level 12 · Column C4")}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t("Technical Description")}</span>
                <textarea
                  rows={3}
                  required
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder={t("Describe deviation against project specification or ISO/OSHA standard...")}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-on-surface">{t("Assign To")}</span>
                  <select
                    value={newAssignee}
                    onChange={(e) => setNewAssignee(e.target.value)}
                    className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="Unassigned">{t("Unassigned (Pending Review)")}</option>
                    {state.users
                      .filter((u) => u.status === 'Active')
                      .map((u) => (
                        <option key={u.id} value={u.name}>
                          {u.name}
                        </option>
                      ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-on-surface">{t("Due Date")}</span>
                  <input
                    type="date"
                    required
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-mono text-[13px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </label>
              </div>
              <div className="pt-3 border-t border-outline-variant flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-4 py-2 rounded border border-outline-variant text-sm font-medium text-on-surface hover:bg-surface-container-low"
                >
                  {t("Cancel")}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container"
                >
                  {t("Create NCR")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </QualityLayout>
  );
}
