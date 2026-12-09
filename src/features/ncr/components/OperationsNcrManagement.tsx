import { AssistantPanel } from '@/features/assistant/components/AssistantPanel';
import { useOperations } from '@/features/operations/state/OperationsContext';

import { useLanguage } from '@/features/quality/i18n';
export function OperationsNcrManagement() {
  const { t } = useLanguage();
  const { records, assistantOpen, setAssistantOpen, openNcrCount, navigate } = useOperations();

  const ncrRecords = records.filter((r) => r.kind === 'NCR');

  const statusBadge = (status: string, isOverdue?: boolean) => {
    if (isOverdue) {
      return (
        <span className="px-2 py-0.5 rounded-full bg-error-container text-on-error-container font-label text-[11px] font-medium">
          {t("Overdue")}
        </span>
      );
    }
    if (status === 'Resolved') {
      return (
        <span className="px-2 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-[11px] font-medium">
          {t("Resolved")}
        </span>
      );
    }
    if (status === 'Closed') {
      return (
        <span className="px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-[11px] font-medium">
          {t("Closed")}
        </span>
      );
    }
    if (status === 'Assigned') {
      return (
        <span className="px-2 py-0.5 rounded-full bg-assigned-container text-on-assigned-container font-label text-[11px] font-medium">
          {t("Assigned")}
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded-full bg-primary-90 text-primary-10 font-label text-[11px] font-medium">
        {status}
      </span>
    );
  };

  return (
    <div className="flex-1 grid grid-cols-1 lg:grid-cols-12">
      {/* Underlying CQMS NCR Workspace Context */}
      <main
        className={`${
          assistantOpen ? 'lg:col-span-6 border-r border-outline-variant bg-surface/80' : 'lg:col-span-12 bg-surface'
        } p-4 lg:p-6 flex flex-col gap-4`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="font-headline text-[18px] leading-[26px] font-semibold text-on-surface">
              {t("NCR Management · Tower S10")}
            </h1>
            <p className="font-body text-[13px] text-on-surface-variant">
              {t("PRJ-VN-01 · Vinhomes Grand Park — Phase 3")}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-[12px] font-medium text-on-surface-variant tabular-nums">
              {openNcrCount} {t("Open NCRs")}
            </span>
            {!assistantOpen && (
              <button
                type="button"
                onClick={() => setAssistantOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-primary text-on-primary font-label text-[12px] font-semibold hover:bg-primary-container"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  {t("auto_awesome")}
                </span>
                <span>{t("Open CQMS Assistant")}</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {ncrRecords.map((ncr) => (
            <article
              key={ncr.id}
              onClick={() => navigate('workspace')}
              className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-1.5 hover:border-primary/60 cursor-pointer transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[12px] font-medium text-primary">{ncr.code}</span>
                {statusBadge(ncr.status, ncr.isOverdue)}
              </div>
              <p className="font-title text-[15px] leading-[22px] font-semibold text-on-surface">
                {t(ncr.title)}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-body text-[13px] text-on-surface-variant">
                  {t("Assigned to")} {ncr.assignedTo} {t("· Due")} {ncr.dueDate}
                </p>
                <span className="font-label text-[11px] font-semibold text-primary hover:underline">
                  {t("Verify in Workspace →")}
                </span>
              </div>
            </article>
          ))}
        </div>
      </main>

      {/* Optional Docked Contextual AI Assistant Panel */}
      {assistantOpen && (
        <div className="lg:col-span-6">
          <AssistantPanel onClose={() => setAssistantOpen(false)} />
        </div>
      )}
    </div>
  );
}
