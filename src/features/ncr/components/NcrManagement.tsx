import { useMemo, useState, type FormEvent } from 'react';
import { STITCH_IMAGES } from '@/features/inspection/data/sampleData';
import type { AppRoute, IssueSeverity, NcrRecord, NcrStatus } from '@/types/inspection';

import { useLanguage } from '@/features/quality/i18n';
interface NcrManagementProps {
  ncrs: NcrRecord[];
  searchQuery: string;
  statusBanner: string | null;
  onDismissBanner: () => void;
  onOpenNcrAction: (ncrId: string, route: 'ncr-assign' | 'ncr-resolve' | 'ncr-verify') => void;
  onViewNcrEvidence: (ncrId: string) => void;
  onCreateNcr: (ncr: NcrRecord) => void;
  onNavigate: (route: AppRoute) => void;
}

const STATUS_BADGE: Record<NcrStatus, string> = {
  Open: 'bg-error-container text-on-error-container',
  Assigned: 'bg-assigned-container text-on-assigned-container',
  'In Progress': 'bg-primary-90 text-primary-10',
  Resolved: 'bg-warning-container text-on-warning-container',
  Reopened: 'bg-error-container text-on-error-container',
  'Verified / Closed': 'bg-success-container text-on-success-container',
};

const SEVERITY_TEXT: Record<IssueSeverity, string> = {
  Critical: 'text-error',
  Major: 'text-warning',
  Minor: 'text-on-surface-variant',
};

