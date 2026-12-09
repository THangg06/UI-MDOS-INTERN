import { useMemo, useState } from 'react';
import { ArrowUpRight, CheckCircle2, ShieldAlert, Video } from 'lucide-react';
import { QualityLayout } from '@/components/layout/QualityLayout';
import { ResilientImage } from '@/components/ui/ResilientImage';
import { SeverityText } from '@/components/ui/StatusBadge';
import { useQuality } from '@/features/quality/state/QualityContext';
import { canReviewNcr } from '@/features/quality/roleUi';

import { useLanguage } from '@/features/quality/i18n';
export function QualityAiVisionPpe() {
  const { t } = useLanguage();
  const { state, currentUser, navigate, acknowledgePpeAlert, convertPpeAlertToIssue } = useQuality();
  const canReview = canReviewNcr(currentUser.role);

  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedEventId, setSelectedEventId] = useState<string>(
    state.ppeEvents[0]?.id || 'ppe-01'
  );

  const filteredEvents = useMemo(() => {
    return state.ppeEvents.filter((ev) => {
      if (statusFilter !== 'all' && ev.status !== statusFilter) return false;
      return true;
    });
  }, [state.ppeEvents, statusFilter]);

  const activeAlertsCount = state.ppeEvents.filter((e) => e.status === 'Active Alert').length;
  const escalatedCount = state.ppeEvents.filter((e) => e.status === 'Escalated to Issue').length;

  const selectedEvent =
    state.ppeEvents.find((e) => e.id === selectedEventId) || state.ppeEvents[0];

  return (
    <QualityLayout
      activeNav="ai-ppe"
      breadcrumbs={[{ label: 'Workspace' }, { label: 'AI Vision PPE' }]}
      contextBadge={`${activeAlertsCount} Active PPE Alerts`}
      contextIcon="location"
    >
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl font-semibold text-on-surface">
            {t("AI Vision PPE Gate Monitoring")}
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">
            {t("Automated helmet, reflective vest, and exclusion-zone compliance verification at site turnstiles and crane bays.")}
          </p>
        </div>
        {canReview ? <button
          type="button"
          onClick={() => navigate({ screen: 'settings' })}
          className="px-4 py-2 rounded border border-outline-variant bg-surface-container-lowest text-on-surface text-sm font-medium hover:bg-surface-container-low whitespace-nowrap shrink-0"
        >
          {t("Threshold:")} {state.settings.ppeConfidenceThreshold}{t("% Min")}
        </button> : <span className="px-4 py-2 text-sm text-on-surface-variant">
          {t('Read-only monitoring')}
        </span>}
      </section>

      {/* Summary KPIs */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-1">
          <span className="text-xs font-semibold text-on-surface-variant">{t("Gate Compliance Rate")}</span>
          <span className="font-headline text-2xl font-bold text-success tabular-nums">94.2%</span>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-1">
          <span className="text-xs font-semibold text-on-surface-variant">{t("Active Violations")}</span>
          <span className="font-headline text-2xl font-bold text-secondary tabular-nums">
            {activeAlertsCount}
          </span>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-1">
          <span className="text-xs font-semibold text-on-surface-variant">
            {t("Escalated to Issues")}
          </span>
          <span className="font-headline text-2xl font-bold text-primary tabular-nums">
            {escalatedCount}
          </span>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-1">
          <span className="text-xs font-semibold text-on-surface-variant">{t("Monitored Gates")}</span>
          <span className="font-headline text-2xl font-bold text-on-surface tabular-nums">
            {state.ppeEvents.length} {t("Zones")}
          </span>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Selected Camera Snapshot View */}
        <section className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden shadow-sm flex flex-col">
          <header className="px-4 py-3 border-b border-outline-variant flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Video className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
              <span className="font-mono text-xs font-semibold text-on-surface truncate">
                {selectedEvent?.cameraCode} — {selectedEvent?.cameraLocation}
              </span>
            </div>
            <span className="font-mono text-xs text-primary tabular-nums shrink-0">
              {selectedEvent?.confidence.toFixed(1)}%
            </span>
          </header>
          {selectedEvent && (
            <>
              <ResilientImage
                src={selectedEvent.snapshotUrl}
                alt={`${selectedEvent.cameraCode} capture`}
                className="w-full h-60 object-cover"
              />
              <div className="p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-on-surface">
                    {selectedEvent.violationType}
                  </span>
                  <SeverityText severity={selectedEvent.severity} />
                </div>
                <p className="text-xs text-on-surface-variant font-mono">
                  {t("Detected:")} {selectedEvent.detectedAt}
                </p>
                <div className="flex flex-wrap gap-2 pt-2 border-t border-outline-variant">
                  {canReview && selectedEvent.status === 'Active Alert' && (
                    <button
                      type="button"
                      onClick={() => acknowledgePpeAlert(selectedEvent.id)}
                      className="flex-1 px-3 py-2 rounded border border-outline-variant text-xs font-semibold text-on-surface hover:bg-surface-container-low"
                    >
                      {t("Acknowledge")}
                    </button>
                  )}
                  {canReview && selectedEvent.status !== 'Escalated to Issue' &&
                    selectedEvent.violationType !== 'Compliant Check' && (
                      <button
                        type="button"
                        onClick={() => {
                          const iss = convertPpeAlertToIssue(selectedEvent.id);
                          if (iss) navigate({ screen: 'issue-details', issueId: iss.id });
                        }}
                        className="flex-1 px-3 py-2 rounded bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container"
                      >
                        {t("Escalate to Issue")}
                      </button>
                    )}
                  {selectedEvent.linkedIssueId && (
                    <button
                      type="button"
                      onClick={() =>
                        navigate({ screen: 'issue-details', issueId: selectedEvent.linkedIssueId })
                      }
                      className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container"
                    >
                      <span>{t("Open Linked Issue")}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </section>

        {/* Events Log */}
        <section className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden">
          <header className="px-4 py-3 border-b border-outline-variant flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-title text-base font-semibold text-on-surface">
              {t("Gate Detection Events")}
            </h2>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label={t("Filter detection status")}
              className="rounded border border-outline-variant bg-surface-container-lowest px-2.5 py-1 text-xs text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="all">{t("All Statuses")}</option>
              <option value="Active Alert">{t("Active Alert")}</option>
              <option value="Acknowledged">{t("Acknowledged")}</option>
              <option value="Escalated to Issue">{t("Escalated to Issue")}</option>
            </select>
          </header>

          <div className="divide-y divide-outline-variant">
            {filteredEvents.map((ev) => {
              const project = state.projects.find((p) => p.id === ev.projectId);
              const isSelected = selectedEvent?.id === ev.id;
              return (
                <div
                  key={ev.id}
                  onClick={() => setSelectedEventId(ev.id)}
                  className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer transition-colors ${
                    isSelected ? 'bg-surface-container-low/70' : 'hover:bg-surface-container-low/40'
                  }`}
                >
                  <div className="flex flex-col gap-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-primary font-semibold">
                        {ev.cameraCode}
                      </span>
                      <span className="text-sm font-medium text-on-surface">
                        {ev.violationType}
                      </span>
                      <SeverityText severity={ev.severity} />
                    </div>
                    <span className="text-xs text-on-surface-variant">
                      {project?.code} · {ev.cameraLocation} · {ev.detectedAt}
                    </span>
                  </div>

                  <div
                    className="flex items-center gap-2 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold ${
                        ev.status === 'Active Alert'
                          ? 'bg-error-container text-on-error-container'
                          : ev.status === 'Escalated to Issue'
                          ? 'bg-info-container text-on-info-container'
                          : 'bg-success-container text-on-success-container'
                      }`}
                    >
                      {ev.status === 'Active Alert' ? (
                        <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{t(ev.status)}</span>
                    </span>

                    {canReview && ev.status === 'Active Alert' && (
                      <button
                        type="button"
                        onClick={() => acknowledgePpeAlert(ev.id)}
                        className="px-2.5 py-1 rounded border border-outline-variant text-xs font-semibold text-on-surface hover:bg-surface-container-low"
                      >
                        {t("Acknowledge")}
                      </button>
                    )}

                    {ev.linkedIssueId ? (
                      <button
                        type="button"
                        onClick={() =>
                          navigate({ screen: 'issue-details', issueId: ev.linkedIssueId })
                        }
                        className="px-2.5 py-1 rounded border border-outline-variant text-xs font-semibold text-primary hover:bg-surface-container-low"
                      >
                        {t("View Issue")}
                      </button>
                    ) : (
                      canReview && ev.violationType !== 'Compliant Check' && (
                        <button
                          type="button"
                          onClick={() => {
                            const created = convertPpeAlertToIssue(ev.id);
                            if (created) navigate({ screen: 'issue-details', issueId: created.id });
                          }}
                          className="px-2.5 py-1 rounded bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container"
                        >
                          {t("Escalate")}
                        </button>
                      )
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </QualityLayout>
  );
}
