import { useState } from 'react';
import { ResilientImage } from '@/components/ui/ResilientImage';
import { useOperations } from '@/features/operations/state/OperationsContext';

import { useLanguage } from '@/features/quality/i18n';
export function OperationsHumanReviewPpe() {
  const { t } = useLanguage();
  const {
    activeUser,
    ppeDetections,
    confirmPpeDetection,
    rejectPpeDetection,
    markPpeNeedsReview,
    navigate,
  } = useOperations();

  const [selectedId, setSelectedId] = useState(ppeDetections[0]?.id || 'ppe-1');
  const [decision, setDecision] = useState<'confirm' | 'reject' | 'review'>('confirm');
  const [actionBanner, setActionBanner] = useState<string | null>(null);

  const detection = ppeDetections.find((d) => d.id === selectedId) || ppeDetections[0];

  const handleConfirmDecision = () => {
    if (!detection) return;
    if (decision === 'reject') {
      rejectPpeDetection(detection.id);
      setActionBanner(`Marked ${detection.draftIssueCode} as False Positive. No incident created.`);
      return;
    }
    if (decision === 'review') {
      markPpeNeedsReview(detection.id);
      setActionBanner(`Flagged ${detection.draftIssueCode} as Needs Further Site Review.`);
      return;
    }
    const created = confirmPpeDetection(detection.id);
    setActionBanner(
      `Safety Incident ${created?.code || detection.createdIssueCode || 'ISS-2026-149'} created and logged by ${activeUser.fullName}.`
    );
  };

  const handleRejectDirect = () => {
    if (!detection) return;
    setDecision('reject');
    rejectPpeDetection(detection.id);
    setActionBanner(`Rejected ${detection.draftIssueCode} as False Positive.`);
  };

  if (!detection) return null;

  return (
    <main className="flex-1 p-4 lg:p-6 max-w-6xl w-full mx-auto flex flex-col gap-6">
      <section className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-headline text-[24px] leading-[32px] font-semibold tracking-[-0.25px] text-on-surface text-balance">
            {t("Human Review & Incident")}
          </h1>
          <p className="font-body text-[14px] leading-[20px] text-on-surface-variant mt-1 text-balance">
            {t("AI detections remain unconfirmed until reviewed by an authorized safety or QA/QC engineer.")}
          </p>
        </div>

        {/* Queue Switcher */}
        <div className="flex items-center gap-1.5 bg-surface-container-lowest border border-outline-variant rounded-md p-1 shrink-0">
          {ppeDetections.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSelectedId(item.id);
                setActionBanner(null);
                setDecision(item.reviewStatus === 'rejected' ? 'reject' : 'confirm');
              }}
              className={`px-3 py-1.5 rounded font-label text-[12px] font-medium whitespace-nowrap transition-colors ${
                item.id === detection.id
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:bg-surface'
              }`}
            >
              {t("Frame #")}{index + 1} · {item.siteName}
            </button>
          ))}
        </div>
      </section>

      {actionBanner && (
        <div
          role="status"
          className="px-4 py-3 rounded-md border border-success/40 bg-success-container/30 text-on-success-container flex flex-wrap items-center justify-between gap-2 font-body text-[13px]"
        >
          <span>{actionBanner}</span>
          <button
            type="button"
            onClick={() => navigate('issues')}
            className="font-label text-[12px] font-semibold underline"
          >
            {t("Open Issues / Incidents")}
          </button>
        </div>
      )}

      {/* Visual Separation: Left = AI Detection Output (Unconfirmed) | Right = Human Review & Incident Record Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: AI Model Output (Unconfirmed) */}
        <section
          aria-label={t("AI Detection Output")}
          className="lg:col-span-6 bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant pb-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">
                {t("smart_toy")}
              </span>
              <h2 className="font-title text-[16px] leading-[24px] font-semibold text-on-surface">
                {t("AI Detection Output")}
              </h2>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-info-container text-on-info-container font-label text-[11px] font-medium whitespace-nowrap">
              {detection.reviewStatus === 'confirmed'
                ? t('Human Confirmed')
                : detection.reviewStatus === 'rejected'
                ? t('Marked False Positive')
                : t('Unconfirmed Model Output')}
            </span>
          </div>

          <div className="relative rounded border border-outline-variant overflow-hidden bg-surface">
            <ResilientImage variant="operations"
              src={detection.imageUrl}
              alt={`Original uploaded image with ${detection.flaggedSubject} highlighted`}
              className="w-full h-56 object-cover"
            />
            <div
              style={{
                left: detection.boundingBox.left,
                top: detection.boundingBox.top,
                width: detection.boundingBox.width,
                height: detection.boundingBox.height,
              }}
              className="absolute border-2 border-secondary rounded-sm pointer-events-none"
            >
              <span className="absolute -top-6 left-0 px-1.5 py-0.5 bg-secondary text-on-secondary font-mono text-[12px] font-medium rounded-t whitespace-nowrap">
                {detection.boundingBox.badgeLabel}
              </span>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-2 pt-2 border-t border-outline-variant">
            <div>
              <dt className="font-label text-[11px] font-medium text-on-surface-variant">
                {t("Flagged Subject")}
              </dt>
              <dd className="font-body text-[13px] text-on-surface">{detection.flaggedSubject}</dd>
            </div>
            <div>
              <dt className="font-label text-[11px] font-medium text-on-surface-variant">
                {t("Model Confidence")}
              </dt>
              <dd className="font-mono text-[12px] font-medium text-on-surface tabular-nums">
                {detection.detectionLabel}
              </dd>
            </div>
            <div>
              <dt className="font-label text-[11px] font-medium text-on-surface-variant">
                {t("Project / Site")}
              </dt>
              <dd className="font-body text-[13px] text-on-surface">
                {detection.projectCode} · {detection.siteName}
              </dd>
            </div>
            <div>
              <dt className="font-label text-[11px] font-medium text-on-surface-variant">
                {t("Location")}
              </dt>
              <dd className="font-body text-[13px] text-on-surface">{detection.location}</dd>
            </div>
          </dl>
        </section>

        {/* Right Column: Human Review Decision & Safety Incident Preview */}
        <section
          aria-label={t("Human Verification and Incident Creation")}
          className="lg:col-span-6 bg-surface-container-lowest border-2 border-primary rounded-md p-6 shadow-sm flex flex-col gap-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant pb-2">
            <div className="flex items-center gap-2">
              <span
                className="material-symbols-outlined text-[20px] text-secondary"
                aria-hidden="true"
              >
                {t("verified_user")}
              </span>
              <h2 className="font-title text-[16px] leading-[24px] font-semibold text-on-surface">
                {t("Human Review & Incident")}
              </h2>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full font-label text-[11px] font-medium whitespace-nowrap ${
                detection.reviewStatus === 'confirmed'
                  ? 'bg-success-container text-on-success-container'
                  : 'bg-warning-container text-on-warning-container'
              }`}
            >
              {detection.reviewStatus === 'confirmed'
                ? t('Incident Logged')
                : t('Human Decision Required')}
            </span>
          </div>

          {/* Reviewer Decision Controls */}
          <fieldset className="flex flex-col gap-2">
            <legend className="font-label text-[12px] font-semibold text-on-surface">
              {t("Review Decision")}
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                { val: 'confirm' as const, label: 'Confirm Issue' },
                { val: 'reject' as const, label: 'False Positive' },
                { val: 'review' as const, label: 'Needs Review' },
              ].map((opt) => {
                const selected = decision === opt.val;
                return (
                  <label
                    key={opt.val}
                    className={`flex items-center gap-2 px-3 py-2 rounded cursor-pointer min-w-0 transition-colors ${
                      selected
                        ? 'border-2 border-secondary bg-warning-container/40'
                        : 'border border-outline-variant bg-surface/50 hover:bg-surface'
                    }`}
                  >
                    <input
                      type="radio"
                      name="review-decision"
                      value={opt.val}
                      checked={selected}
                      onChange={() => setDecision(opt.val)}
                      className="text-secondary focus:ring-secondary shrink-0"
                    />
                    <span className="font-label text-[11px] font-medium text-on-surface truncate">
                      {t(opt.label)}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Safety Incident Record Preview Before Creation */}
          <div className="rounded-md border border-outline-variant bg-surface p-4 flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-label text-[12px] font-semibold text-primary">
                {t("Safety Incident Record Preview")}
              </span>
              <span className="font-mono text-[12px] font-medium text-on-surface-variant">
                {detection.createdIssueCode || detection.draftIssueCode}
              </span>
            </div>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[13px]">
              <div className="sm:col-span-2">
                <dt className="font-label text-[11px] font-medium text-on-surface-variant">
                  {t("Issue Title")}
                </dt>
                <dd className="font-body text-[14px] text-on-surface">
                  {detection.proposedTitle}
                </dd>
              </div>
              <div>
                <dt className="font-label text-[11px] font-medium text-on-surface-variant">
                  {t("Issue Type")}
                </dt>
                <dd className="font-body text-[13px] text-on-surface">{t("Safety / PPE")}</dd>
              </div>
              <div>
                <dt className="font-label text-[11px] font-medium text-on-surface-variant">
                  {t("Severity")}
                </dt>
                <dd className="font-label text-[11px] font-medium text-secondary">
                  {detection.proposedSeverity}
                </dd>
              </div>
              <div>
                <dt className="font-label text-[11px] font-medium text-on-surface-variant">
                  {t("Confirmed By")}
                </dt>
                <dd className="font-body text-[13px] text-on-surface">
                  {detection.reviewedBy || `${activeUser.fullName} (${activeUser.role})`}
                </dd>
              </div>
              <div>
                <dt className="font-label text-[11px] font-medium text-on-surface-variant">
                  {t("Attached Evidence")}
                </dt>
                <dd className="font-mono text-[12px] font-medium text-on-surface truncate">
                  {detection.imageFileName}
                </dd>
              </div>
            </dl>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-outline-variant">
            <button
              type="button"
              onClick={handleRejectDirect}
              className="px-4 py-2 rounded border border-outline bg-surface-container-lowest text-on-surface font-label text-[12px] font-semibold hover:bg-surface"
            >
              {t("Reject False Positive")}
            </button>
            <button
              type="button"
              onClick={handleConfirmDecision}
              className="px-4 py-2 rounded bg-secondary text-on-secondary font-label text-[12px] font-semibold hover:opacity-95 shadow-sm"
            >
              {decision === 'reject'
                ? t('Confirm False Positive')
                : decision === 'review'
                ? t('Save Needs Review')
                : t('Create Safety Incident')}
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
