import { Download } from 'lucide-react';
import { QualityLayout } from '@/components/layout/QualityLayout';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useQuality } from '@/features/quality/state/QualityContext';
import { IssueCategory } from '@/types/quality';

import { useLanguage } from '@/features/quality/i18n';
const CATEGORIES: IssueCategory[] = [
  'Structural Concrete',
  'Fall Protection & Safety',
  'MEP & Electrical',
  'PPE & Site Access',
  'Waterproofing & Civil',
];

function downloadCsv(filename: string, headers: string[], rows: Array<Array<string | number>>) {
  const escape = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join(
    '\n'
  );
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function QualityReports() {
  const { t } = useLanguage();
  const { state, navigate, showToast } = useQuality();

  const totalIssues = state.issues.length;
  const openIssues = state.issues.filter((i) => i.status !== 'Verified / Closed').length;
  const totalNcrs = state.ncrs.length;
  const closedNcrs = state.ncrs.filter((n) => n.status === 'Verified / Closed').length;
  const closureRate = totalNcrs > 0 ? Math.round((closedNcrs / totalNcrs) * 100) : 0;
  const criticalSafety = state.issues.filter(
    (i) => i.severity === 'Critical' && (i.type === 'Safety' || i.type === 'PPE')
  ).length;

  const handleExportIssues = () => {
    downloadCsv(
      'cqms-issues-report.csv',
      ['Code', 'Title', 'Type', 'Category', 'Severity', 'Status', 'Reporter', 'Assignee', 'Date'],
      state.issues.map((i) => [
        i.code,
        i.title,
        i.type,
        i.category,
        i.severity,
        i.status,
        i.reportedBy,
        i.assignedTo,
        i.createdAt,
      ])
    );
    showToast('Exported issues CSV report', 'success');
  };

  const handleExportNcrs = () => {
    downloadCsv(
      'cqms-ncr-register.csv',
      ['NCR Code', 'Title', 'Category', 'Severity', 'Status', 'Assignee', 'Due Date'],
      state.ncrs.map((n) => [
        n.code,
        n.title,
        n.category,
        n.severity,
        n.status,
        n.assignedTo,
        n.dueDate,
      ])
    );
    showToast('Exported NCR register CSV report', 'success');
  };

  return (
    <QualityLayout
      activeNav="reports"
      breadcrumbs={[{ label: 'Workspace' }, { label: 'Reports & Analytics' }]}
      contextBadge={t("ISO 9001 Audit Export")}
      contextIcon="apartment"
    >
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl font-semibold text-on-surface">
            {t("Quality & Safety Reports")}
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">
            {t("Portfolio-wide non-conformance metrics, category breakdown, and exportable audit logs.")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportIssues}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded border border-outline-variant bg-surface-container-lowest text-on-surface text-xs font-semibold hover:bg-surface-container-low whitespace-nowrap"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>{t("Export Issues CSV")}</span>
          </button>
          <button
            type="button"
            onClick={handleExportNcrs}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container whitespace-nowrap"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>{t("Export NCR Register")}</span>
          </button>
        </div>
      </section>

      {/* Summary KPIs */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-1">
          <span className="text-xs font-semibold text-on-surface-variant">{t("Total Field Issues")}</span>
          <span className="font-headline text-2xl font-bold text-primary tabular-nums">
            {totalIssues}
          </span>
          <span className="text-xs text-on-surface-variant tabular-nums">{openIssues} {t("open")}</span>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-1">
          <span className="text-xs font-semibold text-on-surface-variant">{t("Total Formal NCRs")}</span>
          <span className="font-headline text-2xl font-bold text-on-surface tabular-nums">
            {totalNcrs}
          </span>
          <span className="text-xs text-on-surface-variant tabular-nums">
            {totalNcrs - closedNcrs} {t("active")}
          </span>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-1">
          <span className="text-xs font-semibold text-on-surface-variant">{t("NCR Closure Rate")}</span>
          <span className="font-headline text-2xl font-bold text-success tabular-nums">
            {closureRate}%
          </span>
          <span className="text-xs text-on-surface-variant tabular-nums">
            {closedNcrs} {t("verified & closed")}
          </span>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-1">
          <span className="text-xs font-semibold text-on-surface-variant">
            {t("Critical Safety Findings")}
          </span>
          <span className="font-headline text-2xl font-bold text-error tabular-nums">
            {criticalSafety}
          </span>
          <span className="text-xs text-on-surface-variant">{t("Immediate OSHA review")}</span>
        </div>
      </section>

      {/* Category Distribution */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
        <h2 className="font-title text-base font-semibold text-on-surface">
          {t("Issues & NCRs by Technical Category")}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CATEGORIES.map((cat) => {
            const issueCnt = state.issues.filter((i) => i.category === cat).length;
            const ncrCnt = state.ncrs.filter((n) => n.category === cat).length;
            const combined = issueCnt + ncrCnt;
            const maxVal = Math.max(1, totalIssues + totalNcrs);
            const pct = Math.min(100, Math.round((combined / maxVal) * 100 * 2.2));
            return (
              <div key={cat} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-on-surface">{cat}</span>
                  <span className="font-mono text-on-surface-variant tabular-nums">
                    {issueCnt} {t("issues ·")} {ncrCnt} {t("NCRs")}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-surface-variant overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Project Compliance Table */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden">
        <header className="px-6 py-4 border-b border-outline-variant">
          <h2 className="font-title text-base font-semibold text-on-surface">
            {t("Project Quality Compliance Matrix")}
          </h2>
        </header>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface border-b border-outline-variant">
              <tr>
                <th className="px-4 py-3 text-xs font-semibold text-on-surface-variant">
                  {t("Project")}
                </th>
                <th className="px-4 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                  {t("Sites")}
                </th>
                <th className="px-4 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                  {t("Open Issues")}
                </th>
                <th className="px-4 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                  {t("Active NCRs")}
                </th>
                <th className="px-4 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                  {t("Closed NCRs")}
                </th>
                <th className="px-4 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                  {t("Status")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {state.projects.map((p) => {
                const siteCnt = state.sites.filter((s) => s.projectId === p.id).length;
                const openIss = state.issues.filter(
                  (i) => i.projectId === p.id && i.status !== 'Verified / Closed'
                ).length;
                const activeNcr = state.ncrs.filter(
                  (n) =>
                    n.projectId === p.id &&
                    n.status !== 'Verified / Closed' &&
                    n.status !== 'Rejected / False Positive'
                ).length;
                const closedNcr = state.ncrs.filter(
                  (n) => n.projectId === p.id && n.status === 'Verified / Closed'
                ).length;

                return (
                  <tr
                    key={p.id}
                    onClick={() => navigate({ screen: 'project-details', projectId: p.id })}
                    className="hover:bg-surface-container-low/50 cursor-pointer"
                  >
                    <td className="px-4 py-3">
                      <div className="font-mono text-xs text-primary">{p.code}</div>
                      <div className="text-[13px] font-medium text-on-surface">{p.name}</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-on-surface tabular-nums">
                      {siteCnt}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-secondary tabular-nums">
                      {openIss}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-on-surface tabular-nums">
                      {activeNcr}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-success tabular-nums">
                      {closedNcr}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <StatusBadge status={p.status} compact />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </QualityLayout>
  );
}
