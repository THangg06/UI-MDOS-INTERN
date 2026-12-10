import React, { useMemo, useState } from 'react';
import { ResilientImage } from '@/components/ui/ResilientImage';
import { useOperations } from '@/features/operations/state/OperationsContext';
import { Severity } from '@/types/operations';

import { useLanguage } from '@/features/quality/i18n';
export function OperationsIssues() {
  const { t } = useLanguage();
  const {
    route,
    navigate,
    records,
    scopedProjects,
    issueDraft,
    setIssueDraft,
    createRecord,
  } = useOperations();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [createdBanner, setCreatedBanner] = useState<string | null>(null);

  const filteredIssues = useMemo(() => {
    return records.filter((r) => {
      if (
        search &&
        !r.title.toLowerCase().includes(search.toLowerCase()) &&
        !r.code.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
      return true;
    });
  }, [records, search, statusFilter]);

  const selectedProject =
    scopedProjects.find((p) => p.id === issueDraft.projectId) || scopedProjects[0];

  const handleSaveIssue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueDraft.title.trim()) return;
    const saved = createRecord(issueDraft, 'ISSUE');
    if (!saved) return;
    setCreatedBanner(`Created ${saved.code}: "${saved.title}".`);
    navigate('issues');
  };

  if (route === 'create-issue') {
    return (
      <main className="flex-1 p-4 lg:p-6 max-w-4xl w-full mx-auto flex flex-col gap-6">
        <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-headline text-[24px] leading-[32px] font-semibold tracking-[-0.25px] text-on-surface">
              {t("Create Construction Issue")}
            </h1>
            <p className="font-body text-[14px] leading-[20px] text-on-surface-variant mt-1">
              {t("Log a site defect, safety observation, or MEP deviation. Use the AI Form Assistant to draft fields from natural language notes.")}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('ai-form-assistant')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary font-label text-[12px] font-semibold hover:bg-primary-container shadow-sm shrink-0 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {t("auto_awesome")}
            </span>
            <span>{t("AI Form Assistant")}</span>
          </button>
        </section>

        <form
          onSubmit={handleSaveIssue}
          className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="issue-project"
                className="font-label text-[12px] font-semibold text-on-surface"
              >
                {t("Project")}
              </label>
              <select
                id="issue-project"
                value={issueDraft.projectId}
                onChange={(e) => {
                  const proj = scopedProjects.find((p) => p.id === e.target.value) || scopedProjects[0];
                  setIssueDraft((prev) => ({
                    ...prev,
                    projectId: proj.id,
                    siteId: proj.sites[0]?.id || '',
                  }));
                }}
                className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-[14px] text-on-surface"
              >
                {scopedProjects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.code} · {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="issue-site"
                className="font-label text-[12px] font-semibold text-on-surface"
              >
                {t("Site")}
              </label>
              <select
                id="issue-site"
                value={issueDraft.siteId}
                onChange={(e) =>
                  setIssueDraft((prev) => ({ ...prev, siteId: e.target.value }))
                }
                className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-[14px] text-on-surface"
              >
                {selectedProject?.sites.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code} · {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2 flex flex-col gap-1.5">
              <label
                htmlFor="issue-title"
                className="font-label text-[12px] font-semibold text-on-surface"
              >
                {t("Issue Title")}
              </label>
              <input
                id="issue-title"
                type="text"
                required
                value={issueDraft.title}
                onChange={(e) =>
                  setIssueDraft((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder={t("e.g., Wall Cracks and Peeling Plaster")}
                className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-[14px] text-on-surface"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="issue-type"
                className="font-label text-[12px] font-semibold text-on-surface"
              >
                {t("Issue Type")}
              </label>
              <select
                id="issue-type"
                value={issueDraft.issueType}
                onChange={(e) =>
                  setIssueDraft((prev) => ({
                    ...prev,
                    issueType: e.target.value as typeof prev.issueType,
                  }))
                }
                className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-[14px] text-on-surface"
              >
                <option value="Construction Quality">{t("Construction Quality")}</option>
                <option value="Safety / PPE">{t("Safety / PPE")}</option>
                <option value="MEP / Installation">{t("MEP / Installation")}</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="issue-severity"
                className="font-label text-[12px] font-semibold text-on-surface"
              >
                {t("Severity")}
              </label>
              <select
                id="issue-severity"
                required
                value={issueDraft.severity}
                onChange={(e) =>
                  setIssueDraft((prev) => ({
                    ...prev,
                    severity: e.target.value as Severity | '',
                  }))
                }
                className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-[14px] text-on-surface"
              >
                <option value="">{t("Select severity...")}</option>
                <option value="Minor">{t("Minor")}</option>
                <option value="Major">{t("Major")}</option>
                <option value="Critical">{t("Critical")}</option>
              </select>
            </div>

            <div className="md:col-span-2 flex flex-col gap-1.5">
              <label
                htmlFor="issue-location"
                className="font-label text-[12px] font-semibold text-on-surface"
              >
                {t("Location")}
              </label>
              <input
                id="issue-location"
                type="text"
                value={issueDraft.location}
                onChange={(e) =>
                  setIssueDraft((prev) => ({ ...prev, location: e.target.value }))
                }
                placeholder={t("e.g., Floor 2, near window area")}
                className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-[14px] text-on-surface"
              />
            </div>

            <div className="md:col-span-2 flex flex-col gap-1.5">
              <label
                htmlFor="issue-desc"
                className="font-label text-[12px] font-semibold text-on-surface"
              >
                {t("Description")}
              </label>
              <textarea
                id="issue-desc"
                rows={4}
                value={issueDraft.description}
                onChange={(e) =>
                  setIssueDraft((prev) => ({ ...prev, description: e.target.value }))
                }
                placeholder={t("Detailed description of the construction issue...")}
                className="rounded border border-outline-variant bg-surface-container-lowest p-3 font-body text-[14px] text-on-surface"
              />
            </div>

            {issueDraft.attachedImageUrl && (
              <div className="md:col-span-2 flex items-center gap-3 p-3 rounded border border-outline-variant bg-surface">
                <ResilientImage variant="operations"
                  src={issueDraft.attachedImageUrl}
                  alt={issueDraft.attachedImageName || t('Evidence')}
                  className="w-16 h-16 rounded object-cover border border-outline-variant shrink-0"
                />
                <div className="min-w-0">
                  <span className="font-label text-[12px] font-semibold text-on-surface block">
                    {t("Attached Evidence Photo")}
                  </span>
                  <span className="font-mono text-[12px] text-on-surface-variant block truncate">
                    {issueDraft.attachedImageName || t('site-photo.jpg')}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-outline-variant flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => navigate('issues')}
              className="px-4 py-2 rounded border border-outline bg-surface-container-lowest text-on-surface font-label text-[14px] font-medium hover:bg-surface"
            >
              {t("Cancel")}
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-secondary text-on-secondary font-label text-[14px] font-medium hover:opacity-95 shadow-sm"
            >
              {t("Submit Issue")}
            </button>
          </div>
        </form>
      </main>
    );
  }

  return (
    <main className="flex-1 p-4 lg:p-6 flex flex-col gap-6">
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-headline text-[24px] leading-[32px] font-semibold tracking-[-0.25px] text-on-surface">
            {t("Issues & Incidents")}
          </h1>
          <p className="font-body text-[14px] leading-[20px] text-on-surface-variant mt-1">
            {t("Track site defects, safety observations, and QA/QC non-conformances across active projects.")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigate('ai-form-assistant')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-outline bg-surface-container-lowest text-on-surface font-label text-[14px] font-medium hover:bg-surface whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
              {t("auto_awesome")}
            </span>
            <span>{t("AI Form Assistant")}</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('create-issue')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-secondary text-on-secondary font-label text-[14px] font-medium hover:opacity-95 shadow-sm whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {t("add_circle")}
            </span>
            <span>{t("Create Issue")}</span>
          </button>
        </div>
      </section>

      {createdBanner && (
        <div
          role="status"
          className="px-4 py-2.5 rounded-md border border-success/40 bg-success-container/30 text-on-success-container font-body text-[13px] flex items-center justify-between"
        >
          <span>{createdBanner}</span>
          <button
            type="button"
            onClick={() => setCreatedBanner(null)}
            className="font-label text-[12px] underline"
          >
            {t("Dismiss")}
          </button>
        </div>
      )}

      {/* Filters */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="flex flex-col gap-1">
          <label
            htmlFor="issue-search"
            className="font-label text-[11px] font-medium text-on-surface-variant"
          >
            {t("Search Code or Title")}
          </label>
          <input
            id="issue-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("Search ISS or NCR...")}
            className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-[13px] text-on-surface"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label
            htmlFor="issue-status-filter"
            className="font-label text-[11px] font-medium text-on-surface-variant"
          >
            {t("Status")}
          </label>
          <select
            id="issue-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-[13px] text-on-surface"
          >
            <option value="ALL">{t("All Statuses")}</option>
            <option value="Pending Review">{t("Pending Review")}</option>
            <option value="Assigned">{t("Assigned")}</option>
            <option value="In Progress">{t("In Progress")}</option>
            <option value="Resolved">{t("Resolved")}</option>
            <option value="Closed">{t("Closed")}</option>
          </select>
        </div>
      </section>

      {/* Register Table */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface border-b border-outline-variant">
                <th className="px-4 py-3 font-label text-[12px] font-semibold text-on-surface-variant whitespace-nowrap">
                  {t("Code")}
                </th>
                <th className="px-4 py-3 font-label text-[12px] font-semibold text-on-surface-variant whitespace-nowrap">
                  {t("Title")}
                </th>
                <th className="px-4 py-3 font-label text-[12px] font-semibold text-on-surface-variant whitespace-nowrap">
                  {t("Project / Site")}
                </th>
                <th className="px-4 py-3 font-label text-[12px] font-semibold text-on-surface-variant whitespace-nowrap">
                  {t("Category")}
                </th>
                <th className="px-4 py-3 font-label text-[12px] font-semibold text-on-surface-variant whitespace-nowrap">
                  {t("Severity")}
                </th>
                <th className="px-4 py-3 font-label text-[12px] font-semibold text-on-surface-variant whitespace-nowrap">
                  {t("Status")}
                </th>
                <th className="px-4 py-3 font-label text-[12px] font-semibold text-on-surface-variant whitespace-nowrap">
                  {t("Due Date")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filteredIssues.map((rec) => (
                <tr
                  key={rec.id}
                  onClick={() => navigate(rec.kind === 'NCR' ? 'ncr' : 'workspace')}
                  className="hover:bg-surface/60 cursor-pointer transition-colors"
                >
                  <td className="px-4 py-3.5 font-mono text-[12px] font-medium text-primary whitespace-nowrap">
                    {rec.code}
                  </td>
                  <td className="px-4 py-3.5 font-body text-[13px] text-on-surface whitespace-nowrap">
                    {t(rec.title)}
                  </td>
                  <td className="px-4 py-3.5 font-body text-[13px] text-on-surface-variant whitespace-nowrap">
                    {rec.projectCode} · {rec.siteName}
                  </td>
                  <td className="px-4 py-3.5 font-body text-[13px] text-on-surface whitespace-nowrap">
                    {t(rec.category)}
                  </td>
                  <td
                    className={`px-4 py-3.5 font-label text-[11px] font-medium whitespace-nowrap ${
                      rec.severity === 'Critical'
                        ? 'text-error'
                        : rec.severity === 'Major'
                        ? 'text-secondary'
                        : 'text-on-surface-variant'
                    }`}
                  >
                    {t(rec.severity)}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="px-2.5 py-0.5 rounded-full bg-info-container text-on-info-container font-label text-[11px] font-medium">
                      {t(rec.status)}
                    </span>
                  </td>
                  <td
                    className={`px-4 py-3.5 font-mono text-[12px] font-medium tabular-nums whitespace-nowrap ${
                      rec.isOverdue ? 'text-error' : 'text-on-surface-variant'
                    }`}
                  >
                    {rec.dueDate}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
