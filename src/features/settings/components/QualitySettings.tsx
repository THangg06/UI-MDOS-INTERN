import React, { useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { QualityLayout } from '@/components/layout/QualityLayout';
import { useQuality } from '@/features/quality/state/QualityContext';
import { WorkspaceSettings } from '@/types/quality';

import { useLanguage } from '@/features/quality/i18n';
export function QualitySettings() {
  const { t } = useLanguage();
  const { state, updateSettings, resetDemoData } = useQuality();

  const [orgName, setOrgName] = useState(state.settings.organizationName);
  const [isoAuditMode, setIsoAuditMode] = useState(state.settings.isoAuditMode);
  const [defaultDateRange, setDefaultDateRange] = useState<WorkspaceSettings['defaultDateRange']>(
    state.settings.defaultDateRange
  );
  const [ppeThreshold, setPpeThreshold] = useState(state.settings.ppeConfidenceThreshold);
  const [autoEscalate, setAutoEscalate] = useState(state.settings.autoEscalateCriticalSafety);
  const [slaCritical, setSlaCritical] = useState(state.settings.slaTargetDaysCritical);
  const [slaMajor, setSlaMajor] = useState(state.settings.slaTargetDaysMajor);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      organizationName: orgName.trim() || state.settings.organizationName,
      isoAuditMode,
      defaultDateRange,
      ppeConfidenceThreshold: Number(ppeThreshold),
      autoEscalateCriticalSafety: autoEscalate,
      slaTargetDaysCritical: Number(slaCritical),
      slaTargetDaysMajor: Number(slaMajor),
    });
  };

  return (
    <QualityLayout
      activeNav="settings"
      breadcrumbs={[{ label: 'Administration' }, { label: 'Workspace Settings' }]}
      contextBadge={state.settings.isoAuditMode ? t('ISO Audit Active') : t('Standard Mode')}
      contextIcon="apartment"
    >
      <div className="max-w-4xl w-full flex flex-col gap-6">
        <section>
          <h1 className="font-headline text-2xl font-semibold text-on-surface">
            {t("Workspace Settings")}
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">
            {t("Configure compliance governance, AI Vision PPE alert thresholds, and NCR remediation SLA targets.")}
          </p>
        </section>

        <form onSubmit={handleSave} className="flex flex-col gap-6">
          <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
            <h2 className="font-title text-base font-semibold text-on-surface border-b border-outline-variant pb-2">
              {t("Organization & Compliance")}
            </h2>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-on-surface">{t("Organization Name")}</span>
              <input
                type="text"
                required
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">
                  {t("Default Dashboard Date Range")}
                </span>
                <select
                  value={defaultDateRange}
                  onChange={(e) =>
                    setDefaultDateRange(e.target.value as WorkspaceSettings['defaultDateRange'])
                  }
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="7d">{t("Last 7 days")}</option>
                  <option value="30d">{t("Last 30 days")}</option>
                  <option value="90d">{t("Last 90 days")}</option>
                  <option value="ytd">{t("Year to Date")}</option>
                </select>
              </label>
            </div>

            <label className="flex items-start gap-3 pt-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isoAuditMode}
                onChange={(e) => setIsoAuditMode(e.target.checked)}
                className="mt-0.5 rounded border-outline text-primary focus:ring-primary"
              />
              <div>
                <span className="text-sm font-medium text-on-surface block">
                  {t("ISO 9001 & OSHA Audit Mode")}
                </span>
                <span className="text-xs text-on-surface-variant">
                  {t("Enforce immutable workflow history timestamps and mandatory verification sign-off notes before closing NCRs.")}
                </span>
              </div>
            </label>
          </section>

          <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
            <h2 className="font-title text-base font-semibold text-on-surface border-b border-outline-variant pb-2">
              {t("AI Vision PPE & NCR SLA Rules")}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">
                  {t("PPE Confidence Threshold (%)")}
                </span>
                <input
                  type="number"
                  min={50}
                  max={99}
                  value={ppeThreshold}
                  onChange={(e) => setPpeThreshold(Number(e.target.value))}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-mono text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">
                  {t("Critical NCR SLA (Days)")}
                </span>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={slaCritical}
                  onChange={(e) => setSlaCritical(Number(e.target.value))}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-mono text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t("Major NCR SLA (Days)")}</span>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={slaMajor}
                  onChange={(e) => setSlaMajor(Number(e.target.value))}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-mono text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </label>
            </div>

            <label className="flex items-start gap-3 pt-2 cursor-pointer">
              <input
                type="checkbox"
                checked={autoEscalate}
                onChange={(e) => setAutoEscalate(e.target.checked)}
                className="mt-0.5 rounded border-outline text-primary focus:ring-primary"
              />
              <div>
                <span className="text-sm font-medium text-on-surface block">
                  {t("Auto-route Critical Safety Detections")}
                </span>
                <span className="text-xs text-on-surface-variant">
                  {t("Immediately notify the assigned Site Manager when critical PPE violations occur in active crane or shaft zones.")}
                </span>
              </div>
            </label>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center gap-2 px-4 py-2 rounded border border-outline-variant bg-surface-container-lowest text-on-surface text-sm font-medium hover:bg-surface-container-low"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>{t("Restore Sample Portfolio Data")}</span>
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>{t("Save Settings")}</span>
            </button>
          </div>
        </form>
      </div>
    </QualityLayout>
  );
}
