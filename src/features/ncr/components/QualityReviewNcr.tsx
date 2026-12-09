import { useLanguage } from '@/features/quality/i18n';
import { useState } from 'react';
import { HelpCircle } from 'lucide-react';
import { QualityLayout } from '@/components/layout/QualityLayout';
import { ResilientImage } from '@/components/ui/ResilientImage';
import { SeverityText, StatusBadge } from '@/components/ui/StatusBadge';
import { useQuality } from '@/features/quality/state/QualityContext';

type ReviewDecision =
  | 'Confirm and Proceed'
  | 'Request Additional Information'
  | 'Reject / False Positive';

export function QualityReviewNcr() {
  const { t } = useLanguage();
  const { state, route, navigate, reviewNcrDecision } = useQuality();

  const ncr =
    state.ncrs.find((n) => n.id === route.ncrId) ||
    state.ncrs.find((n) => n.status === 'Pending Review') ||
    state.ncrs[0];

  const project = state.projects.find((p) => p.id === ncr.projectId);
  const site = state.sites.find((s) => s.id === ncr.siteId);

  const [notes, setNotes] = useState(ncr.reviewerNotes || '');
  const [targetAssignee, setTargetAssignee] = useState(
    ncr.assignedTo !== 'Unassigned' ? ncr.assignedTo : state.users[1]?.name || 'Nguyen Van Minh'
  );
  const [confirmState, setConfirmState] = useState<{
    decision: ReviewDecision;
    title: string;
    desc: string;
  } | null>(null);

  const openConfirm = (decision: ReviewDecision, title: string, desc: string) => {
    setConfirmState({ decision, title, desc });
  };

  const handleConfirm = () => {
    if (!confirmState) return;
    reviewNcrDecision(
      ncr.id,
      confirmState.decision,
      notes.trim(),
      confirmState.decision === 'Confirm and Proceed' ? targetAssignee : undefined
    );
    setConfirmState(null);
    navigate({ screen: 'ncr-detail', ncrId: ncr.id });
  };

  return (
    <QualityLayout
      activeNav="review-ncr"
      breadcrumbs={[
        { label: 'NCR Management', onClick: () => navigate({ screen: 'ncr' }) },
        { label: `Review ${ncr.code}` },
      ]}
      contextBadge={ncr.code}
      contextIcon="ncr"
    >
      <div className="max-w-5xl w-full mx-auto flex flex-col gap-6">
        <section className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[13px] text-primary px-2 py-0.5 rounded bg-primary-90/50">
              {ncr.code}
            </span>
            <StatusBadge status={ncr.status} />
          </div>
          <h1 className="font-headline text-2xl font-semibold text-on-surface mt-1">
            {t("QA/QC Engineering Review")}
          </h1>
          <p className="text-sm text-on-surface-variant">
            {t("Evaluate the reported issue and evidence before confirming as an active NCR or rejecting as a false positive.")}
          </p>
        </section>

        {/* Original Issue Information & Evidence */}
        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
          <header className="flex items-start justify-between gap-4 border-b border-outline-variant pb-3">
            <div>
              <h2 className="font-title text-base font-semibold text-on-surface">{t(ncr.title)}</h2>
              <p className="text-[13px] text-on-surface-variant">
                {project?.code} / {site?.name.split('—')[0].trim()} · {ncr.locationSummary}
              </p>
            </div>
            <div className="flex items-center gap-1 shrink-0 whitespace-nowrap">
              <SeverityText severity={ncr.severity} />
              <span className="text-xs text-on-surface-variant">{t("Severity")}</span>
            </div>
          </header>

          <p className="text-sm text-on-surface-variant leading-relaxed text-pretty">
            {t(ncr.description)}
          </p>

          {ncr.evidenceBefore.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {ncr.evidenceBefore.map((ev) => (
                <figure
                  key={ev.id}
                  className="rounded border border-outline-variant overflow-hidden bg-surface/40"
                >
                  <ResilientImage
                    src={ev.url}
                    alt={ev.caption || ev.filename}
                    className="w-full h-44 object-cover"
                  />
                  <figcaption className="px-3 py-2 text-xs text-on-surface-variant">
                    {t(ev.caption) || ev.filename}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </article>

        {/* QA/QC Review Decision Panel */}
        <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
          <h2 className="font-title text-base font-semibold text-on-surface">{t("Review Decision")}</h2>

          <label className="flex flex-col gap-1.5 sm:max-w-sm">
            <span className="text-xs font-semibold text-on-surface">
              {t("Target Assignee (if Confirming)")}
            </span>
            <select
              value={targetAssignee}
              onChange={(e) => setTargetAssignee(e.target.value)}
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
            <span className="text-xs font-semibold text-on-surface">{t("Reviewer Notes")}</span>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t("Document technical review findings or reason for rejection...")}
              className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </label>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-outline-variant">
            <button
              type="button"
              onClick={() =>
                openConfirm(
                  'Reject / False Positive',
                  'Reject / False Positive',
                  `Mark ${ncr.code} as Rejected / False Positive?`
                )
              }
              className="px-4 py-2 rounded border border-outline-variant bg-surface-container-lowest text-on-surface text-sm font-medium hover:bg-surface-container-low"
            >
              {t("Reject / False Positive")}
            </button>
            <button
              type="button"
              onClick={() =>
                openConfirm(
                  'Request Additional Information',
                  'Request Additional Information',
                  `Return ${ncr.code} to reporter for additional evidence?`
                )
              }
              className="px-4 py-2 rounded border border-outline-variant bg-surface-container-lowest text-on-surface text-sm font-medium hover:bg-surface-container-low"
            >
              {t("Request Additional Info")}
            </button>
            <button
              type="button"
              onClick={() =>
                openConfirm(
                  'Confirm and Proceed',
                  'Confirm and Proceed',
                  `Confirm ${ncr.code} and assign to ${targetAssignee}?`
                )
              }
              className="px-4 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container"
            >
              {t("Confirm and Proceed")}
            </button>
          </div>
        </section>
      </div>

      {/* Confirmation Alert Dialog */}
      {confirmState && (
        <div className="fixed inset-0 z-50 bg-scrim/50 flex items-center justify-center p-4">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            className="w-full max-w-md rounded-lg bg-surface-container-lowest border border-outline-variant shadow-xl overflow-hidden"
          >
            <header className="px-6 pt-6 pb-2 flex items-center gap-2.5">
              <HelpCircle className="w-6 h-6 text-primary shrink-0" aria-hidden="true" />
              <h2 id="confirm-title" className="font-title text-base font-semibold text-on-surface">
                {t(confirmState.title)}
              </h2>
            </header>
            <div className="px-6 pb-6">
              <p className="text-sm text-on-surface-variant">{t(confirmState.desc)}</p>
            </div>
            <footer className="px-6 py-4 border-t border-outline-variant bg-surface flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmState(null)}
                className="px-4 py-2 rounded border border-outline-variant bg-surface-container-lowest text-on-surface text-sm font-medium hover:bg-surface-container-low"
              >
                {t("Cancel")}
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="px-4 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container"
              >
                {t("Confirm Action")}
              </button>
            </footer>
          </div>
        </div>
      )}
    </QualityLayout>
  );
}
