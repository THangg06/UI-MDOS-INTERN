import { useMemo, useState } from 'react';
import type { AppRoute, EvidenceItem, EvidenceType } from '@/types/inspection';
import { ResilientImage } from '@/components/ui/ResilientImage';

import { useLanguage } from '@/features/quality/i18n';
interface EvidenceGalleryProps {
  items: EvidenceItem[];
  searchQuery: string;
  onSelectEvidence: (id: string) => void;
  onNavigate: (route: AppRoute) => void;
  initialRefFilter?: string;
}

const PAGE_SIZE = 6;

const TYPE_STYLES: Record<EvidenceType, { badge: string; dot: string }> = {
  'Original Evidence': {
    badge: 'bg-info-container text-on-info-container',
    dot: 'bg-primary',
  },
  'Corrective Action Evidence': {
    badge: 'bg-success-container text-on-success-container',
    dot: 'bg-success',
  },
  'AI Detection Image': {
    badge: 'bg-warning-container text-on-warning-container',
    dot: 'bg-secondary',
  },
  'Supporting Document': {
    badge: 'bg-surface-variant text-on-surface-variant',
    dot: 'bg-outline',
  },
};

function formatDisplayDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  return date.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
}

export function EvidenceGallery({
  items,
  searchQuery,
  onSelectEvidence,
  onNavigate,
  initialRefFilter = '',
}: EvidenceGalleryProps) {
  const { t } = useLanguage();
  const [projectFilter, setProjectFilter] = useState('All Projects');
  const [siteFilter, setSiteFilter] = useState('All Sites');
  const [typeFilter, setTypeFilter] = useState<string>('All Evidence Types');
  const [dateFilter, setDateFilter] = useState('');
  const [refFilter, setRefFilter] = useState(initialRefFilter);
  const [page, setPage] = useState(1);

  const counts = useMemo(() => {
    return {
      original: items.filter((i) => i.type === 'Original Evidence').length,
      corrective: items.filter((i) => i.type === 'Corrective Action Evidence').length,
      ai: items.filter((i) => i.type === 'AI Detection Image').length,
      docs: items.filter((i) => i.type === 'Supporting Document').length,
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const refQ = refFilter.trim().toLowerCase();
    return items.filter((item) => {
      if (projectFilter !== 'All Projects' && item.projectLabel !== projectFilter) return false;
      if (siteFilter !== 'All Sites' && item.siteLabel !== siteFilter) return false;
      if (typeFilter !== 'All Evidence Types' && item.type !== typeFilter) return false;
      if (dateFilter && item.uploadDate !== dateFilter) return false;
      if (
        refQ &&
        !item.relatedRef.toLowerCase().includes(refQ) &&
        !item.relatedTitle.toLowerCase().includes(refQ)
      ) {
        return false;
      }
      if (
        q &&
        !item.filename.toLowerCase().includes(q) &&
        !item.relatedRef.toLowerCase().includes(q) &&
        !item.uploadedBy.toLowerCase().includes(q) &&
        !item.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [items, projectFilter, siteFilter, typeFilter, dateFilter, refFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedItems = filteredItems.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const hasActiveFilter =
    projectFilter !== 'All Projects' ||
    siteFilter !== 'All Sites' ||
    typeFilter !== 'All Evidence Types' ||
    Boolean(dateFilter) ||
    Boolean(refFilter.trim()) ||
    Boolean(searchQuery.trim());

  const resetFilters = () => {
    setProjectFilter('All Projects');
    setSiteFilter('All Sites');
    setTypeFilter('All Evidence Types');
    setDateFilter('');
    setRefFilter('');
    setPage(1);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Page Header */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-on-surface">{t("Evidence")}</h1>
          <p className="font-body text-body-md text-on-surface-variant mt-1 text-balance">
            {t("View evidence associated with construction issues and NCRs.")}
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('evidence-upload')}
            className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-sm rounded bg-secondary text-on-secondary font-label text-label-lg hover:opacity-95 shadow-sm whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {t("cloud_upload")}
            </span>
            <span>{t("Upload Evidence")}</span>
          </button>
        </div>
      </section>

      {/* Filter Bar */}
      <section
        aria-label={t("Evidence Filters")}
        className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-md"
      >
        <div className="flex flex-col gap-1">
          <label htmlFor="filter-project" className="font-label text-label-sm text-on-surface-variant">
            {t("Project")}
          </label>
          <select
            id="filter-project"
            value={projectFilter}
            onChange={(e) => {
              setProjectFilter(e.target.value);
              setPage(1);
            }}
            className="rounded border border-outline-variant bg-surface-container-lowest px-2.5 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
          >
            <option>{t("All Projects")}</option>
            <option>{t("PRJ-VN-01 · Vinhomes Grand Park")}</option>
            <option>{t("PRJ-VN-02 · HCMC Metro Depot")}</option>
            <option>{t("PRJ-VN-03 · Landmark Tower S2")}</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="filter-site" className="font-label text-label-sm text-on-surface-variant">
            {t("Site")}
          </label>
          <select
            id="filter-site"
            value={siteFilter}
            onChange={(e) => {
              setSiteFilter(e.target.value);
              setPage(1);
            }}
            className="rounded border border-outline-variant bg-surface-container-lowest px-2.5 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
          >
            <option>{t("All Sites")}</option>
            <option>{t("SITE-HCM-01 · Tower S10")}</option>
            <option>{t("SITE-HCM-02 · Concourse L2")}</option>
            <option>{t("SITE-HN-01 · Podium B2")}</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="filter-type" className="font-label text-label-sm text-on-surface-variant">
            {t("Evidence Type")}
          </label>
          <select
            id="filter-type"
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            className="rounded border border-outline-variant bg-surface-container-lowest px-2.5 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
          >
            <option>{t("All Evidence Types")}</option>
            <option>{t("Original Evidence")}</option>
            <option>{t("Corrective Action Evidence")}</option>
            <option>{t("AI Detection Image")}</option>
            <option>{t("Supporting Document")}</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="filter-date" className="font-label text-label-sm text-on-surface-variant">
            {t("Upload Date")}
          </label>
          <input
            id="filter-date"
            type="date"
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value);
              setPage(1);
            }}
            className="rounded border border-outline-variant bg-surface-container-lowest px-2.5 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="filter-ref" className="font-label text-label-sm text-on-surface-variant">
            {t("Related Issue / NCR")}
          </label>
          <input
            id="filter-ref"
            type="text"
            value={refFilter}
            onChange={(e) => {
              setRefFilter(e.target.value);
              setPage(1);
            }}
            placeholder={t("e.g. NCR-2026-041")}
            className="rounded border border-outline-variant bg-surface-container-lowest px-2.5 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </div>
      </section>

      {/* Evidence Type Summary Filter Strip */}
      <section
        aria-label={t("Evidence Type Summary")}
        className="flex flex-wrap items-center justify-between gap-gutter-sm"
      >
        <div className="flex flex-wrap items-center gap-gutter-sm">
          {(
            [
              {
                type: 'Original Evidence' as EvidenceType,
                label: `Original Evidence (${counts.original})`,
                dot: 'bg-primary',
              },
              {
                type: 'Corrective Action Evidence' as EvidenceType,
                label: `Corrective Action (${counts.corrective})`,
                dot: 'bg-success',
              },
              {
                type: 'AI Detection Image' as EvidenceType,
                label: `AI Detection (${counts.ai})`,
                dot: 'bg-secondary',
              },
              {
                type: 'Supporting Document' as EvidenceType,
                label: `Supporting Docs (${counts.docs})`,
                dot: 'bg-outline',
              },
            ] as const
          ).map((chip) => {
            const active = typeFilter === chip.type;
            return (
              <button
                key={chip.type}
                type="button"
                onClick={() => {
                  setTypeFilter(active ? 'All Evidence Types' : chip.type);
                  setPage(1);
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-label text-label-sm transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface-container-lowest border-outline-variant text-on-surface hover:bg-surface-container-low'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${active ? 'bg-on-primary' : chip.dot}`} />
                <span>{t(chip.label)}</span>
              </button>
            );
          })}

          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="px-2.5 py-1 rounded font-label text-label-sm text-primary hover:underline whitespace-nowrap"
            >
              {t("Clear filters")}
            </button>
          )}
        </div>

        <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
          {t("Showing")} {pagedItems.length} {t("of")} {filteredItems.length} {t("items")}
        </span>
      </section>

      {/* Evidence Card Grid or Empty State */}
      {pagedItems.length === 0 ? (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
          <span className="material-symbols-outlined text-[40px] text-outline" aria-hidden="true">
            {t("photo_library")}
          </span>
          <h2 className="font-title text-title-lg text-on-surface">{t("No matching evidence found")}</h2>
          <p className="font-body text-body-md text-on-surface-variant max-w-md">
            {t("Adjust the project, site, date, or reference filters, or upload new inspection evidence.")}
          </p>
          <div className="flex items-center gap-gutter-sm mt-2">
            <button
              type="button"
              onClick={resetFilters}
              className="px-gutter-md py-gutter-sm rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-md hover:bg-surface"
            >
              {t("Reset Filters")}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('evidence-upload')}
              className="px-gutter-md py-gutter-sm rounded bg-secondary text-on-secondary font-label text-label-md hover:opacity-95"
            >
              {t("Upload Evidence")}
            </button>
          </div>
        </div>
      ) : (
        <section
          aria-label={t("Evidence Gallery Grid")}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg"
        >
          {pagedItems.map((item) => {
            const typeStyle = TYPE_STYLES[item.type];
            return (
              <article
                key={item.id}
                className="bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden shadow-sm flex flex-col hover:border-primary transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onSelectEvidence(item.id)}
                  className="block w-full text-left relative bg-surface focus-visible:outline-2 focus-visible:outline-primary"
                >
                  {item.isPdf ? (
                    <div className="h-48 bg-surface flex flex-col items-center justify-center gap-2 border-b border-outline-variant">
                      <span
                        className="material-symbols-outlined text-[40px] text-primary"
                        aria-hidden="true"
                      >
                        {t("picture_as_pdf")}
                      </span>
                      <span className="font-mono text-mono-sm text-on-surface-variant">
                        {t("PDF ·")} {item.fileSize}
                      </span>
                    </div>
                  ) : (
                    <ResilientImage variant="inspection"
                      src={item.imageUrl}
                      alt={item.description || item.filename}
                      fallbackLabel={item.filename}
                      className="w-full h-48 object-cover"
                    />
                  )}
                </button>

                <div className="p-gutter-md flex flex-col gap-gutter-sm flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${typeStyle.badge}`}
                    >
                      {t(item.type)}
                    </span>
                    <span className="font-mono text-mono-sm text-primary shrink-0">
                      {item.relatedRef}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectEvidence(item.id)}
                    title={item.filename}
                    className="font-title text-title-md text-on-surface truncate text-left hover:text-primary"
                  >
                    {item.filename}
                  </button>

                  <div className="pt-gutter-sm mt-auto border-t border-outline-variant flex items-center justify-between text-on-surface-variant">
                    <span className="font-body text-body-sm truncate">{item.uploadedBy}</span>
                    <span className="font-mono text-mono-sm tabular-nums shrink-0">
                      {formatDisplayDate(item.uploadDate)}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Pagination */}
      <nav
        aria-label={t("Evidence Pagination")}
        className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm"
      >
        <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
          {t("Page")} {safePage} {t("of")} {totalPages}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-3 py-1.5 rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-md hover:bg-surface disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {t("Previous")}
          </button>
          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => setPage(num)}
              aria-current={num === safePage ? 'page' : undefined}
              className={`px-3 py-1.5 rounded font-label text-label-md tabular-nums ${
                num === safePage
                  ? 'bg-primary text-on-primary'
                  : 'border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface'
              }`}
            >
              {num}
            </button>
          ))}
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="px-3 py-1.5 rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-md hover:bg-surface disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {t("Next")}
          </button>
        </div>
      </nav>
    </div>
  );
}
