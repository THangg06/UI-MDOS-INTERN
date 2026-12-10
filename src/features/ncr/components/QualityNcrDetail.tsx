import { useLanguage } from '@/features/quality/i18n';
import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Camera,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  RotateCcw,
  ShieldCheck,
  UserCheck,
  Wrench,
  X,
} from 'lucide-react';
import { QualityLayout } from '@/components/layout/QualityLayout';
import { ResilientImage } from '@/components/ui/ResilientImage';
import { SeverityText, StatusBadge } from '@/components/ui/StatusBadge';
import { useQuality } from '@/features/quality/state/QualityContext';
import { canAssignWork, canResolveNcr, canReviewNcr } from '@/features/quality/roleUi';
import { ASSETS } from '@/features/quality/data/seedData';
import { EvidenceItem, WorkflowStatus } from '@/types/quality';

const LIFECYCLE_STEPS: Array<{ key: WorkflowStatus; label: string }> = [
  { key: 'Draft', label: '1. Draft' },
  { key: 'Pending Review', label: '2. Pending Review' },
  { key: 'Assigned', label: '3. Assigned' },
  { key: 'In Progress', label: '4. In Progress' },
  { key: 'Resolved', label: '5. Resolved' },
  { key: 'Verified / Closed', label: '6. Verified / Closed' },
];

