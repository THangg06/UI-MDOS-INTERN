import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, RotateCcw, Search } from 'lucide-react';
import { QualityLayout } from '@/components/layout/QualityLayout';
import { SeverityText, StatusBadge } from '@/components/ui/StatusBadge';
import { useQuality } from '@/features/quality/state/QualityContext';

import { useLanguage } from '@/features/quality/i18n';
const PAGE_SIZE = 6;

export function QualityIssuesList() {
  const { t } = useLanguage();
  const { state, route, navigate } = useQuality();

  const [query, setQuery] = useState('');
  const [projectFilter, setProjectFilter] = useState<string>(route.projectId || 'all');
  const [siteFilter, setSiteFilter] = useState<string>(route.siteId || 'all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>(route.initialStatusFilter || 'all');
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (route.siteId) setSiteFilter(route.siteId);
    if (route.projectId) setProjectFilter(route.projectId);
    if (route.initialStatusFilter) setStatusFilter(route.initialStatusFilter);
    setPage(1);
  }, [route.siteId, route.projectId, route.initialStatusFilter]);

  const availableSites = useMemo(() => {
    if (projectFilter === 'all') return state.sites;
    return state.sites.filter((s) => s.projectId === projectFilter);
  }, [state.sites, projectFilter]);

  const filteredIssues = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.issues.filter((iss) => {
      if (q && !iss.code.toLowerCase().includes(q) && !iss.title.toLowerCase().includes(q)) {
        return false;
      }
      if (projectFilter !== 'all' && iss.projectId !== projectFilter) return false;
      if (siteFilter !== 'all' && iss.siteId !== siteFilter) return false;
      if (typeFilter !== 'all' && iss.type !== typeFilter) return false;
      if (severityFilter !== 'all' && iss.severity !== severityFilter) return false;
      if (statusFilter !== 'all' && iss.status !== statusFilter) return false;
      return true;
    });
  }, [state.issues, query, projectFilter, siteFilter, typeFilter, severityFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredIssues.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedIssues = filteredIssues.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const hasActiveFilters =
    query.trim() !== '' ||
    projectFilter !== 'all' ||
    siteFilter !== 'all' ||
    typeFilter !== 'all' ||
    severityFilter !== 'all' ||
    statusFilter !== 'all';

  const clearFilters = () => {
    setQuery('');
    setProjectFilter('all');
    setSiteFilter('all');
    setTypeFilter('all');
    setSeverityFilter('all');
    setStatusFilter('all');
    setPage(1);
  };

  return (
    <QualityLayout
      activeNav="issues"
      breadcrumbs={[{ label: 'Workspace' }, { label: 'Issues & Incidents' }]}
      contextBadge={t("All Authorized Sites")}
      contextIcon="location"
    >
      {/* Page Header */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl font-semibold text-on-surface">
            {t("Issues & Incidents")}
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">
            {t("Record, triage, and track field quality defects and safety incidents across sites.")}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigate({ screen: 'create-issue' })}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container transition-colors whitespace-nowrap"
          >
            <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>{t("Create Issue")}</span>
          </button>
        </div>
      </section>

      {/* Multi-Filter Bar */}
      <section
        aria-label={t("Issue Filters")}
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
              placeholder={t("Issue ID or title...")}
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
          <span className="text-[11px] font-medium text-on-surface-variant">{t("Issue Type")}</span>
          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            className="rounded border border-outline-variant bg-surface-container-lowest px-2.5 py-1.5 text-[13px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="all">{t("All Types")}</option>
            <option value="Quality">{t("Quality")}</option>
            <option value="Safety">{t("Safety")}</option>
            <option value="PPE">{t("PPE")}</option>
            <option value="MEP">{t("MEP")}</option>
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
            <option value="Reopened">{t("Reopened")}</option>
            <option value="Verified / Closed">{t("Verified / Closed")}</option>
            <option value="Draft">{t("Draft")}</option>
          </select>
        </label>
      </section>

      {hasActiveFilters && (
        <div className="flex items-center justify-between -mt-3 px-1">
          <span className="text-xs text-on-surface-variant tabular-nums">
            {t("Showing")} {filteredIssues.length} {t("matching issue(s)")}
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

      {/* Issues Table */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden">
        {pagedIssues.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center gap-3">
            <p className="text-sm font-medium text-on-surface">
              {t("No field issues match the selected filters.")}
            </p>
            <p className="text-xs text-on-surface-variant">
              {t("Adjust your search criteria or clear filters to view all site issues.")}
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
                    {t("Issue ID")}
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-on-surface-variant">
                    {t("Issue Title")}
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                    {t("Type")}
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                    {t("Project / Site")}
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                    {t("Location")}
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                    {t("Severity")}
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                    {t("Reported By")}
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                    {t("Assigned To")}
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                    {t("Status")}
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                    {t("Created")}
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-on-surface-variant text-right whitespace-nowrap">
                    {t("Actions")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {pagedIssues.map((iss) => {
                  const project = state.projects.find((p) => p.id === iss.projectId);
                  const site = state.sites.find((s) => s.id === iss.siteId);
                  const shortSite = site ? site.name.split('—')[0].trim() : '—';
                  const shortArea = iss.areaName.split('—')[0].trim();

                  return (
                    <tr
                      key={iss.id}
                      onClick={() => navigate({ screen: 'issue-details', issueId: iss.id })}
                      className="hover:bg-surface-container-low/50 cursor-pointer transition-colors"
                    >
                      <td className="px-3 py-3 font-mono text-xs text-primary tabular-nums whitespace-nowrap">
                        {iss.code}
                      </td>
                      <td className="px-3 py-3 text-[13px] font-medium text-on-surface min-w-[200px]">
                        {t(iss.title)}
                      </td>
                      <td className="px-3 py-3 text-[13px] text-on-surface-variant whitespace-nowrap">
                        {t(iss.type)}
                      </td>
                      <td className="px-3 py-3 text-[13px] text-on-surface-variant whitespace-nowrap">
                        {project?.code || '—'} / {shortSite}
                      </td>
                      <td className="px-3 py-3 text-[13px] text-on-surface-variant whitespace-nowrap">
                        {shortArea} · {iss.floorName}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <SeverityText severity={iss.severity} />
                      </td>
                      <td className="px-3 py-3 text-[13px] text-on-surface whitespace-nowrap">
                        {iss.reportedBy}
                      </td>
                      <td className="px-3 py-3 text-[13px] text-on-surface whitespace-nowrap">
                        {iss.assignedTo}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <StatusBadge status={iss.status} compact />
                      </td>
                      <td className="px-3 py-3 font-mono text-xs text-on-surface-variant tabular-nums whitespace-nowrap">
                        {iss.createdDisplay}
                      </td>
                      <td
                        className="px-3 py-3 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => navigate({ screen: 'issue-details', issueId: iss.id })}
                          className="px-2.5 py-1 rounded border border-outline-variant text-xs font-semibold text-on-surface hover:bg-surface-container-low"
                        >
                          {t("View")}
                        </button>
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
            {t("Showing")} {filteredIssues.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}–
            {Math.min(safePage * PAGE_SIZE, filteredIssues.length)} {t("of")} {filteredIssues.length}{' '}
            {t("issues")}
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
    </QualityLayout>
  );
}
