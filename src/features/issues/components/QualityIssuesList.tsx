import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { QualityLayout } from '@/components/layout/QualityLayout';
import { SeverityText, StatusBadge } from '@/components/ui/StatusBadge';
import { useQuality } from '@/features/quality/state/QualityContext';

import { useLanguage } from '@/features/quality/i18n';
const PAGE_SIZE = 6;

interface QualityIssuesListProps {
  // Dùng khi nhúng vào tab (ví dụ "Chờ đối chiếu" của QA/QC) để mở sẵn lọc trạng thái.
  initialStatusFilter?: string;
  // Mục menu đang active (mặc định: màn danh sách ghi nhận độc lập).
  activeNav?: 'issues' | 'ncr' | 'my-records';
  // Nhúng vào tab: không vẽ lại shell (sidebar/thanh ngang).
  embedded?: boolean;
}

export function QualityIssuesList({ initialStatusFilter, activeNav = 'issues', embedded = false }: QualityIssuesListProps) {
  const { t } = useLanguage();
  const { state, route, navigate, selectedProjectId } = useQuality();

  // Trạng thái mở sẵn theo tab (không có UI lọc — người dùng chỉ chọn công trường ở thanh ngang).
  const statusFilter = route.initialStatusFilter || initialStatusFilter || 'all';
  const [page, setPage] = useState(1);

  // Nội dung hiển thị theo công trường đang chọn ở thanh ngang.
  const filteredIssues = useMemo(
    () =>
      state.issues.filter(
        (iss) =>
          (statusFilter === 'all' || iss.status === statusFilter) &&
          (!selectedProjectId || iss.projectId === selectedProjectId)
      ),
    [state.issues, statusFilter, selectedProjectId]
  );

  const totalPages = Math.max(1, Math.ceil(filteredIssues.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedIssues = filteredIssues.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const body = (
    <>
      {/* Page Header */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl font-semibold text-on-surface">
            {t("Issues & Incidents")}
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">
            {t("Record, triage, and track field quality defects and safety incidents across sites.")}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigate({ screen: 'create-issue' })}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container transition-colors whitespace-nowrap"
          >
            <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>{t("Create Issue")}</span>
          </button>
        </div>
      </section>

      <div className="flex items-center justify-between -mt-3 px-1">
        <span className="text-xs text-on-surface-variant tabular-nums">
          {t("Showing")} {filteredIssues.length} {t("matching issue(s)")}
        </span>
      </div>

      {/* Issues Table */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden">
        {pagedIssues.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center gap-3">
            <p className="text-sm font-medium text-on-surface">
              {t("No field issues match the selected filters.")}
            </p>
            <p className="text-xs text-on-surface-variant">
              {t("Adjust your search criteria or clear filters to view all site issues.")}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface border-b border-outline-variant">
                <tr>
                  <th className="px-3 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                    {t("Issue ID")}
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-on-surface-variant">
                    {t("Issue Title")}
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                    {t("Type")}
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                    {t("Location")}
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                    {t("Severity")}
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                    {t("Status")}
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                    {t("Created")}
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-on-surface-variant text-right whitespace-nowrap">
                    {t("Actions")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {pagedIssues.map((iss) => {
                  const shortArea = iss.areaName.split('—')[0].trim();

                  return (
                    <tr
                      key={iss.id}
                      onClick={() => navigate({ screen: 'issue-details', issueId: iss.id })}
                      className="hover:bg-surface-container-low/50 cursor-pointer transition-colors"
                    >
                      <td className="px-3 py-3 font-mono text-xs text-primary tabular-nums whitespace-nowrap">
                        {iss.code}
                      </td>
                      <td className="px-3 py-3 text-[13px] font-medium text-on-surface min-w-[200px]">
                        {t(iss.title)}
                      </td>
                      <td className="px-3 py-3 text-[13px] text-on-surface-variant whitespace-nowrap">
                        {t(iss.type)}
                      </td>
                      <td className="px-3 py-3 text-[13px] text-on-surface-variant whitespace-nowrap">
                        {shortArea} · {iss.floorName}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <SeverityText severity={iss.severity} />
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <StatusBadge status={iss.status} compact />
                      </td>
                      <td className="px-3 py-3 font-mono text-xs text-on-surface-variant tabular-nums whitespace-nowrap">
                        {iss.createdDisplay}
                      </td>
                      <td
                        className="px-3 py-3 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => navigate({ screen: 'issue-details', issueId: iss.id })}
                          className="px-2.5 py-1 rounded border border-outline-variant text-xs font-semibold text-on-surface hover:bg-surface-container-low"
                        >
                          {t("View")}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <nav
          aria-label={t("Pagination")}
          className="px-4 py-3 border-t border-outline-variant bg-surface-container-lowest flex items-center justify-between gap-4"
        >
          <span className="text-[13px] text-on-surface-variant tabular-nums">
            {t("Showing")} {filteredIssues.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}–
            {Math.min(safePage * PAGE_SIZE, filteredIssues.length)} {t("of")} {filteredIssues.length}{' '}
            {t("issues")}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-outline-variant text-xs font-semibold text-on-surface disabled:text-on-surface-variant disabled:bg-surface disabled:cursor-not-allowed hover:bg-surface-container-low"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t("Previous")}</span>
            </button>
            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pNum) => (
              <button
                key={pNum}
                type="button"
                onClick={() => setPage(pNum)}
                className={`px-2.5 py-1 rounded font-mono text-xs ${
                  pNum === safePage
                    ? 'bg-primary text-on-primary'
                    : 'border border-outline-variant text-on-surface hover:bg-surface-container-low'
                }`}
              >
                {pNum}
              </button>
            ))}
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-outline-variant text-xs font-semibold text-on-surface disabled:text-on-surface-variant disabled:bg-surface disabled:cursor-not-allowed hover:bg-surface-container-low"
            >
              <span>{t("Next")}</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </nav>
      </section>
    </>
  );

  if (embedded) return body;

  return (
    <QualityLayout activeNav={activeNav} breadcrumbs={[{ label: 'Issues & Incidents' }]}>
      {body}
    </QualityLayout>
  );
}
