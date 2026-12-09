import { useState, type FormEvent } from 'react';
import type { AppRoute, NcrRecord } from '@/types/inspection';
import { ResilientImage } from '@/components/ui/ResilientImage';

import { useLanguage } from '@/features/quality/i18n';
interface VerifyNcrProps {
  ncr: NcrRecord;
  onVerifyAndClose: (ncrId: string, notes: string) => void;
  onReopenNcr: (ncrId: string, notes: string) => void;
  onNavigate: (route: AppRoute) => void;
  onViewEvidenceForNcr: (ncrId: string) => void;
}

export function VerifyNcr({
  ncr,
  onVerifyAndClose,
  onReopenNcr,
  onNavigate,
  onViewEvidenceForNcr,
}: VerifyNcrProps) {
  const { t } = useLanguage();
  const [verificationNotes, setVerificationNotes] = useState(ncr.verificationNotes || '');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isAlreadyClosed = ncr.status === 'Verified / Closed';

  const handleVerifySubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    onVerifyAndClose(ncr.id, verificationNotes.trim() || 'Verified on site. Compliant.');
  };

  const handleReopenClick = () => {
    if (!verificationNotes.trim()) {
      setErrorMsg('Please enter verification notes explaining why this NCR is being reopened.');
      return;
    }
    setErrorMsg(null);
    onReopenNcr(ncr.id, verificationNotes.trim());
  };

  return (
    <div className="max-w-5xl w-full mx-auto flex flex-col gap-gutter-lg">
      {/* Explicit Resolved vs Verified Distinction Banner */}
      {isAlreadyClosed ? (
        <div
          role="status"
          className="flex items-center gap-gutter-sm px-gutter-md py-3 rounded-md border border-success bg-success-container text-on-success-container"
        >
          <span className="material-symbols-outlined text-[20px] shrink-0" aria-hidden="true">
            {t("verified")}
          </span>
          <span className="font-body text-body-sm">
            <strong>{t("Status: Verified / Closed.")}</strong> {t("Independent QA/QC inspection confirmed corrective action compliance.")}
          </span>
        </div>
      ) : (
        <div
          role="status"
          className="flex items-center gap-gutter-sm px-gutter-md py-3 rounded-md border border-outline-variant bg-warning-container text-on-warning-container"
        >
          <span className="material-symbols-outlined text-[20px] shrink-0" aria-hidden="true">
            {t("build_circle")}
          </span>
          <span className="font-body text-body-sm">
            <strong>{t("Status: Resolved (Not Yet Closed).")}</strong> {t("Contractor resolution requires independent QA/QC verification before moving to")} <strong>{t("Verified / Closed")}</strong>.
          </span>
        </div>
      )}

      <section className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span className="font-mono text-mono-md text-primary">{ncr.id}</span>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-label text-label-md ${
                isAlreadyClosed
                  ? 'bg-success-container text-on-success-container'
                  : 'bg-warning-container text-on-warning-container'
              }`}
            >
              {t(ncr.status)}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onViewEvidenceForNcr(ncr.id)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-outline-variant bg-surface-container-lowest text-primary font-label text-label-sm hover:bg-surface"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              {t("photo_library")}
            </span>
            <span>{t("Open Linked Evidence")}</span>
          </button>
        </div>

        <h1 className="font-headline text-headline-lg text-on-surface mt-1">
          {t("QA/QC Verification:")} {t(ncr.title)}
        </h1>
        <p className="font-body text-body-sm text-on-surface-variant">
          {t("Responsible:")} {ncr.assigneeName || t('Unassigned')} {t("· Due Date:")} {ncr.dueDate}
        </p>
      </section>

      {/* Original Issue vs Corrective Action */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-lg text-on-surface">{t("Original Issue")}</h2>
          <p className="font-body text-body-sm text-on-surface-variant">{ncr.originalSummary}</p>
          <ResilientImage variant="inspection"
            src={ncr.beforeImageUrl}
            alt={t("Before repair evidence")}
            fallbackLabel="Before repair evidence"
            className="w-full h-44 object-cover rounded border border-outline-variant mt-1"
          />
          <span className="font-label text-label-sm text-on-surface-variant">
            {t("Before Evidence ·")} {ncr.beforeDate}
          </span>
        </article>

        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-lg text-on-surface">{t("Corrective Action")}</h2>
          <p className="font-body text-body-sm text-on-surface-variant">
            {ncr.correctiveAction ||
              t('Rebar cage realigned and 45mm heavy-duty spacers installed at 600mm centers; laser gauge verified.')}
          </p>
          <ResilientImage variant="inspection"
            src={ncr.afterImageUrl}
            alt={t("After repair evidence")}
            fallbackLabel="After repair evidence"
            className="w-full h-44 object-cover rounded border border-outline-variant mt-1"
          />
          <span className="font-label text-label-sm text-success">
            {t("After Evidence ·")} {ncr.afterDate || t('Dec 03, 2026')}
          </span>
        </article>
      </div>

      {/* QA/QC Verification Decision */}
      <form
        onSubmit={handleVerifySubmit}
        className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
      >
        <h2 className="font-title text-title-lg text-on-surface">{t("QA/QC Verification Sign-Off")}</h2>

        {errorMsg && (
          <div
            role="alert"
            className="flex items-center gap-2 px-3 py-2.5 rounded border border-error bg-error-container text-on-error-container font-body text-body-sm"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {t("error")}
            </span>
            <span>{errorMsg}</span>
          </div>
        )}

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface">
            {t("Verification Notes (Required when reopening)")}
          </span>
          <textarea
            rows={3}
            value={verificationNotes}
            onChange={(e) => {
              setVerificationNotes(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            placeholder={t("Record on-site re-inspection measurements and verification outcome...")}
            className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
          <button
            type="button"
            onClick={() => onNavigate('ncr')}
            className="px-gutter-md py-gutter-sm rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-md hover:bg-surface"
          >
            {t("Back to NCR List")}
          </button>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={handleReopenClick}
              className="px-gutter-md py-gutter-sm rounded bg-error text-on-error font-label text-label-lg hover:bg-on-error-container"
            >
              {t("Reopen for Further Action")}
            </button>
            {!isAlreadyClosed && (
              <button
                type="submit"
                className="px-gutter-md py-gutter-sm rounded bg-success text-on-success font-label text-label-lg hover:bg-on-success-container"
              >
                {t("Verify and Close")}
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
