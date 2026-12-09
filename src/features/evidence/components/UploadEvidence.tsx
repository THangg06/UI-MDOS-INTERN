import { useEffect, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react';
import { STITCH_IMAGES } from '@/features/inspection/data/sampleData';
import type { AppRoute, EvidenceItem, EvidenceType, IssueRecord, NcrRecord } from '@/types/inspection';
import { ResilientImage } from '@/components/ui/ResilientImage';

import { useLanguage } from '@/features/quality/i18n';
interface UploadEvidenceProps {
  ncrs: NcrRecord[];
  issues: IssueRecord[];
  currentUserName: string;
  onSaveEvidence: (newItems: EvidenceItem[]) => void;
  onNavigate: (route: AppRoute) => void;
}

interface QueuedFile {
  id: string;
  filename: string;
  sizeLabel: string;
  type: EvidenceType;
  progress: number;
  status: 'completed' | 'uploading';
  previewUrl?: string;
  isPdf?: boolean;
  fileFormat: string;
  dimensions?: string;
}

const MAX_BYTES = 10 * 1024 * 1024;

export function UploadEvidence({
  ncrs,
  issues,
  currentUserName,
  onSaveEvidence,
  onNavigate,
}: UploadEvidenceProps) {
  const { t } = useLanguage();
  const referenceOptions = [
    ...ncrs.map((n) => ({
      ref: n.id,
      title: n.title,
      projectLabel: n.projectLabel,
      siteLabel: n.siteLabel,
    })),
    ...issues
      .filter((i) => !i.linkedNcrId)
      .map((i) => ({
        ref: i.id,
        title: i.title,
        projectLabel: i.projectLabel,
        siteLabel: i.siteLabel,
      })),
  ];

  const [selectedRef, setSelectedRef] = useState(referenceOptions[0]?.ref || 'NCR-2026-041');
  const [evidenceType, setEvidenceType] = useState<EvidenceType>('Corrective Action Evidence');
  const [notes, setNotes] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(
    'tower-s10-scan-raw.tiff exceeds the 10 MB limit and is not a supported format (JPG, PNG, PDF).'
  );

  const [queue, setQueue] = useState<QueuedFile[]>([
    {
      id: 'q-1',
      filename: 'pier-b12-spacers-installed.jpg',
      sizeLabel: '1.84 MB',
      type: 'Corrective Action Evidence',
      progress: 100,
      status: 'completed',
      previewUrl: STITCH_IMAGES.rebarFixed,
      fileFormat: 'JPEG Image',
      dimensions: '2048 × 1536 px',
    },
    {
      id: 'q-2',
      filename: 'cam04-zone-a-vest-alert.jpg',
      sizeLabel: '1.12 MB',
      type: 'AI Detection Image',
      progress: 72,
      status: 'uploading',
      previewUrl: STITCH_IMAGES.aiPpeAlert,
      fileFormat: 'JPEG Image',
      dimensions: '1920 × 1080 px',
    },
  ]);

  // Progress simulation for any uploading file in the queue
  useEffect(() => {
    const hasUploading = queue.some((f) => f.status === 'uploading');
    if (!hasUploading) return;
    const timer = window.setInterval(() => {
      setQueue((prev) =>
        prev.map((item) => {
          if (item.status !== 'uploading') return item;
          const next = Math.min(100, item.progress + 14);
          return {
            ...item,
            progress: next,
            status: next >= 100 ? 'completed' : 'uploading',
          };
        })
      );
    }, 650);
    return () => window.clearInterval(timer);
  }, [queue]);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const errors: string[] = [];
    const accepted: QueuedFile[] = [];

    Array.from(files).forEach((file, idx) => {
      const ext = file.name.split('.').pop()?.toLowerCase() || '';
      const validType = ['jpg', 'jpeg', 'png', 'pdf'].includes(ext);
      if (!validType || file.size > MAX_BYTES) {
        errors.push(
          `${file.name} ${
            file.size > MAX_BYTES ? 'exceeds the 10 MB limit' : 'is not a supported format (JPG, PNG, PDF)'
          }.`
        );
        return;
      }

      const isPdf = ext === 'pdf';
      const mb = Math.max(0.12, file.size / (1024 * 1024)).toFixed(2);
      const previewUrl = !isPdf ? URL.createObjectURL(file) : undefined;
      accepted.push({
        id: `q-${Date.now()}-${idx}`,
        filename: file.name,
        sizeLabel: `${mb} MB`,
        type: evidenceType,
        progress: 35,
        status: 'uploading',
        previewUrl,
        isPdf,
        fileFormat: isPdf ? 'PDF Document' : ext === 'png' ? 'PNG Image' : 'JPEG Image',
        dimensions: isPdf ? undefined : '1920 × 1080 px',
      });
    });

    setValidationError(errors.length > 0 ? errors.join(' ') : null);
    if (accepted.length > 0) {
      setQueue((prev) => [...prev, ...accepted]);
    }
  };

  const handleFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const removeQueuedFile = (id: string) => {
    setQueue((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const refMeta = referenceOptions.find((r) => r.ref === selectedRef) || referenceOptions[0];
    const now = new Date();
    const isoDate = now.toISOString().slice(0, 10);
    const timeLabel = now.toLocaleDateString('en-US', { month: 'short', day: '2-digit' }) + ', 10:40';

    const newEvidence: EvidenceItem[] = queue.map((q, idx) => ({
      id: `ev-upload-${Date.now()}-${idx}`,
      filename: q.filename,
      type: q.type,
      relatedRef: refMeta.ref,
      relatedTitle: refMeta.title,
      projectLabel: refMeta.projectLabel,
      siteLabel: refMeta.siteLabel,
      uploadedBy: currentUserName,
      uploadDate: isoDate,
      uploadTimestamp: timeLabel,
      capturedAt: timeLabel,
      fileFormat: q.fileFormat,
      fileSize: q.sizeLabel,
      dimensions: q.dimensions,
      description:
        notes.trim() ||
        `${q.type} attached for ${refMeta.ref} (${refMeta.title}).`,
      imageUrl: q.previewUrl,
      isPdf: q.isPdf,
    }));

    if (newEvidence.length === 0) {
      setValidationError('Attach at least one valid JPG, PNG, or PDF file before saving.');
      return;
    }

    onSaveEvidence(newEvidence);
  };

  return (
    <div className="max-w-4xl w-full mx-auto flex flex-col gap-gutter-lg">
      <section>
        <h1 className="font-headline text-headline-lg text-on-surface">{t("Upload Evidence")}</h1>
        <p className="font-body text-body-md text-on-surface-variant mt-1">
          {t("Attach inspection photos, corrective action proof, or AI detection snapshots to an issue or NCR.")}
        </p>
      </section>

      <form
        onSubmit={handleSubmit}
        className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-lg"
      >
        {/* Context & Evidence Type Classification */}
        <div className="flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="related-record" className="font-label text-label-md text-on-surface">
              {t("Related Issue / NCR")}
            </label>
            <select
              id="related-record"
              value={selectedRef}
              onChange={(e) => setSelectedRef(e.target.value)}
              className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
            >
              {referenceOptions.map((opt) => (
                <option key={opt.ref} value={opt.ref}>
                  {opt.ref} · {t(opt.title)}
                </option>
              ))}
            </select>
          </div>

          <fieldset className="flex flex-col gap-1.5">
            <legend className="font-label text-label-md text-on-surface">{t("Evidence Type")}</legend>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm mt-1">
              {(
                [
                  'Original Evidence',
                  'Corrective Action Evidence',
                  'AI Detection Image',
                ] as EvidenceType[]
              ).map((optionType) => {
                const checked = evidenceType === optionType;
                return (
                  <label
                    key={optionType}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded cursor-pointer transition-colors ${
                      checked
                        ? 'border-2 border-primary bg-primary-90/30'
                        : 'border border-outline-variant bg-surface/50 hover:bg-surface'
                    }`}
                  >
                    <input
                      type="radio"
                      name="evidence-type"
                      value={optionType}
                      checked={checked}
                      onChange={() => setEvidenceType(optionType)}
                      className="text-primary focus:ring-primary"
                    />
                    <span
                      className={`font-label text-label-md whitespace-nowrap ${
                        checked ? 'text-primary' : 'text-on-surface'
                      }`}
                    >
                      {optionType}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </div>

        {/* Drag & Drop Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-md p-gutter-lg flex flex-col items-center justify-center text-center gap-gutter-sm transition-colors ${
            isDragging
              ? 'border-primary bg-surface-container-low'
              : 'border-outline-variant bg-surface/50'
          }`}
        >
          <div className="w-12 h-12 rounded-full bg-primary-90/60 text-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
              {t("cloud_upload")}
            </span>
          </div>
          <div>
            <p className="font-title text-title-md text-on-surface">{t("Drop evidence files here")}</p>
            <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
              {t("Supported formats: JPG, PNG, PDF · Maximum 10 MB per file")}
            </p>
          </div>
          <label className="mt-1 inline-flex items-center gap-1.5 px-gutter-md py-gutter-sm rounded border border-outline bg-surface-container-lowest text-on-surface font-label text-label-md hover:bg-surface cursor-pointer">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {t("folder_open")}
            </span>
            <span>{t("Browse Files")}</span>
            <input
              type="file"
              multiple
              accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
              onChange={handleFileInput}
              className="sr-only"
            />
          </label>
        </div>

        {/* Validation Error Banner */}
        {validationError && (
          <div
            role="alert"
            className="flex items-start justify-between gap-gutter-sm px-gutter-md py-3 rounded-md border border-error bg-error-container text-on-error-container"
          >
            <div className="flex items-start gap-gutter-sm">
              <span
                className="material-symbols-outlined text-[20px] shrink-0 mt-0.5"
                aria-hidden="true"
              >
                {t("error")}
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-label-md">{t("1 file could not be added")}</span>
                <span className="font-body text-body-sm">{validationError}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setValidationError(null)}
              aria-label={t("Dismiss validation alert")}
              className="p-1 rounded hover:bg-error/10 shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {t("close")}
              </span>
            </button>
          </div>
        )}

        {/* Upload Queue */}
        <section aria-label={t("Selected Files")} className="flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-md text-on-surface tabular-nums">
            {t("Attached Files (")}{queue.length})
          </h2>

          {queue.length === 0 ? (
            <div className="border border-outline-variant rounded-md p-gutter-md text-center font-body text-body-sm text-on-surface-variant">
              {t("No files attached yet. Browse or drop files above to add evidence.")}
            </div>
          ) : (
            queue.map((file) => {
              const isCompleted = file.status === 'completed';
              const badgeClass =
                file.type === 'Corrective Action Evidence'
                  ? 'bg-success-container text-on-success-container'
                  : file.type === 'AI Detection Image'
                  ? 'bg-warning-container text-on-warning-container'
                  : 'bg-info-container text-on-info-container';

              return (
                <div
                  key={file.id}
                  className="border border-outline-variant rounded-md p-gutter-sm flex flex-col sm:flex-row sm:items-center gap-gutter-md bg-surface-container-lowest"
                >
                  {file.isPdf ? (
                    <div className="w-16 h-16 rounded border border-outline-variant bg-surface flex items-center justify-center shrink-0">
                      <span
                        className="material-symbols-outlined text-[28px] text-primary"
                        aria-hidden="true"
                      >
                        {t("picture_as_pdf")}
                      </span>
                    </div>
                  ) : (
                    <ResilientImage variant="inspection"
                      src={file.previewUrl}
                      alt={`Preview of ${file.filename}`}
                      fallbackLabel={file.filename}
                      className="w-16 h-16 rounded object-cover border border-outline-variant shrink-0"
                    />
                  )}

                  <div className="flex-1 min-w-0 flex flex-col gap-1">
                    <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                      <span className="font-label text-label-md text-on-surface truncate">
                        {file.filename}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${badgeClass}`}
                      >
                        {t(file.type)}
                      </span>
                    </div>

                    <div className="w-full h-1.5 rounded-full bg-surface-variant overflow-hidden">
                      <div
                        className={`h-full transition-all duration-200 ${
                          isCompleted ? 'bg-success' : 'bg-primary'
                        }`}
                        style={{ width: `${file.progress}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-on-surface-variant">
                      <span className="font-mono text-mono-sm tabular-nums">
                        {file.sizeLabel} ·{' '}
                        {isCompleted ? t('100% Uploaded') : `${file.progress}% Uploading...`}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeQueuedFile(file.id)}
                        className="inline-flex items-center gap-1 text-error font-label text-label-sm hover:underline"
                      >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                          {isCompleted ? t('delete') : t('close')}
                        </span>
                        <span>{isCompleted ? t('Remove') : t('Cancel')}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </section>

        {/* Description */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="evidence-notes" className="font-label text-label-md text-on-surface">
            {t("Evidence Description (Optional)")}
          </label>
          <textarea
            id="evidence-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t("Add context on inspection location, measurement readings, or corrective work...")}
            className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </div>

        {/* Form Actions */}
        <div className="pt-gutter-md border-t border-outline-variant flex items-center justify-end gap-gutter-sm">
          <button
            type="button"
            onClick={() => onNavigate('evidence')}
            className="px-gutter-md py-gutter-sm rounded border border-outline bg-surface-container-lowest text-on-surface font-label text-label-lg hover:bg-surface"
          >
            {t("Cancel")}
          </button>
          <button
            type="submit"
            className="px-gutter-md py-gutter-sm rounded bg-secondary text-on-secondary font-label text-label-lg hover:opacity-95 shadow-sm"
          >
            {t("Save Evidence")}
          </button>
        </div>
      </form>
    </div>
  );
}
