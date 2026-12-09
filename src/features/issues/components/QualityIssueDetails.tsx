import { useLanguage } from '@/features/quality/i18n';
import React, { useState } from 'react';
import { ArrowUpRight, ChevronRight, UserPlus, X } from 'lucide-react';
import { QualityLayout } from '@/components/layout/QualityLayout';
import { ResilientImage } from '@/components/ui/ResilientImage';
import { SeverityText, StatusBadge } from '@/components/ui/StatusBadge';
import { useQuality } from '@/features/quality/state/QualityContext';
import { canAssignWork, canReviewNcr } from '@/features/quality/roleUi';
import { EvidenceItem } from '@/types/quality';

export function QualityIssueDetails() {
  const { t } = useLanguage();
  const { state, currentUser, route, navigate, assignIssue, escalateIssueToNcr } = useQuality();

  const issue = state.issues.find((i) => i.id === route.issueId) || state.issues[0];
  const project = state.projects.find((p) => p.id === issue.projectId);
  const site = state.sites.find((s) => s.id === issue.siteId);
  const linkedNcr = issue.relatedNcrId
    ? state.ncrs.find((n) => n.id === issue.relatedNcrId)
    : undefined;

  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedAssignee, setSelectedAssignee] = useState(
    issue.assignedTo !== 'Unassigned' ? issue.assignedTo : state.users[1]?.name || 'Nguyen Van Minh'
  );

  const [escalateModalOpen, setEscalateModalOpen] = useState(false);
  const [ncrAssignee, setNcrAssignee] = useState(
    issue.assignedTo !== 'Unassigned' ? issue.assignedTo : state.users[1]?.name || 'Nguyen Van Minh'
  );
  const [ncrDueDate, setNcrDueDate] = useState('2026-12-10');

  const [lightboxItem, setLightboxItem] = useState<EvidenceItem | null>(null);

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    assignIssue(issue.id, selectedAssignee);
    setAssignModalOpen(false);
  };

  const handleEscalateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const createdNcr = escalateIssueToNcr(issue.id, ncrDueDate, ncrAssignee);
    setEscalateModalOpen(false);
    if (createdNcr) {
      navigate({ screen: 'ncr-detail', ncrId: createdNcr.id });
    }
  };

  return (
    <QualityLayout
      activeNav="issue-details"
      breadcrumbs={[
        { label: 'Issues & Incidents', onClick: () => navigate({ screen: 'issues' }) },
        { label: issue.code },
      ]}
      contextBadge={site ? site.name.split('—')[0].trim() : t('Site Record')}
      contextIcon="location"
    >
      {/* Issue Overview Header */}
      <section className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[13px] text-primary px-2 py-0.5 rounded bg-primary-90/50">
              {issue.code}
            </span>
            <StatusBadge status={issue.status} />
          </div>
          <h1 className="font-headline text-2xl font-semibold text-on-surface mt-1">
            {t(issue.title)}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {canAssignWork(currentUser.role) && <button
            type="button"
            onClick={() => {
              setSelectedAssignee(
                issue.assignedTo !== 'Unassigned'
                  ? issue.assignedTo
                  : state.users[1]?.name || 'Nguyen Van Minh'
              );
              setAssignModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded border border-outline-variant bg-surface-container-lowest text-on-surface text-sm font-medium hover:bg-surface-container-low whitespace-nowrap"
          >
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            <span>{t("Assign Engineer")}</span>
          </button>}

          {linkedNcr ? (
            <button
              type="button"
              onClick={() => navigate({ screen: 'ncr-detail', ncrId: linkedNcr.id })}
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container whitespace-nowrap"
            >
              <span>{t("View")} {linkedNcr.code}</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : canReviewNcr(currentUser.role) ? (
            <button
              type="button"
              onClick={() => {
                setNcrAssignee(
                  issue.assignedTo !== 'Unassigned'
                    ? issue.assignedTo
                    : state.users[1]?.name || 'Nguyen Van Minh'
                );
                setEscalateModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container whitespace-nowrap"
            >
              <span>{t("Escalate to NCR")}</span>
            </button>
          ) : null}
        </div>
      </section>

      {/* Main Content: Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 8 Cols */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          {/* Description & Classification */}
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
            <h2 className="font-title text-base font-semibold text-on-surface">
              {t("Description & Classification")}
            </h2>
            <p className="text-sm text-on-surface-variant leading-relaxed text-pretty">
              {t(issue.description)}
            </p>
            <div className="flex flex-wrap gap-6 pt-3 border-t border-outline-variant">
              <div>
                <span className="text-[11px] font-medium text-on-surface-variant block">
                  {t("Issue Type")}
                </span>
                <span className="text-sm font-semibold text-on-surface">
                  {t(issue.type)} — {t(issue.category)}
                </span>
              </div>
              <div>
                <span className="text-[11px] font-medium text-on-surface-variant block">
                  {t("Severity")}
                </span>
                <SeverityText severity={issue.severity} />
              </div>
            </div>
          </article>

          {/* Project & Site Location */}
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-3">
            <h2 className="font-title text-base font-semibold text-on-surface">
              {t("Project & Site Location")}
            </h2>
            <div className="flex flex-wrap items-center gap-1.5 text-[13px]">
              {project && (
                <button
                  type="button"
                  onClick={() => navigate({ screen: 'project-details', projectId: project.id })}
                  className="px-2.5 py-1 rounded bg-surface border border-outline-variant text-xs font-semibold text-on-surface hover:border-primary hover:text-primary transition-colors"
                >
                  {project.code} · {project.name.split('—')[0].trim()}
                </button>
              )}
              <ChevronRight className="w-4 h-4 text-outline shrink-0" aria-hidden="true" />
              {site && (
                <button
                  type="button"
                  onClick={() =>
                    navigate({ screen: 'site-details', projectId: site.projectId, siteId: site.id })
                  }
                  className="px-2.5 py-1 rounded bg-surface border border-outline-variant text-xs font-semibold text-on-surface hover:border-primary hover:text-primary transition-colors"
                >
                  {site.name.split('—')[0].trim()}
                </button>
              )}
              <ChevronRight className="w-4 h-4 text-outline shrink-0" aria-hidden="true" />
              <span className="px-2.5 py-1 rounded bg-surface border border-outline-variant text-xs font-semibold text-on-surface">
                {issue.areaName.split('—')[0].trim()}
              </span>
              <ChevronRight className="w-4 h-4 text-outline shrink-0" aria-hidden="true" />
              <span className="px-2.5 py-1 rounded bg-surface border border-outline-variant text-xs font-semibold text-on-surface">
                {issue.floorName} · {issue.workItemName}
              </span>
            </div>
            <p className="text-[13px] text-on-surface-variant mt-1">
              {t("Specific note:")} {issue.locationNote}
            </p>
          </article>

          {/* Evidence Gallery */}
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
            <h2 className="font-title text-base font-semibold text-on-surface">
              {t("Evidence Gallery (")}{issue.evidence.length})
            </h2>
            {issue.evidence.length === 0 ? (
              <p className="text-[13px] text-on-surface-variant">
                {t("No inspection photos attached to this issue yet.")}
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {issue.evidence.map((ev) => (
                  <figure
                    key={ev.id}
                    className="border border-outline-variant rounded-md overflow-hidden bg-surface/40"
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxItem(ev)}
                      className="w-full block text-left focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <ResilientImage
                        src={ev.url}
                        alt={ev.caption || ev.filename}
                        className="w-full h-44 object-cover hover:opacity-95 transition-opacity"
                      />
                    </button>
                    <figcaption className="p-3 text-[13px] text-on-surface-variant">
                      {t(ev.caption) || ev.filename}
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}
          </article>

          {/* Status History */}
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
            <h2 className="font-title text-base font-semibold text-on-surface">{t("Status History")}</h2>
            <ul className="flex flex-col gap-3 divide-y divide-outline-variant">
              {issue.history.map((h, idx) => (
                <li
                  key={h.id}
                  className={`${idx === 0 ? 'pt-0' : 'pt-3'} flex items-start justify-between gap-3`}
                >
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-on-surface">{t(h.title)}</span>
                    <span className="text-[13px] text-on-surface-variant">{t(h.detail)}</span>
                  </div>
                  <span className="font-mono text-xs text-on-surface-variant tabular-nums shrink-0">
                    {h.timestamp}
                  </span>
                </li>
              ))}
            </ul>
          </article>
        </div>

        {/* Right 4 Cols */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
            <h2 className="font-title text-base font-semibold text-on-surface">
              {t("Status & Assignment")}
            </h2>
            <dl className="flex flex-col gap-3 divide-y divide-outline-variant">
              <div className="pt-0 flex items-center justify-between gap-2">
                <dt className="text-[13px] text-on-surface-variant">{t("Current Status")}</dt>
                <dd>
                  <StatusBadge status={issue.status} compact />
                </dd>
              </div>
              <div className="pt-3 flex items-center justify-between gap-2">
                <dt className="text-[13px] text-on-surface-variant">{t("Assigned To")}</dt>
                <dd className="text-xs font-semibold text-on-surface">{issue.assignedTo}</dd>
              </div>
              <div className="pt-3 flex items-center justify-between gap-2">
                <dt className="text-[13px] text-on-surface-variant">{t("Reported By")}</dt>
                <dd className="text-xs font-semibold text-on-surface">{issue.reportedBy}</dd>
              </div>
              <div className="pt-3 flex items-center justify-between gap-2">
                <dt className="text-[13px] text-on-surface-variant">{t("Report Date")}</dt>
                <dd className="font-mono text-xs text-on-surface tabular-nums">
                  {issue.createdAt}
                </dd>
              </div>
            </dl>
          </article>

          {/* Related NCR */}
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-title text-base font-semibold text-on-surface">{t("Related NCR")}</h2>
              {linkedNcr ? (
                <StatusBadge status={linkedNcr.status} compact />
              ) : (
                <span className="px-2 py-0.5 rounded-md bg-surface-variant text-on-surface-variant text-[11px] font-medium">
                  {t("Not Escalated")}
                </span>
              )}
            </div>

            {linkedNcr ? (
              <div className="flex flex-col gap-3">
                <div className="text-xs font-mono text-primary">{linkedNcr.code}</div>
                <p className="text-[13px] text-on-surface">{t(linkedNcr.title)}</p>
                <div className="text-xs text-on-surface-variant">
                  {t("Owner:")} {linkedNcr.assignedTo} {t("· Due")} {linkedNcr.dueDisplay}
                </div>
                <button
                  type="button"
                  onClick={() => navigate({ screen: 'ncr-detail', ncrId: linkedNcr.id })}
                  className="mt-1 w-full px-3 py-2 rounded bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container"
                >
                  {t("Open NCR Detail")}
                </button>
              </div>
            ) : (
              <>
                <p className="text-[13px] text-on-surface-variant text-pretty">
                  {t("This issue is currently under technical review and has not been confirmed as a Non-Conformance Report (NCR).")}
                </p>
                {canReviewNcr(currentUser.role) && <button
                  type="button"
                  onClick={() => setEscalateModalOpen(true)}
                  className="mt-1 w-full px-3 py-2 rounded border border-outline-variant text-xs font-semibold text-on-surface hover:bg-surface-container-low"
                >
                  {t("Escalate to Formal NCR")}
                </button>}
              </>
            )}
          </article>
        </div>
      </div>

      {/* Assign Engineer Modal */}
      {assignModalOpen && (
        <div className="fixed inset-0 z-50 bg-scrim/50 flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="assign-issue-title"
            className="w-full max-w-md rounded-lg bg-surface-container-lowest border border-outline-variant shadow-xl overflow-hidden"
          >
            <header className="px-6 py-4 border-b border-outline-variant flex items-center justify-between">
              <h2 id="assign-issue-title" className="font-title text-base font-semibold text-on-surface">
                {t("Assign Field Engineer —")} {issue.code}
              </h2>
              <button
                type="button"
                onClick={() => setAssignModalOpen(false)}
                aria-label={t("Close dialog")}
                className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </header>
            <form onSubmit={handleAssignSubmit} className="p-6 flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t("Select Responsible User")}</span>
                <select
                  value={selectedAssignee}
                  onChange={(e) => setSelectedAssignee(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  {state.users
                    .filter((u) => u.status === 'Active')
                    .map((u) => (
                      <option key={u.id} value={u.name}>
                        {u.name} ({t(u.role)})
                      </option>
                    ))}
                </select>
              </label>
              <div className="pt-3 border-t border-outline-variant flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAssignModalOpen(false)}
                  className="px-4 py-2 rounded border border-outline-variant text-sm font-medium text-on-surface hover:bg-surface-container-low"
                >
                  {t("Cancel")}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container"
                >
                  {t("Confirm Assignment")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Escalate to NCR Modal */}
      {escalateModalOpen && (
        <div className="fixed inset-0 z-50 bg-scrim/50 flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="escalate-ncr-title"
            className="w-full max-w-md rounded-lg bg-surface-container-lowest border border-outline-variant shadow-xl overflow-hidden"
          >
            <header className="px-6 py-4 border-b border-outline-variant flex items-center justify-between">
              <h2 id="escalate-ncr-title" className="font-title text-base font-semibold text-on-surface">
                {t("Escalate")} {issue.code} {t("to Formal NCR")}
              </h2>
              <button
                type="button"
                onClick={() => setEscalateModalOpen(false)}
                aria-label={t("Close dialog")}
                className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </header>
            <form onSubmit={handleEscalateSubmit} className="p-6 flex flex-col gap-4">
              <p className="text-[13px] text-on-surface-variant">
                {t("This will create a tracked Non-Conformance Report linked to")} {issue.code} {t("and transfer all field evidence photos.")}
              </p>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t("Assign Remediation Owner")}</span>
                <select
                  value={ncrAssignee}
                  onChange={(e) => setNcrAssignee(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="Unassigned">{t("Unassigned (Send to Pending Review)")}</option>
                  {state.users
                    .filter((u) => u.status === 'Active')
                    .map((u) => (
                      <option key={u.id} value={u.name}>
                        {u.name} ({t(u.role)})
                      </option>
                    ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t("Remediation Due Date")}</span>
                <input
                  type="date"
                  required
                  value={ncrDueDate}
                  onChange={(e) => setNcrDueDate(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-mono text-[13px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </label>
              <div className="pt-3 border-t border-outline-variant flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEscalateModalOpen(false)}
                  className="px-4 py-2 rounded border border-outline-variant text-sm font-medium text-on-surface hover:bg-surface-container-low"
                >
                  {t("Cancel")}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container"
                >
                  {t("Create Formal NCR")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Evidence Lightbox */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-scrim/75 flex items-center justify-center p-4"
          onClick={() => setLightboxItem(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="max-w-3xl w-full bg-surface-container-lowest rounded-lg border border-outline-variant shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="px-4 py-3 border-b border-outline-variant flex items-center justify-between">
              <span className="font-mono text-xs text-on-surface">{lightboxItem.filename}</span>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label={t("Close photo preview")}
                className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </header>
            <ResilientImage
              src={lightboxItem.url}
              alt={lightboxItem.caption || lightboxItem.filename}
              className="w-full max-h-[70vh] object-contain bg-surface"
            />
            <div className="px-4 py-3 text-sm text-on-surface-variant border-t border-outline-variant">
              {t(lightboxItem.caption) || lightboxItem.filename}
            </div>
          </div>
        </div>
      )}
    </QualityLayout>
  );
}