export function QualityNcrDetail() {
  const { t } = useLanguage();
  const { state, currentUser, route, navigate, assignNcr, submitNcrResolution, verifyNcr } = useQuality();

  const ncr = state.ncrs.find((n) => n.id === route.ncrId) || state.ncrs[0];
  const project = state.projects.find((p) => p.id === ncr.projectId);
  const site = state.sites.find((s) => s.id === ncr.siteId);
  // Bộ checklist NCR dựa vào + các điều chưa đạt (nếu có).
  const surveyChecklist = state.checklists.find((c) => c.id === ncr.checklistId);
  const failedChecklistItems = surveyChecklist
    ? surveyChecklist.items.filter((i) => (ncr.failedItemIds ?? []).includes(i.id))
    : [];

  const [assignOpen, setAssignOpen] = useState(false);
  const [assignee, setAssignee] = useState(
    ncr.assignedTo !== 'Unassigned' ? ncr.assignedTo : state.users[1]?.name || 'Nguyen Van Minh'
  );
  const [dueDate, setDueDate] = useState(ncr.dueDate || '2026-12-10');

  const [resolveOpen, setResolveOpen] = useState(false);
  const [correctiveText, setCorrectiveText] = useState(ncr.correctiveAction || '');
  const [rootCauseText, setRootCauseText] = useState(ncr.rootCause || '');
  const [afterPhotoUrl, setAfterPhotoUrl] = useState<string>(ASSETS.rebarFixed);

  const [verifyOpen, setVerifyOpen] = useState(false);
  const [verifyApproved, setVerifyApproved] = useState(true);
  const [verifyNotes, setVerifyNotes] = useState('');

  const [lightboxItem, setLightboxItem] = useState<EvidenceItem | null>(null);

  const activeStepIndex = (() => {
    if (ncr.status === 'Reopened') return 3;
    if (ncr.status === 'Rejected / False Positive') return 1;
    const idx = LIFECYCLE_STEPS.findIndex((s) => s.key === ncr.status);
    return idx >= 0 ? idx : 1;
  })();

  const handleAssignSave = (e: React.FormEvent) => {
    e.preventDefault();
    assignNcr(ncr.id, assignee, dueDate);
    setAssignOpen(false);
  };

  const handleAfterFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAfterPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleResolveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!correctiveText.trim() || !rootCauseText.trim()) return;
    submitNcrResolution(ncr.id, correctiveText.trim(), afterPhotoUrl, rootCauseText.trim());
    setResolveOpen(false);
  };

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    verifyNcr(ncr.id, verifyApproved, verifyNotes.trim());
    setVerifyOpen(false);
    setVerifyNotes('');
  };

  const allEvidence = [...ncr.evidenceBefore, ...ncr.evidenceAfter];

  return (
    <QualityLayout
      activeNav="ncr-detail"
      breadcrumbs={[
        { label: 'NCR Management', onClick: () => navigate({ screen: 'ncr' }) },
        { label: ncr.code },
      ]}
      contextBadge={site ? site.name.split('—')[0].trim() : t('NCR Record')}
      contextIcon="ncr"
    >
      {/* NCR Header */}
      <section className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[13px] text-primary px-2 py-0.5 rounded bg-primary-90/50">
              {ncr.code}
            </span>
            <StatusBadge status={ncr.status} />
            <span className="inline-flex items-center gap-1">
              <SeverityText severity={ncr.severity} />
              <span className="text-xs text-on-surface-variant">{t("Severity")}</span>
            </span>
          </div>
          <h1 className="font-headline text-2xl font-semibold text-on-surface mt-1 text-balance">
            {t(ncr.title)}
          </h1>
          <p className="text-[13px] text-on-surface-variant">
            {project?.name} / {site?.name}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {canReviewNcr(currentUser.role) && ncr.status === 'Pending Review' && (
            <button
              type="button"
              onClick={() => navigate({ screen: 'review-ncr', ncrId: ncr.id })}
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container whitespace-nowrap"
            >
              <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
              <span>{t("Review NCR")}</span>
            </button>
          )}

          {(ncr.status === 'Draft' ||
            ncr.status === 'Assigned' ||
            ncr.status === 'In Progress' ||
            ncr.status === 'Reopened') && (
            <>
              {canAssignWork(currentUser.role) && <button
                type="button"
                onClick={() => setAssignOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded border border-outline-variant bg-surface-container-lowest text-on-surface text-sm font-medium hover:bg-surface-container-low whitespace-nowrap"
              >
                <UserCheck className="w-4 h-4" aria-hidden="true" />
                <span>{ncr.assignedTo === 'Unassigned' ? t('Assign Owner') : t('Reassign')}</span>
              </button>}
              {canResolveNcr(currentUser.role) && <button
                type="button"
                onClick={() => {
                  setCorrectiveText(ncr.correctiveAction || '');
                  setResolveOpen(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container whitespace-nowrap"
              >
                <Wrench className="w-4 h-4" aria-hidden="true" />
                <span>{t("Submit Resolution")}</span>
              </button>}
            </>
          )}

          {canReviewNcr(currentUser.role) && ncr.status === 'Resolved' && (
            <button
              type="button"
              onClick={() => {
                setVerifyApproved(true);
                setVerifyNotes('');
                setVerifyOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container whitespace-nowrap"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>{t("Verify NCR")}</span>
            </button>
          )}
        </div>
      </section>

      {/* Workflow Lifecycle Visualization */}
      <section
        aria-label={t("NCR Lifecycle")}
        className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-title text-base font-semibold text-on-surface">{t("Workflow Lifecycle")}</h2>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`px-2 py-0.5 rounded text-[11px] font-semibold whitespace-nowrap ${
                ncr.status === 'Rejected / False Positive'
                  ? 'bg-inverse-surface text-inverse-on-surface'
                  : 'bg-surface-variant text-on-surface-variant'
              }`}
            >
              {t("Branch: Rejected / False Positive")}
            </span>
            <span
              className={`px-2 py-0.5 rounded text-[11px] font-semibold whitespace-nowrap ${
                ncr.status === 'Reopened'
                  ? 'bg-error text-on-error'
                  : 'bg-error-container text-on-error-container'
              }`}
            >
              {t("Branch: Reopened")}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {LIFECYCLE_STEPS.map((step, idx) => {
            const isClosed = ncr.status === 'Verified / Closed';
            const isDone = isClosed || idx < activeStepIndex;
            const isCurrent = !isClosed && idx === activeStepIndex;

            if (isDone) {
              return (
                <div
                  key={step.key}
                  className="p-2.5 rounded border border-success bg-success-container/30 flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
                  <span className="text-xs font-semibold text-on-surface whitespace-nowrap">
                    {t(step.label)}
                  </span>
                </div>
              );
            }

            if (isCurrent) {
              return (
                <div
                  key={step.key}
                  className="p-2.5 rounded border-2 border-secondary bg-warning-container/50 flex items-center gap-1.5"
                >
                  {ncr.status === 'Reopened' ? (
                    <RotateCcw className="w-4 h-4 text-error shrink-0" aria-hidden="true" />
                  ) : (
                    <Wrench className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
                  )}
                  <span className="text-xs font-semibold text-on-warning-container whitespace-nowrap">
                    {t(step.label)}
                    {ncr.status === 'Reopened' ? t(' (Reopened)') : ''}
                  </span>
                </div>
              );
            }

            return (
              <div
                key={step.key}
                className="p-2.5 rounded border border-outline-variant bg-surface flex items-center gap-1.5"
              >
                <Circle className="w-4 h-4 text-outline shrink-0" aria-hidden="true" />
                <span className="text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                  {t(step.label)}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 flex flex-col gap-4">
          {/* 1. NCR Information */}
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-3">
            <h2 className="font-title text-base font-semibold text-on-surface">
              {t("1. NCR Information")}
            </h2>
            <p className="text-sm text-on-surface-variant leading-relaxed text-pretty whitespace-pre-line">
              {t(ncr.description)}
            </p>
            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-outline-variant">
              <div>
                <dt className="text-[11px] font-medium text-on-surface-variant">{t("Category")}</dt>
                <dd className="text-[13px] text-on-surface">{t(ncr.category)}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium text-on-surface-variant">{t("Location")}</dt>
                <dd className="text-[13px] text-on-surface">{ncr.locationSummary}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium text-on-surface-variant">
                  {t("Reporter & Created")}
                </dt>
                <dd className="text-[13px] text-on-surface">
                  {ncr.reporter} · {ncr.createdDisplay}
                </dd>
              </div>
            </dl>
          </article>

          {/* 2. Checklist — NCR dựa trên bộ checklist nào và mắc lỗi ở những điều nào */}
          {surveyChecklist && (
            <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-title text-base font-semibold text-on-surface">
                  {t('Based Checklist')}
                </h2>
                <button
                  type="button"
                  onClick={() => navigate({ screen: 'checklists' })}
                  className="text-xs font-medium text-primary hover:underline whitespace-nowrap"
                >
                  {t('Checklist Management')}
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[13px] text-primary px-2 py-0.5 rounded bg-primary-90/50">
                  {surveyChecklist.code}
                </span>
                <span className="text-[13px] font-medium text-on-surface">{surveyChecklist.name}</span>
              </div>
              <p className="text-xs text-on-surface-variant">
                {t('Legal basis')}: {surveyChecklist.legalRefs || '—'}
              </p>
              {failedChecklistItems.length > 0 ? (
                <div className="rounded-md border border-error/40 bg-error-container/20 divide-y divide-error/30 overflow-hidden">
                  <div className="px-3 py-2 text-[11px] font-semibold text-on-error-container flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                    {t('Failed items in this checklist')}
                  </div>
                  {failedChecklistItems.map((item) => (
                    <div key={item.id} className="px-3 py-2.5 flex items-start gap-2.5">
                      <AlertTriangle className="w-4 h-4 text-error shrink-0 mt-0.5" aria-hidden="true" />
                      <div className="flex flex-col min-w-0">
                        <span className="text-[13px] text-on-surface">{item.content}</span>
                        {item.legalRef && (
                          <span className="text-[11px] text-on-surface-variant">{item.legalRef}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-on-surface-variant">{t('No failed items recorded.')}</p>
              )}
            </article>
          )}

          {/* 3. Corrective Action */}
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-3">
            <h2 className="font-title text-base font-semibold text-on-surface">
              {t("3. Corrective Action")}
            </h2>
            {ncr.correctiveAction ? (
              <>
                <p className="text-sm text-on-surface-variant leading-relaxed text-pretty">
                  {ncr.correctiveAction}
                </p>
                <span className="font-mono text-xs text-on-surface-variant tabular-nums">
                  {t("Resolution Date:")} {ncr.resolutionDate} {t("· Submitted by")} {ncr.resolvedBy}
                </span>
              </>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[13px] text-on-surface-variant">
                  {t("Corrective action has not been submitted yet.")}
                </p>
                {canResolveNcr(currentUser.role) && ncr.status !== 'Verified / Closed' &&
                  ncr.status !== 'Rejected / False Positive' && (
                    <button
                      type="button"
                      onClick={() => setResolveOpen(true)}
                      className="px-3 py-1.5 rounded border border-outline-variant text-xs font-semibold text-on-surface hover:bg-surface-container-low"
                    >
                      {t("Submit Corrective Action")}
                    </button>
                  )}
              </div>
            )}
          </article>

          {/* 4. Evidence (Before & After) */}
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
            <h2 className="font-title text-base font-semibold text-on-surface">
              {t("4. Evidence (Before & After)")}
            </h2>
            {allEvidence.length === 0 ? (
              <p className="text-[13px] text-on-surface-variant">
                {t("No before/after evidence photos attached yet.")}
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {allEvidence.map((ev) => (
                  <figure
                    key={ev.id}
                    className="border border-outline-variant rounded-md overflow-hidden bg-surface/40"
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxItem(ev)}
                      className="w-full block text-left"
                    >
                      <ResilientImage
                        src={ev.url}
                        alt={ev.caption || ev.filename}
                        className="w-full h-40 object-cover hover:opacity-95 transition-opacity"
                      />
                    </button>
                    <figcaption className="p-2.5 text-[13px] text-on-surface-variant flex items-center justify-between gap-2">
                      <span>{t(ev.caption) || ev.filename}</span>
                      {ev.kind && (
                        <span className="text-[11px] font-semibold uppercase text-primary shrink-0">
                          {t(ev.kind)}
                        </span>
                      )}
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}
          </article>

          {/* Workflow History */}
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
            <h2 className="font-title text-base font-semibold text-on-surface">{t("Workflow History")}</h2>
            <ul className="flex flex-col gap-3 divide-y divide-outline-variant">
              {ncr.history.map((h, idx) => (
                <li
                  key={h.id}
                  className={`${idx === 0 ? 'pt-0' : 'pt-3'} flex justify-between gap-3`}
                >
                  <div>
                    <span className="text-xs font-semibold text-on-surface block">{t(h.title)}</span>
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
          {/* 2. Assignment */}
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-3">
            <h2 className="font-title text-base font-semibold text-on-surface">{t("2. Assignment")}</h2>
            <dl className="flex flex-col gap-3 divide-y divide-outline-variant">
              <div className="pt-0 flex justify-between gap-2">
                <dt className="text-[13px] text-on-surface-variant">{t("Responsible")}</dt>
                <dd className="text-xs font-semibold text-on-surface">{ncr.assignedTo}</dd>
              </div>
              <div className="pt-3 flex justify-between gap-2">
                <dt className="text-[13px] text-on-surface-variant">{t("Assigned By")}</dt>
                <dd className="text-xs font-semibold text-on-surface">{ncr.assignedBy}</dd>
              </div>
              <div className="pt-3 flex justify-between gap-2">
                <dt className="text-[13px] text-on-surface-variant">{t("Assigned Date")}</dt>
                <dd className="font-mono text-xs text-on-surface tabular-nums">
                  {ncr.assignedDate}
                </dd>
              </div>
              <div className="pt-3 flex justify-between gap-2">
                <dt className="text-[13px] text-on-surface-variant">{t("Due Date")}</dt>
                <dd
                  className={`font-mono text-xs tabular-nums ${
                    ncr.isOverdue && ncr.status !== 'Verified / Closed'
                      ? 'text-error font-semibold'
                      : 'text-on-surface'
                  }`}
                >
                  {ncr.dueDate}
                </dd>
              </div>
            </dl>
          </article>

          {/* 5. Verification */}
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-3">
            <h2 className="font-title text-base font-semibold text-on-surface">{t("5. Verification")}</h2>
            <dl className="flex flex-col gap-3 divide-y divide-outline-variant">
              <div className="pt-0 flex justify-between gap-2">
                <dt className="text-[13px] text-on-surface-variant">{t("QA/QC Reviewer")}</dt>
                <dd className="text-xs font-semibold text-on-surface">
                  {ncr.verificationReviewer || t('Elena Vance')}
                </dd>
              </div>
              <div className="pt-3 flex justify-between gap-2">
                <dt className="text-[13px] text-on-surface-variant">{t("Result")}</dt>
                <dd
                  className={`text-xs font-semibold ${
                    ncr.status === 'Verified / Closed'
                      ? 'text-success'
                      : ncr.status === 'Reopened'
                      ? 'text-error'
                      : 'text-secondary'
                  }`}
                >
                  {ncr.verificationResult ? t(ncr.verificationResult) : t('Pending')}
                </dd>
              </div>
              <div className="pt-3 flex justify-between gap-2">
                <dt className="text-[13px] text-on-surface-variant">{t("Verification Date")}</dt>
                <dd className="font-mono text-xs text-on-surface-variant tabular-nums">
                  {ncr.verificationDate || '—'}
                </dd>
              </div>
            </dl>
            {ncr.reviewerNotes && (
              <div className="pt-3 border-t border-outline-variant text-xs text-on-surface-variant">
                <span className="font-semibold text-on-surface block mb-0.5">{t("Reviewer Notes")}</span>
                {ncr.reviewerNotes}
              </div>
            )}
          </article>

          {/* Source Issue Link */}
          {ncr.sourceIssueId && (
            <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-2">
              <h2 className="font-title text-base font-semibold text-on-surface">{t("Source Issue")}</h2>
              <p className="text-[13px] text-on-surface-variant">
                {t("Escalated from field report")}{' '}
                <span className="font-mono text-primary">{ncr.sourceIssueCode}</span>
              </p>
              <button
                type="button"
                onClick={() => navigate({ screen: 'issue-details', issueId: ncr.sourceIssueId })}
                className="mt-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded border border-outline-variant text-xs font-semibold text-on-surface hover:bg-surface-container-low"
              >
                <span>{t("Open Source Issue")}</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </article>
          )}
        </div>
      </div>

      {/* Assign Owner Modal */}
      {assignOpen && (
        <div className="fixed inset-0 z-50 bg-scrim/50 flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ncr-assign-title"
            className="w-full max-w-md rounded-lg bg-surface-container-lowest border border-outline-variant shadow-xl overflow-hidden"
          >
            <header className="px-6 py-4 border-b border-outline-variant flex items-center justify-between">
              <h2 id="ncr-assign-title" className="font-title text-base font-semibold text-on-surface">
                {t("Assign Owner —")} {ncr.code}
              </h2>
              <button
                type="button"
                onClick={() => setAssignOpen(false)}
                aria-label={t("Close dialog")}
                className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </header>
            <form onSubmit={handleAssignSave} className="p-6 flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t("Responsible Engineer")}</span>
                <select
                  value={assignee}
                  onChange={(e) => setAssignee(e.target.value)}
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
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t("Due Date")}</span>
                <input
                  type="date"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-mono text-[13px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </label>
              <div className="pt-3 border-t border-outline-variant flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAssignOpen(false)}
                  className="px-4 py-2 rounded border border-outline-variant text-sm font-medium text-on-surface hover:bg-surface-container-low"
                >
                  {t("Cancel")}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container"
                >
                  {t("Assign & Start Remediation")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Submit Resolution Modal */}
      {resolveOpen && (
        <div className="fixed inset-0 z-50 bg-scrim/50 flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ncr-resolve-title"
            className="w-full max-w-lg rounded-lg bg-surface-container-lowest border border-outline-variant shadow-xl overflow-hidden"
          >
            <header className="px-6 py-4 border-b border-outline-variant flex items-center justify-between">
              <h2 id="ncr-resolve-title" className="font-title text-base font-semibold text-on-surface">
                {t("Submit Corrective Resolution —")} {ncr.code}
              </h2>
              <button
                type="button"
                onClick={() => setResolveOpen(false)}
                aria-label={t("Close dialog")}
                className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </header>
            <form onSubmit={handleResolveSubmit} className="p-6 flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">
                  {t("Corrective Action Implemented")}
                </span>
                <textarea
                  rows={4}
                  required
                  value={correctiveText}
                  onChange={(e) => setCorrectiveText(e.target.value)}
                  placeholder={t("Detail structural repair, replacement hardware, or re-testing measurements...")}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t("Root Cause")}</span>
                <input
                  required
                  value={rootCauseText}
                  onChange={(e) => setRootCauseText(e.target.value)}
                  placeholder={t("e.g. spacers omitted before formwork closure")}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </label>

              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold text-on-surface">{t("After-Repair Evidence")}</span>
                <div className="flex items-center gap-3">
                  <ResilientImage
                    src={afterPhotoUrl}
                    alt={t("After-repair preview")}
                    className="w-24 h-18 object-cover rounded border border-outline-variant shrink-0"
                  />
                  <label className="inline-flex items-center gap-2 px-3 py-2 rounded border border-outline-variant text-xs font-semibold text-on-surface hover:bg-surface-container-low cursor-pointer">
                    <Camera className="w-4 h-4 text-primary" aria-hidden="true" />
                    <span>{t("Upload After Photo")}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAfterFileChange}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>

              <div className="pt-3 border-t border-outline-variant flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setResolveOpen(false)}
                  className="px-4 py-2 rounded border border-outline-variant text-sm font-medium text-on-surface hover:bg-surface-container-low"
                >
                  {t("Cancel")}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container"
                >
                  {t("Submit for QA/QC Verification")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Verify NCR Modal */}
      {verifyOpen && (
        <div className="fixed inset-0 z-50 bg-scrim/50 flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ncr-verify-title"
            className="w-full max-w-md rounded-lg bg-surface-container-lowest border border-outline-variant shadow-xl overflow-hidden"
          >
            <header className="px-6 py-4 border-b border-outline-variant flex items-center justify-between">
              <h2 id="ncr-verify-title" className="font-title text-base font-semibold text-on-surface">
                {t("QA/QC Verification Sign-Off —")} {ncr.code}
              </h2>
              <button
                type="button"
                onClick={() => setVerifyOpen(false)}
                aria-label={t("Close dialog")}
                className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </header>
            <form onSubmit={handleVerifySubmit} className="p-6 flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setVerifyApproved(true)}
                  className={`px-3 py-2.5 rounded border text-xs font-semibold transition-colors ${
                    verifyApproved
                      ? 'border-success bg-success-container/40 text-on-success-container'
                      : 'border-outline-variant text-on-surface hover:bg-surface-container-low'
                  }`}
                >
                  {t("Approve & Close")}
                </button>
                <button
                  type="button"
                  onClick={() => setVerifyApproved(false)}
                  className={`px-3 py-2.5 rounded border text-xs font-semibold transition-colors ${
                    !verifyApproved
                      ? 'border-error bg-error-container/60 text-on-error-container'
                      : 'border-outline-variant text-on-surface hover:bg-surface-container-low'
                  }`}
                >
                  {t("Reopen for Rework")}
                </button>
              </div>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">
                  {t("Verification Inspection Notes")}
                </span>
                <textarea
                  rows={3}
                  required={!verifyApproved}
                  value={verifyNotes}
                  onChange={(e) => setVerifyNotes(e.target.value)}
                  placeholder={
                    verifyApproved
                      ? t('Optional sign-off comments (e.g., laser gauge cover depth 46mm verified)...')
                      : t('Specify why remediation failed QA/QC inspection...')
                  }
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </label>
              <div className="pt-3 border-t border-outline-variant flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setVerifyOpen(false)}
                  className="px-4 py-2 rounded border border-outline-variant text-sm font-medium text-on-surface hover:bg-surface-container-low"
                >
                  {t("Cancel")}
                </button>
                <button
                  type="submit"
                  className={`px-4 py-2 rounded text-sm font-medium ${
                    verifyApproved
                      ? 'bg-primary text-on-primary hover:bg-primary-container'
                      : 'bg-error text-on-error hover:opacity-90'
                  }`}
                >
                  {verifyApproved ? t('Confirm & Close NCR') : t('Reopen NCR')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lightbox */}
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
