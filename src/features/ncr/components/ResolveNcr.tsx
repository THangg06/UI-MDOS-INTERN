import { useState, type ChangeEvent, type FormEvent } from 'react';
import { STITCH_IMAGES } from '@/features/inspection/data/sampleData';
import type { AppRoute, NcrRecord } from '@/types/inspection';
import { ResilientImage } from '@/components/ui/ResilientImage';

import { useLanguage } from '@/features/quality/i18n';
interface ResolveNcrProps {
  ncr: NcrRecord;
  onSubmitResolution: (
    ncrId: string,
    correctiveAction: string,
    resolutionNotes: string,
    completionDate: string,
    afterImageUrl: string,
    afterFilename: string
  ) => void;
  onNavigate: (route: AppRoute) => void;
}

export function ResolveNcr({ ncr, onSubmitResolution, onNavigate }: ResolveNcrProps) {
  const { t } = useLanguage();
  const [correctiveAction, setCorrectiveAction] = useState(
    ncr.correctiveAction ||
      'Re-torqued all four anchor bolts on Truss T4 using calibrated hydraulic wrench to 240 Nm and applied torque-seal witness marks.'
  );
  const [resolutionNotes, setResolutionNotes] = useState(
    ncr.resolutionNotes || 'Calibration certificate #CAL-8821 attached.'
  );
  const [completionDate, setCompletionDate] = useState(ncr.completionDate || '2026-12-03');
  const [afterImageUrl, setAfterImageUrl] = useState(
    ncr.afterImageUrl || STITCH_IMAGES.rebarFixed
  );
  const [afterFilename, setAfterFilename] = useState(ncr.afterFilename || 'truss_t4_repaired.jpg');

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAfterFilename(file.name);
    setAfterImageUrl(URL.createObjectURL(file));
    e.target.value = '';
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmitResolution(
      ncr.id,
      correctiveAction,
      resolutionNotes,
      completionDate,
      afterImageUrl,
      afterFilename
    );
  };

  return (
    <div className="max-w-4xl w-full mx-auto flex flex-col gap-gutter-lg">
      <section>
        <div className="flex items-center gap-gutter-sm">
          <span className="font-mono text-mono-md text-primary">{ncr.id}</span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary-90 text-primary-10 font-label text-label-md">
            {t(ncr.status)}
          </span>
        </div>
        <h1 className="font-headline text-headline-lg text-on-surface mt-1">{t("Submit Resolution")}</h1>
        <p className="font-body text-body-md text-on-surface-variant mt-1">
          {t("Document completed corrective actions and upload evidence for QA/QC verification.")}
        </p>
      </section>

      {/* Original Issue Reference */}
      <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col gap-1">
        <span className="font-label text-label-sm text-on-surface-variant">
          {t("Original Issue Reference")}
        </span>
        <h2 className="font-title text-title-md text-on-surface">{t(ncr.title)}</h2>
        <p className="font-body text-body-sm text-on-surface-variant">{ncr.originalSummary}</p>
      </article>

      {/* Resolution Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
      >
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface">
            {t("Corrective Action Description")}
          </span>
          <textarea
            rows={3}
            required
            value={correctiveAction}
            onChange={(e) => setCorrectiveAction(e.target.value)}
            className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface">{t("Resolution Notes")}</span>
          <textarea
            rows={2}
            value={resolutionNotes}
            onChange={(e) => setResolutionNotes(e.target.value)}
            placeholder={t("Additional test or calibration notes...")}
            className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </label>

        <label className="flex flex-col gap-1.5 max-w-xs">
          <span className="font-label text-label-md text-on-surface">{t("Completion Date")}</span>
          <input
            type="date"
            required
            value={completionDate}
            onChange={(e) => setCompletionDate(e.target.value)}
            className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-mono text-mono-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </label>

        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface">
            {t("Upload Corrective Evidence")}
          </span>
          <label className="flex flex-col items-center justify-center gap-1 rounded-md border border-dashed border-outline bg-surface-container-low/40 px-4 py-5 text-center cursor-pointer hover:bg-surface-container-low">
            <span className="material-symbols-outlined text-[24px] text-primary" aria-hidden="true">
              {t("cloud_upload")}
            </span>
            <span className="font-label text-label-lg text-primary">
              {t("Upload after-repair photos")}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
          <div className="mt-2 flex items-center gap-gutter-sm p-2.5 rounded border border-outline-variant bg-surface/50 max-w-sm">
            <ResilientImage variant="inspection"
              src={afterImageUrl}
              alt={t("Corrective evidence preview")}
              fallbackLabel={afterFilename}
              className="w-16 h-12 object-cover rounded shrink-0"
            />
            <span className="font-mono text-mono-sm text-on-surface truncate">{afterFilename}</span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
          <button
            type="button"
            onClick={() => onNavigate('ncr')}
            className="px-gutter-md py-gutter-sm rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-lg hover:bg-surface-container-low"
          >
            {t("Cancel")}
          </button>
          <button
            type="submit"
            className="px-gutter-md py-gutter-sm rounded bg-secondary text-on-secondary font-label text-label-lg hover:bg-warning"
          >
            {t("Submit for Verification")}
          </button>
        </div>
      </form>
    </div>
  );
}
