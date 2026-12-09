import { useState, type FormEvent } from 'react';
import type { AppRoute, PpeBoundingBox, PpeInspectionRecord } from '@/types/inspection';

import { useLanguage } from '@/features/quality/i18n';
interface PpePersonReviewProps {
  inspection: PpeInspectionRecord;
  currentUserName: string;
  onSubmitPersonDecision: (
    personId: string,
    decision: 'Confirmed Compliant' | 'Confirmed Violation' | 'Inconclusive / Dismissed',
    note: string,
    createIssue: boolean
  ) => void;
  onNavigate: (route: AppRoute) => void;
}

export function PpePersonReview({
  inspection,
  currentUserName,
  onSubmitPersonDecision,
  onNavigate,
}: PpePersonReviewProps) {
  const { t } = useLanguage();
  const defaultReviewTarget =
    inspection.persons.find((p) => p.reviewStatus !== 'PPE Detected' && !p.humanDecision)?.id ||
    inspection.persons[1]?.id ||
    inspection.persons[0]?.id ||
    null;

  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [decision, setDecision] = useState<
    'Confirmed Compliant' | 'Confirmed Violation' | 'Inconclusive / Dismissed'
  >('Confirmed Violation');
  const [note, setNote] = useState('');
  const [createIssue, setCreateIssue] = useState(true);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const activePerson: PpeBoundingBox | undefined = inspection.persons.find(
    (p) => p.id === reviewingId
  );

  const openReviewFor = (person: PpeBoundingBox) => {
    setReviewingId(person.id);
    setDecision(
      person.humanDecision ||
        (person.reviewStatus === 'Possible Missing Helmet'
          ? 'Confirmed Violation'
          : 'Inconclusive / Dismissed')
    );
    setNote(person.humanNote || person.notes || '');
    setCreateIssue(person.reviewStatus === 'Possible Missing Helmet');
    setSavedNotice(null);
  };

  const handleReviewSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!activePerson) return;
    onSubmitPersonDecision(activePerson.id, decision, note, createIssue && decision === 'Confirmed Violation');
    setSavedNotice(
      `${activePerson.label} marked as "${decision}" by ${currentUserName}.${
        createIssue && decision === 'Confirmed Violation'
          ? ' Safety incident logged in Issues / Incidents.'
          : ''
      }`
    );
    setReviewingId(null);
  };

  return (
    <div className="max-w-6xl w-full mx-auto flex flex-col gap-gutter-lg">
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-on-surface">{t("PPE Person Review")}</h1>
          <p className="font-body text-body-md text-on-surface-variant mt-1 text-balance">
            {t("Individual model predictions for each detected person. Uncertain results are flagged for human review, never marked as confirmed violations.")}
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('ai-ppe-visualization')}
            className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-sm rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-md hover:bg-surface whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {t("crop_free")}
            </span>
            <span>{t("Bounding Boxes")}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              const target =
                inspection.persons.find((p) => p.id === defaultReviewTarget) ||
                inspection.persons[0];
              if (target) openReviewFor(target);
            }}
            className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container shrink-0 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {t("fact_check")}
            </span>
            <span>{t("Open Human Review")}</span>
          </button>
        </div>
      </section>

      {savedNotice && (
        <div
          role="status"
          className="flex items-center justify-between gap-gutter-sm px-gutter-md py-3 rounded-md border border-success bg-success-container text-on-success-container"
        >
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {t("check_circle")}
            </span>
            <span className="font-body text-body-sm">{savedNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('issues')}
            className="font-label text-label-sm underline whitespace-nowrap"
          >
            {t("View Issues")}
          </button>
        </div>
      )}

      {/* Detected Person Result Cards */}
      <section
        aria-label={t("Detected Person Cards")}
        className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg"
      >
        {inspection.persons.map((person, idx) => {
          const shortId = `P${idx + 1}`;
          const isMissing = person.reviewStatus === 'Possible Missing Helmet';
          const isUncertain = person.reviewStatus === 'Needs Review';

          const avatarBg = isMissing
            ? 'bg-secondary text-on-secondary'
            : isUncertain
            ? 'bg-primary-container text-on-primary'
            : 'bg-primary text-on-primary';

          const statusPill = person.humanDecision
            ? person.humanDecision === 'Confirmed Violation'
              ? {
                  cls: 'bg-error-container text-on-error-container',
                  icon: 'gpp_bad',
                  label: 'Confirmed Violation',
                }
              : person.humanDecision === 'Confirmed Compliant'
              ? {
                  cls: 'bg-success-container text-on-success-container',
                  icon: 'verified',
                  label: 'Confirmed Compliant',
                }
              : {
                  cls: 'bg-surface-variant text-on-surface-variant',
                  icon: 'rule',
                  label: 'Inconclusive',
                }
            : isMissing
            ? {
                cls: 'bg-warning-container text-on-warning-container',
                icon: 'warning',
                label: 'Possible Missing Helmet',
              }
            : isUncertain
            ? {
                cls: 'bg-info-container text-on-info-container',
                icon: 'help',
                label: 'Needs Review',
              }
            : {
                cls: 'bg-success-container text-on-success-container',
                icon: 'check_circle',
                label: 'PPE Detected',
              };

          return (
            <article
              key={person.id}
              className={`bg-surface-container-lowest rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md ${
                isMissing && !person.humanDecision
                  ? 'border-2 border-secondary'
                  : 'border border-outline-variant'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-7 h-7 rounded flex items-center justify-center font-mono text-mono-sm ${avatarBg}`}
                  >
                    {shortId}
                  </span>
                  <h2 className="font-title text-title-lg text-on-surface">{t(person.label)}</h2>
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${statusPill.cls}`}
                >
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    {statusPill.icon}
                  </span>
                  {t(statusPill.label)}
                </span>
              </div>

              <dl className="flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between py-1.5 border-b border-outline-variant/60">
                  <dt className="font-label text-label-md text-on-surface-variant">{t("Helmet")}</dt>
                  <dd
                    className={`font-label text-label-md tabular-nums ${
                      person.helmetStatus === 'Detected'
                        ? 'text-success'
                        : person.helmetStatus === 'Not Detected'
                        ? 'text-secondary'
                        : 'text-on-info-container'
                    }`}
                  >
                    {person.helmetStatus} ({person.helmetConfidence}%)
                  </dd>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-outline-variant/60">
                  <dt className="font-label text-label-md text-on-surface-variant">{t("Safety Vest")}</dt>
                  <dd
                    className={`font-label text-label-md tabular-nums ${
                      person.vestStatus === 'Detected' ? 'text-success' : 'text-secondary'
                    }`}
                  >
                    {person.vestStatus} ({person.vestConfidence}%)
                  </dd>
                </div>
                <div className="flex items-center justify-between py-1.5">
                  <dt className="font-label text-label-md text-on-surface-variant">
                    {t("Person Confidence")}
                  </dt>
                  <dd className="font-mono text-mono-sm text-on-surface tabular-nums">
                    {person.personConfidence}%
                  </dd>
                </div>
              </dl>

              {person.notes && (
                <p className="font-body text-body-sm text-on-surface-variant bg-surface p-2.5 rounded border border-outline-variant">
                  {person.notes}
                </p>
              )}

              {person.humanDecision && person.humanNote && (
                <div className="bg-surface-container-low p-2.5 rounded border border-outline-variant text-body-sm text-on-surface">
                  <span className="font-label text-label-sm text-primary block">
                    {t("Reviewed by")} {person.reviewerName}:
                  </span>
                  <span>{person.humanNote}</span>
                </div>
              )}

              {(isMissing || isUncertain || person.humanDecision) && (
                <button
                  type="button"
                  onClick={() => openReviewFor(person)}
                  className={`mt-auto text-center px-3 py-2 rounded font-label text-label-md ${
                    isMissing && !person.humanDecision
                      ? 'bg-secondary text-on-secondary hover:opacity-95'
                      : 'border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface'
                  }`}
                >
                  {person.humanDecision ? t('Update Review Decision') : t('Review & Confirm')}
                </button>
              )}
            </article>
          );
        })}
      </section>

      {/* Human Review Confirmation Panel */}
      {activePerson && (
        <section
          aria-label={t("Human Review Decision Form")}
          className="bg-surface-container-lowest border-2 border-primary rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
        >
          <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
            <div>
              <h2 className="font-title text-title-lg text-on-surface">
                {t("Human Review Sign-Off —")} {t(activePerson.label)}
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                {inspection.filename} · {inspection.location}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setReviewingId(null)}
              aria-label={t("Close review form")}
              className="p-1 rounded hover:bg-surface text-on-surface-variant"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {t("close")}
              </span>
            </button>
          </div>

          <form onSubmit={handleReviewSubmit} className="flex flex-col gap-gutter-md">
            <fieldset className="flex flex-col gap-1.5">
              <legend className="font-label text-label-md text-on-surface">
                {t("Supervisor Determination")}
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm mt-1">
                {(
                  [
                    'Confirmed Compliant',
                    'Confirmed Violation',
                    'Inconclusive / Dismissed',
                  ] as const
                ).map((opt) => (
                  <label
                    key={opt}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded cursor-pointer ${
                      decision === opt
                        ? 'border-2 border-primary bg-primary-90/30'
                        : 'border border-outline-variant bg-surface/50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="human-decision"
                      checked={decision === opt}
                      onChange={() => setDecision(opt)}
                      className="text-primary focus:ring-primary"
                    />
                    <span className="font-label text-label-md text-on-surface">{opt}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            {decision === 'Confirmed Violation' && (
              <label className="flex items-center gap-2 font-body text-body-sm text-on-surface">
                <input
                  type="checkbox"
                  checked={createIssue}
                  onChange={(e) => setCreateIssue(e.target.checked)}
                  className="rounded text-secondary focus:ring-secondary"
                />
                <span>{t("Log confirmed PPE violation as an active incident in Issues / Incidents")}</span>
              </label>
            )}

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">
                {t("Inspector Verification Notes")}
              </span>
              <textarea
                rows={2}
                required
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={t("Record visual verification details (e.g., chin-strap check, occlusion clearance)...")}
                className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>

            <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
              <button
                type="button"
                onClick={() => setReviewingId(null)}
                className="px-gutter-md py-gutter-sm rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-md hover:bg-surface"
              >
                {t("Cancel")}
              </button>
              <button
                type="submit"
                className="px-gutter-md py-gutter-sm rounded bg-secondary text-on-secondary font-label text-label-md hover:opacity-95"
              >
                {t("Save Human Decision")}
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}