export function NcrManagement({
  ncrs,
  searchQuery,
  statusBanner,
  onDismissBanner,
  onOpenNcrAction,
  onViewNcrEvidence,
  onCreateNcr,
}: NcrManagementProps) {
  const { t } = useLanguage();
  const [statusFilter, setStatusFilter] = useState<'All' | NcrStatus>('All');
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newProject, setNewProject] = useState('PRJ-VN-01 · Vinhomes Grand Park');
  const [newSite, setNewSite] = useState('SITE-HCM-01 · Tower S10');
  const [newLocation, setNewLocation] = useState('');
  const [newSeverity, setNewSeverity] = useState<IssueSeverity>('Major');
  const [newDueDate, setNewDueDate] = useState('2026-12-14');
  const [newDesc, setNewDesc] = useState('');

  const filteredNcrs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ncrs.filter((ncr) => {
      if (statusFilter !== 'All' && ncr.status !== statusFilter) return false;
      if (
        q &&
        !ncr.id.toLowerCase().includes(q) &&
        !ncr.title.toLowerCase().includes(q) &&
        !(ncr.assigneeName || '').toLowerCase().includes(q) &&
        !ncr.siteLabel.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [ncrs, statusFilter, searchQuery]);

  const countsByStatus = useMemo(() => {
    return {
      all: ncrs.length,
      open: ncrs.filter((n) => n.status === 'Open' || n.status === 'Reopened').length,
      inProgress: ncrs.filter((n) => n.status === 'Assigned' || n.status === 'In Progress').length,
      resolved: ncrs.filter((n) => n.status === 'Resolved').length,
      closed: ncrs.filter((n) => n.status === 'Verified / Closed').length,
    };
  }, [ncrs]);

  const handleCreateSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const nextNum = 42 + ncrs.length;
    const created: NcrRecord = {
      id: `NCR-2026-0${nextNum}`,
      title: newTitle.trim(),
      description: newDesc.trim() || newTitle.trim(),
      projectLabel: newProject,
      siteLabel: newSite,
      location: newLocation.trim() || 'Zone A · Level 2',
      status: 'Open',
      severity: newSeverity,
      createdDate: '2026-12-03',
      dueDate: newDueDate,
      originalSummary: newDesc.trim() || newTitle.trim(),
      beforeImageUrl: STITCH_IMAGES.concreteCrack,
      beforeDate: 'Dec 03, 2026',
    };
    onCreateNcr(created);
    setNewTitle('');
    setNewLocation('');
    setNewDesc('');
    setShowCreateForm(false);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-on-surface">{t("NCR Management")}</h1>
          <p className="font-body text-body-md text-on-surface-variant mt-1">
            {t("Track non-conformance reports through assignment, contractor resolution, and QA/QC verification.")}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateForm((v) => !v)}
          className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-sm rounded bg-secondary text-on-secondary font-label text-label-lg hover:opacity-95 shadow-sm shrink-0 whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            {showCreateForm ? t('close') : t('add')}
          </span>
          <span>{showCreateForm ? t('Close Form') : t('Raise New NCR')}</span>
        </button>
      </section>

      {statusBanner && (
        <div
          role="status"
          className="flex items-center justify-between gap-gutter-sm px-gutter-md py-3 rounded-md border border-success bg-success-container text-on-success-container"
        >
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {t("check_circle")}
            </span>
            <span className="font-body text-body-sm">{statusBanner}</span>
          </div>
          <button
            type="button"
            onClick={onDismissBanner}
            aria-label={t("Dismiss notification")}
            className="p-1 rounded hover:bg-success/10"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {t("close")}
            </span>
          </button>
        </div>
      )}

      {/* Raise New NCR Form */}
      {showCreateForm && (
        <form
          onSubmit={handleCreateSubmit}
          className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
        >
          <h2 className="font-title text-title-lg text-on-surface">{t("Raise Non-Conformance Report")}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1 md:col-span-2">
              <span className="font-label text-label-md text-on-surface">{t("NCR Title")}</span>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder={t("e.g. Slab pour honeycomb defect at Gridline D4")}
                className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface">{t("Project")}</span>
              <select
                value={newProject}
                onChange={(e) => setNewProject(e.target.value)}
                className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              >
                <option>{t("PRJ-VN-01 · Vinhomes Grand Park")}</option>
                <option>{t("PRJ-VN-02 · HCMC Metro Depot")}</option>
                <option>{t("PRJ-VN-03 · Landmark Tower S2")}</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface">{t("Site")}</span>
              <select
                value={newSite}
                onChange={(e) => setNewSite(e.target.value)}
                className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              >
                <option>{t("SITE-HCM-01 · Tower S10")}</option>
                <option>{t("SITE-HCM-02 · Concourse L2")}</option>
                <option>{t("SITE-HN-01 · Podium B2")}</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface">{t("Location")}</span>
              <input
                type="text"
                value={newLocation}
                onChange={(e) => setNewLocation(e.target.value)}
                placeholder={t("e.g. Tower S10 · Level 6")}
                className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>
            <div className="grid grid-cols-2 gap-gutter-sm">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface">{t("Severity")}</span>
                <select
                  value={newSeverity}
                  onChange={(e) => setNewSeverity(e.target.value as IssueSeverity)}
                  className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  <option>{t("Critical")}</option>
                  <option>{t("Major")}</option>
                  <option>{t("Minor")}</option>
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface">{t("Due Date")}</span>
                <input
                  type="date"
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-mono text-mono-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>
            </div>
            <label className="flex flex-col gap-1 md:col-span-2">
              <span className="font-label text-label-md text-on-surface">{t("Inspection Summary")}</span>
              <textarea
                rows={2}
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder={t("Describe specification deviation and observed condition...")}
                className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>
          </div>
          <div className="flex items-center justify-end gap-gutter-sm">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="px-gutter-md py-gutter-sm rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-md hover:bg-surface"
            >
              {t("Cancel")}
            </button>
            <button
              type="submit"
              className="px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md hover:bg-primary-container"
            >
              {t("Create NCR")}
            </button>
          </div>
        </form>
      )}

      {/* Status Filter Tabs & Summary Strip */}
      <section className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-md bg-surface-container-lowest border border-outline-variant">
          {(
            [
              { key: 'All', label: `All (${countsByStatus.all})` },
              { key: 'Open', label: 'Open' },
              { key: 'Assigned', label: 'Assigned' },
              { key: 'In Progress', label: 'In Progress' },
              { key: 'Resolved', label: `Resolved (${countsByStatus.resolved})` },
              { key: 'Reopened', label: 'Reopened' },
              { key: 'Verified / Closed', label: `Closed (${countsByStatus.closed})` },
            ] as const
          ).map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`px-3 py-1.5 rounded text-label-md font-label whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface'
                }`}
              >
                {t(tab.label)}
              </button>
            );
          })}
        </div>

        <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
          {filteredNcrs.length} {t("NCR")} {filteredNcrs.length === 1 ? t('record') : t('records')}
        </span>
      </section>

      {/* NCR Table */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden">
        {filteredNcrs.length === 0 ? (
          <div className="p-gutter-xl text-center flex flex-col items-center gap-2">
            <span className="material-symbols-outlined text-[36px] text-outline" aria-hidden="true">
              {t("assignment_turned_in")}
            </span>
            <p className="font-title text-title-md text-on-surface">{t("No NCRs match this filter")}</p>
            <button
              type="button"
              onClick={() => setStatusFilter('All')}
              className="mt-1 px-3 py-1.5 rounded border border-outline-variant text-label-md font-label text-primary hover:bg-surface"
            >
              {t("Show All NCRs")}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant bg-surface/60 text-on-surface-variant">
                  <th className="py-3 px-4 font-label text-label-sm whitespace-nowrap">{t("NCR ID")}</th>
                  <th className="py-3 px-4 font-label text-label-sm">{t("Issue & Location")}</th>
                  <th className="py-3 px-4 font-label text-label-sm whitespace-nowrap">{t("Severity")}</th>
                  <th className="py-3 px-4 font-label text-label-sm whitespace-nowrap">
                    {t("Responsible")}
                  </th>
                  <th className="py-3 px-4 font-label text-label-sm whitespace-nowrap">{t("Due Date")}</th>
                  <th className="py-3 px-4 font-label text-label-sm whitespace-nowrap">{t("Status")}</th>
                  <th className="py-3 px-4 font-label text-label-sm text-right whitespace-nowrap">
                    {t("Workflow Action")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {filteredNcrs.map((ncr) => {
                  const needsAssign = ncr.status === 'Open' || ncr.status === 'Reopened';
                  const needsResolve = ncr.status === 'Assigned' || ncr.status === 'In Progress';
                  const needsVerify = ncr.status === 'Resolved';

                  return (
                    <tr key={ncr.id} className="hover:bg-surface/40 transition-colors">
                      <td className="py-3 px-4 font-mono text-mono-sm text-primary whitespace-nowrap align-top">
                        {ncr.id}
                      </td>
                      <td className="py-3 px-4 align-top max-w-md">
                        <div className="font-title text-title-md text-on-surface">{t(ncr.title)}</div>
                        <div className="font-body text-body-sm text-on-surface-variant mt-0.5">
                          {ncr.siteLabel} · {ncr.location}
                        </div>
                      </td>
                      <td
                        className={`py-3 px-4 font-label text-label-md whitespace-nowrap align-top ${
                          SEVERITY_TEXT[ncr.severity]
                        }`}
                      >
                        {t(ncr.severity)}
                      </td>
                      <td className="py-3 px-4 font-body text-body-sm text-on-surface whitespace-nowrap align-top">
                        {ncr.assigneeName || (
                          <span className="text-on-surface-variant italic">{t("Unassigned")}</span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono text-mono-sm text-on-surface tabular-nums whitespace-nowrap align-top">
                        {ncr.dueDate}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap align-top">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                            STATUS_BADGE[ncr.status]
                          }`}
                        >
                          {t(ncr.status)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap align-top">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onViewNcrEvidence(ncr.id)}
                            title={t("View linked evidence")}
                            className="px-2.5 py-1.5 rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-sm hover:bg-surface"
                          >
                            {t("Evidence")}
                          </button>

                          {needsAssign && (
                            <button
                              type="button"
                              onClick={() => onOpenNcrAction(ncr.id, 'ncr-assign')}
                              className="px-3 py-1.5 rounded bg-primary text-on-primary font-label text-label-sm hover:bg-primary-container"
                            >
                              {t("Assign NCR")}
                            </button>
                          )}

                          {needsResolve && (
                            <button
                              type="button"
                              onClick={() => onOpenNcrAction(ncr.id, 'ncr-resolve')}
                              className="px-3 py-1.5 rounded bg-secondary text-on-secondary font-label text-label-sm hover:opacity-95"
                            >
                              {t("Resolve NCR")}
                            </button>
                          )}

                          {needsVerify && (
                            <button
                              type="button"
                              onClick={() => onOpenNcrAction(ncr.id, 'ncr-verify')}
                              className="px-3 py-1.5 rounded bg-success text-on-success font-label text-label-sm hover:opacity-95"
                            >
                              {t("Verify NCR")}
                            </button>
                          )}

                          {ncr.status === 'Verified / Closed' && (
                            <button
                              type="button"
                              onClick={() => onOpenNcrAction(ncr.id, 'ncr-verify')}
                              className="px-3 py-1.5 rounded border border-outline-variant bg-surface text-on-surface-variant font-label text-label-sm hover:text-on-surface"
                            >
                              {t("Audit Sign-Off")}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
