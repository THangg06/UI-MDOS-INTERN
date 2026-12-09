import type {
  AppRoute,
  EvidenceItem,
  IssueRecord,
  NcrRecord,
  PpeInspectionRecord,
  ProjectSite,
} from '@/types/inspection';
import { ResilientImage } from '@/components/ui/ResilientImage';

import { useLanguage } from '@/features/quality/i18n';
interface DashboardViewProps {
  ncrs: NcrRecord[];
  issues: IssueRecord[];
  evidence: EvidenceItem[];
  sites: ProjectSite[];
  ppeInspection: PpeInspectionRecord;
  reviewQueueCount: number;
  onNavigate: (route: AppRoute) => void;
  onOpenNcrAction: (ncrId: string, route: 'ncr-assign' | 'ncr-resolve' | 'ncr-verify') => void;
  onSelectEvidence: (id: string) => void;
}

export function InspectionDashboard({
  ncrs,
  issues,
  evidence,
  sites,
  ppeInspection,
  reviewQueueCount,
  onNavigate,
  onOpenNcrAction,
  onSelectEvidence,
}: DashboardViewProps) {
  const { t } = useLanguage();
  const openOrPendingNcrs = ncrs.filter((n) => n.status !== 'Verified / Closed').length;
  const awaitingVerification = ncrs.filter((n) => n.status === 'Resolved').length;
  const avgPpeCompliance = (
    sites.reduce((acc, s) => acc + s.ppeComplianceRate, 0) / Math.max(1, sites.length)
  ).toFixed(1);

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-on-surface">
            {t("Quality & Safety Operations")}
          </h1>
          <p className="font-body text-body-md text-on-surface-variant mt-1">
            {t("Active NCR workflows, site evidence intake, and AI PPE inspection status across 3 active projects.")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('evidence-upload')}
            className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-sm rounded border border-outline bg-surface-container-lowest text-on-surface font-label text-label-md hover:bg-surface whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {t("cloud_upload")}
            </span>
            <span>{t("Upload Evidence")}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('ai-ppe')}
            className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-sm rounded bg-secondary text-on-secondary font-label text-label-md hover:opacity-95 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {t("visibility")}
            </span>
            <span>{t("AI PPE Inspection")}</span>
          </button>
        </div>
      </section>

      {/* KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        <button
          type="button"
          onClick={() => onNavigate('ncr')}
          className="text-left bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm hover:border-primary transition-colors"
        >
          <span className="font-label text-label-sm text-on-surface-variant block">
            {t("Open & Active NCRs")}
          </span>
          <span className="font-headline text-display-lg text-on-surface tabular-nums block mt-1">
            {openOrPendingNcrs}
          </span>
          <span className="font-body text-body-sm text-secondary mt-1 block">
            {awaitingVerification} {t("awaiting QA/QC verification")}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('issues')}
          className="text-left bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm hover:border-primary transition-colors"
        >
          <span className="font-label text-label-sm text-on-surface-variant block">
            {t("Tracked Site Issues")}
          </span>
          <span className="font-headline text-display-lg text-on-surface tabular-nums block mt-1">
            {issues.length}
          </span>
          <span className="font-body text-body-sm text-on-surface-variant mt-1 block">
            {issues.filter((i) => i.status === 'Open').length} {t("open ·")}{' '}
            {issues.filter((i) => i.status === 'Under Review').length} {t("under review")}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('evidence')}
          className="text-left bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm hover:border-primary transition-colors"
        >
          <span className="font-label text-label-sm text-on-surface-variant block">
            {t("Evidence Items Logged")}
          </span>
          <span className="font-headline text-display-lg text-on-surface tabular-nums block mt-1">
            {evidence.length}
          </span>
          <span className="font-body text-body-sm text-success mt-1 block">
            {evidence.filter((e) => e.type === 'Corrective Action Evidence').length} {t("corrective proof files")}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('ai-ppe-review')}
          className="text-left bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm hover:border-primary transition-colors"
        >
          <span className="font-label text-label-sm text-on-surface-variant block">
            {t("PPE Compliance Index")}
          </span>
          <span className="font-headline text-display-lg text-success tabular-nums block mt-1">
            {avgPpeCompliance}%
          </span>
          <span className="font-body text-body-sm text-warning mt-1 block">
            {reviewQueueCount} {t("detections pending human review")}
          </span>
        </button>
      </section>

      {/* Main Split: Priority NCR Actions + AI PPE Spotlight */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Priority NCR Queue */}
        <section className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
            <h2 className="font-title text-title-lg text-on-surface">{t("Priority NCR Actions")}</h2>
            <button
              type="button"
              onClick={() => onNavigate('ncr')}
              className="font-label text-label-md text-primary hover:underline"
            >
              {t("View All NCRs")}
            </button>
          </div>

          <ul className="divide-y divide-outline-variant">
            {ncrs.slice(0, 4).map((ncr) => {
              const action =
                ncr.status === 'Open' || ncr.status === 'Reopened'
                  ? { label: 'Assign NCR', route: 'ncr-assign' as const, cls: 'bg-primary text-on-primary' }
                  : ncr.status === 'Assigned' || ncr.status === 'In Progress'
                  ? { label: 'Resolve NCR', route: 'ncr-resolve' as const, cls: 'bg-secondary text-on-secondary' }
                  : ncr.status === 'Resolved'
                  ? { label: 'Verify NCR', route: 'ncr-verify' as const, cls: 'bg-success text-on-success' }
                  : {
                      label: 'Audit',
                      route: 'ncr-verify' as const,
                      cls: 'border border-outline-variant bg-surface text-on-surface',
                    };

              return (
                <li
                  key={ncr.id}
                  className="py-3 flex flex-wrap items-center justify-between gap-gutter-sm"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-mono-sm text-primary">{ncr.id}</span>
                      <span className="font-label text-label-sm text-on-surface-variant">
                        · {t(ncr.status)}
                      </span>
                    </div>
                    <p className="font-title text-title-md text-on-surface truncate">{t(ncr.title)}</p>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      {ncr.siteLabel} {t("· Due")} {ncr.dueDate}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenNcrAction(ncr.id, action.route)}
                    className={`px-3 py-1.5 rounded font-label text-label-sm whitespace-nowrap ${action.cls}`}
                  >
                    {t(action.label)}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        {/* AI PPE Inspection Spotlight */}
        <section className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
            <h2 className="font-title text-title-lg text-on-surface">{t("Latest AI PPE Frame")}</h2>
            <span className="font-mono text-mono-sm text-on-surface-variant">
              {ppeInspection.modelVersion}
            </span>
          </div>

          <div className="rounded border border-outline-variant overflow-hidden bg-surface">
            <ResilientImage variant="inspection"
              src={ppeInspection.imageUrl}
              alt={t("Latest site photo analyzed for PPE compliance")}
              fallbackLabel={ppeInspection.filename}
              className="w-full h-44 object-cover"
            />
            <div className="p-3 bg-surface-container-lowest border-t border-outline-variant flex items-center justify-between gap-2">
              <span className="font-mono text-mono-sm text-on-surface truncate">
                {ppeInspection.filename}
              </span>
              <span className="font-label text-label-sm text-secondary whitespace-nowrap">
                {ppeInspection.persons.filter((p) => p.reviewStatus !== 'PPE Detected').length}{' '}
                {t("flagged")}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <button
              type="button"
              onClick={() => onNavigate('ai-ppe-visualization')}
              className="px-3 py-1.5 rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-sm hover:bg-surface"
            >
              {t("Bounding Boxes")}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ai-ppe-review')}
              className="px-3 py-1.5 rounded bg-primary text-on-primary font-label text-label-sm hover:bg-primary-container"
            >
              {t("Open Person Review")}
            </button>
          </div>
        </section>
      </div>

      {/* Recent Evidence Strip */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
          <h2 className="font-title text-title-lg text-on-surface">{t("Recent Evidence Uploads")}</h2>
          <button
            type="button"
            onClick={() => onNavigate('evidence')}
            className="font-label text-label-md text-primary hover:underline"
          >
            {t("Open Evidence Gallery")}
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          {evidence.slice(0, 4).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectEvidence(item.id)}
              className="text-left border border-outline-variant rounded overflow-hidden hover:border-primary transition-colors flex flex-col"
            >
              {item.isPdf ? (
                <div className="h-28 bg-surface flex items-center justify-center border-b border-outline-variant">
                  <span className="material-symbols-outlined text-[32px] text-primary">
                    {t("picture_as_pdf")}
                  </span>
                </div>
              ) : (
                <ResilientImage variant="inspection"
                  src={item.imageUrl}
                  alt={item.filename}
                  fallbackLabel={item.filename}
                  className="w-full h-28 object-cover"
                />
              )}
              <div className="p-2.5 flex flex-col gap-0.5">
                <span className="font-mono text-mono-sm text-primary">{item.relatedRef}</span>
                <span className="font-title text-title-md text-on-surface truncate">
                  {item.filename}
                </span>
                <span className="font-body text-body-sm text-on-surface-variant truncate">
                  {item.uploadedBy}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
