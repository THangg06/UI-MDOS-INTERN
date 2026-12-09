import type { AppRoute, EvidenceItem, EvidenceType } from '@/types/inspection';
import { ResilientImage } from '@/components/ui/ResilientImage';

import { useLanguage } from '@/features/quality/i18n';
interface EvidencePreviewProps {
  item: EvidenceItem;
  allItems: EvidenceItem[];
  onSelectEvidence: (id: string) => void;
  onNavigate: (route: AppRoute) => void;
  onOpenNcr: (ncrId: string) => void;
}

const BADGE_CLASSES: Record<EvidenceType, string> = {
  'Original Evidence': 'bg-info-container text-on-info-container',
  'Corrective Action Evidence': 'bg-success-container text-on-success-container',
  'AI Detection Image': 'bg-warning-container text-on-warning-container',
  'Supporting Document': 'bg-surface-variant text-on-surface-variant',
};

export function EvidencePreview({
  item,
  allItems,
  onSelectEvidence,
  onNavigate,
  onOpenNcr,
}: EvidencePreviewProps) {
  const { t } = useLanguage();
  const groupItems = allItems.filter((e) => e.relatedRef === item.relatedRef);
  const currentGroupIndex = Math.max(
    0,
    groupItems.findIndex((e) => e.id === item.id)
  );
  const hasPrev = currentGroupIndex > 0;
  const hasNext = currentGroupIndex < groupItems.length - 1;

  const isNcrRef = item.relatedRef.startsWith('NCR-');

  return (
    <div className="max-w-6xl w-full mx-auto flex flex-col gap-gutter-lg">
      {/* Top Back & Group Navigation Bar */}
      <section className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => onNavigate('evidence')}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-md hover:bg-surface whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              {t("arrow_back")}
            </span>
            <span>{t("Back to Gallery")}</span>
          </button>
          <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
            {t("Item")} {currentGroupIndex + 1} {t("of")} {groupItems.length} {t("in")} {item.relatedRef}
          </span>
        </div>

        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            disabled={!hasPrev}
            onClick={() => hasPrev && onSelectEvidence(groupItems[currentGroupIndex - 1].id)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-md hover:bg-surface disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              {t("chevron_left")}
            </span>
            <span>{t("Previous")}</span>
          </button>
          <button
            type="button"
            disabled={!hasNext}
            onClick={() => hasNext && onSelectEvidence(groupItems[currentGroupIndex + 1].id)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-md hover:bg-surface disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <span>{t("Next")}</span>
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              {t("chevron_right")}
            </span>
          </button>
        </div>
      </section>

      {/* Preview + Metadata Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Large Image Preview & Group Strip */}
        <section
          aria-label={t("Large Evidence Preview")}
          className="lg:col-span-8 flex flex-col gap-gutter-md"
        >
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-sm shadow-sm">
            {item.isPdf ? (
              <div className="w-full h-[420px] rounded bg-surface border border-outline-variant flex flex-col items-center justify-center gap-3 p-gutter-lg text-center">
                <div className="w-16 h-16 rounded-lg bg-primary-90/50 text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[36px]" aria-hidden="true">
                    {t("picture_as_pdf")}
                  </span>
                </div>
                <div>
                  <p className="font-title text-title-lg text-on-surface">{item.filename}</p>
                  <p className="font-mono text-mono-sm text-on-surface-variant mt-1">
                    {item.fileFormat} · {item.fileSize}
                  </p>
                </div>
                <p className="font-body text-body-sm text-on-surface-variant max-w-md">
                  {t(item.description)}
                </p>
              </div>
            ) : (
              <ResilientImage variant="inspection"
                src={item.imageUrl}
                alt={item.description || item.filename}
                fallbackLabel={item.filename}
                className="w-full max-h-[520px] object-contain rounded bg-surface"
              />
            )}
          </div>

          {/* Evidence Group Strip */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md text-on-surface">
                {t("Evidence Group ·")} {item.relatedRef}
              </h2>
              <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                {groupItems.length} {groupItems.length === 1 ? t('file') : t('files')}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
              {groupItems.map((groupItem, idx) => {
                const isSelected = groupItem.id === item.id;
                const roleLabel =
                  groupItem.groupRole ||
                  (groupItem.isPdf
                    ? 'Report PDF'
                    : groupItem.type.split(' ')[0]);
                return (
                  <button
                    key={groupItem.id}
                    type="button"
                    onClick={() => onSelectEvidence(groupItem.id)}
                    aria-current={isSelected ? 'true' : undefined}
                    className={`rounded p-1.5 flex flex-col gap-1 text-left transition-colors ${
                      isSelected
                        ? 'border-2 border-primary bg-primary-90/30'
                        : 'border border-outline-variant hover:border-primary'
                    }`}
                  >
                    {groupItem.isPdf ? (
                      <div className="w-full h-16 rounded bg-surface flex items-center justify-center">
                        <span
                          className="material-symbols-outlined text-[24px] text-primary"
                          aria-hidden="true"
                        >
                          {t("picture_as_pdf")}
                        </span>
                      </div>
                    ) : (
                      <ResilientImage variant="inspection"
                        src={groupItem.imageUrl}
                        alt={groupItem.filename}
                        fallbackLabel={groupItem.filename}
                        className="w-full h-16 object-cover rounded"
                      />
                    )}
                    <span
                      className={`font-label text-label-sm truncate ${
                        isSelected ? 'text-primary' : 'text-on-surface-variant'
                      }`}
                    >
                      {roleLabel} ({idx + 1}/{groupItems.length})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Metadata Panel (No storage URLs or storage keys) */}
        <aside
          aria-label={t("Evidence Metadata")}
          className="lg:col-span-4 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
        >
          <div className="flex flex-col gap-1.5 pb-gutter-sm border-b border-outline-variant">
            <span
              className={`inline-flex self-start items-center gap-1 px-2.5 py-0.5 rounded-full font-label text-label-md ${
                BADGE_CLASSES[item.type]
              }`}
            >
              {t(item.type)}
            </span>
            <h1
              className="font-headline text-title-md text-on-surface mt-1 truncate"
              title={item.filename}
            >
              {item.filename}
            </h1>
          </div>

          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-on-surface-variant">{t("Description")}</span>
            <p className="font-body text-body-md text-on-surface text-pretty">{t(item.description)}</p>
          </div>

          <dl className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
            <div>
              <dt className="font-label text-label-sm text-on-surface-variant">
                {t("Related Issue / NCR")}
              </dt>
              <dd className="font-body text-body-sm text-primary mt-0.5">
                {isNcrRef ? (
                  <button
                    type="button"
                    onClick={() => onOpenNcr(item.relatedRef)}
                    className="hover:underline font-mono text-mono-sm text-left"
                  >
                    {item.relatedRef}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigate('issues')}
                    className="hover:underline font-mono text-mono-sm text-left"
                  >
                    {item.relatedRef}
                  </button>
                )}{' '}
                — {item.relatedTitle}
              </dd>
            </div>

            <div>
              <dt className="font-label text-label-sm text-on-surface-variant">
                {t("Project & Site")}
              </dt>
              <dd className="font-body text-body-sm text-on-surface mt-0.5">
                {item.projectLabel} / {item.siteLabel.split(' · ')[1] || item.siteLabel}
              </dd>
            </div>

            <div className="grid grid-cols-2 gap-gutter-sm">
              <div>
                <dt className="font-label text-label-sm text-on-surface-variant">{t("Uploaded By")}</dt>
                <dd className="font-body text-body-sm text-on-surface mt-0.5">{item.uploadedBy}</dd>
              </div>
              <div>
                <dt className="font-label text-label-sm text-on-surface-variant">{t("Upload Date")}</dt>
                <dd className="font-mono text-mono-sm text-on-surface mt-0.5 tabular-nums">
                  {item.uploadTimestamp}
                </dd>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
              <div>
                <dt className="font-label text-label-sm text-on-surface-variant">{t("File Format")}</dt>
                <dd className="font-mono text-mono-sm text-on-surface mt-0.5">{item.fileFormat}</dd>
              </div>
              <div>
                <dt className="font-label text-label-sm text-on-surface-variant">{t("File Size")}</dt>
                <dd className="font-mono text-mono-sm text-on-surface mt-0.5 tabular-nums">
                  {item.fileSize}
                </dd>
              </div>
              <div>
                <dt className="font-label text-label-sm text-on-surface-variant">{t("Dimensions")}</dt>
                <dd className="font-mono text-mono-sm text-on-surface mt-0.5 tabular-nums">
                  {item.dimensions || t('A4 Document')}
                </dd>
              </div>
              <div>
                <dt className="font-label text-label-sm text-on-surface-variant">{t("Captured At")}</dt>
                <dd className="font-mono text-mono-sm text-on-surface mt-0.5 tabular-nums">
                  {item.capturedAt}
                </dd>
              </div>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
