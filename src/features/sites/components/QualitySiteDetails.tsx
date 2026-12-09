import React, { useState } from 'react';
import { ArrowRight, Edit3, MapPin, Plus, X } from 'lucide-react';
import { QualityLayout } from '@/components/layout/QualityLayout';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useQuality } from '@/features/quality/state/QualityContext';
import { isReadOnlyRole, canRecordFinding } from '@/features/quality/roleUi';

import { useLanguage } from '@/features/quality/i18n';
export function QualitySiteDetails() {
  const { t } = useLanguage();
  const { state, currentUser, route, navigate, updateSite } = useQuality();
  const readOnly = isReadOnlyRole(currentUser.role);

  const site = state.sites.find((s) => s.id === route.siteId) || state.sites[0];
  const project =
    state.projects.find((p) => p.id === site.projectId) || state.projects[0];

  const [selectedAreaId, setSelectedAreaId] = useState<string>(site.areas[0]?.id || '');
  const selectedArea =
    site.areas.find((a) => a.id === selectedAreaId) || site.areas[0];

  const [selectedFloorId, setSelectedFloorId] = useState<string>(
    selectedArea?.floors[0]?.id || ''
  );
  const selectedFloor =
    selectedArea?.floors.find((f) => f.id === selectedFloorId) ||
    selectedArea?.floors[0];

  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState(site.name);
  const [editManager, setEditManager] = useState(site.manager);
  const [editAddress, setEditAddress] = useState(site.address);

  const openIssueCount = state.issues.filter(
    (i) => i.siteId === site.id && i.status !== 'Verified / Closed'
  ).length;

  const getAreaCount = (areaId: string) => {
    const area = site.areas.find((a) => a.id === areaId);
    if (!area) return 0;
    return area.floors.reduce(
      (sum, fl) => sum + fl.workItems.reduce((s2, wi) => s2 + wi.issueCount, 0),
      0
    );
  };

  const getFloorCount = (floorId: string) => {
    const floor = selectedArea?.floors.find((f) => f.id === floorId);
    if (!floor) return 0;
    return floor.workItems.reduce((sum, wi) => sum + wi.issueCount, 0);
  };

  const handleEditSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSite(site.id, {
      name: editName.trim() || site.name,
      manager: editManager.trim() || site.manager,
      address: editAddress.trim() || site.address,
    });
    setEditOpen(false);
  };

  return (
    <QualityLayout
      activeNav="site-details"
      breadcrumbs={[
        { label: 'Projects', onClick: () => navigate({ screen: 'projects' }) },
        {
          label: project.code,
          onClick: () => navigate({ screen: 'project-details', projectId: project.id }),
        },
        {
          label: 'Sites',
          onClick: () => navigate({ screen: 'sites', projectId: project.id }),
        },
        { label: site.code },
      ]}
      contextBadge={site.name}
      contextIcon="location"
    >
      {/* Site Header */}
      <section className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[13px] text-primary px-2 py-0.5 rounded bg-primary-90/50">
              {site.code}
            </span>
            <StatusBadge status={site.status} />
          </div>
          <h1 className="font-headline text-2xl font-semibold text-on-surface mt-1">
            {site.name}
          </h1>
          <p className="text-sm text-on-surface-variant">
            {t("Project:")} {project.code} ({project.name}) · {site.address}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!readOnly && <button
            type="button"
            onClick={() => {
              setEditName(site.name);
              setEditManager(site.manager);
              setEditAddress(site.address);
              setEditOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded border border-outline-variant bg-surface-container-lowest text-on-surface text-sm font-medium hover:bg-surface-container-low whitespace-nowrap"
          >
            <Edit3 className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>{t("Edit Site")}</span>
          </button>}
          {canRecordFinding(currentUser.role) && <button
            type="button"
            onClick={() =>
              navigate({ screen: 'create-issue', projectId: project.id, siteId: site.id })
            }
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container whitespace-nowrap"
          >
            <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>{t("Log Issue")}</span>
          </button>}
        </div>
      </section>

      {/* Site Info Summary Cards */}
      <section aria-label={t("Site Metadata")} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-1">
          <span className="text-[11px] font-medium text-on-surface-variant">{t("Project Association")}</span>
          <span className="font-title text-[15px] font-semibold text-primary">
            {project.name.split('—')[0].trim()}
          </span>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-1">
          <span className="text-[11px] font-medium text-on-surface-variant">{t("Site Manager")}</span>
          <span className="font-title text-[15px] font-semibold text-on-surface">{site.manager}</span>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-1">
          <span className="text-[11px] font-medium text-on-surface-variant">{t("Address")}</span>
          <span className="text-[13px] text-on-surface">{site.address}</span>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-1">
          <span className="text-[11px] font-medium text-on-surface-variant">{t("Open Issues")}</span>
          <span className="font-headline text-xl font-semibold text-secondary tabular-nums">
            {openIssueCount} {t("Active")}
          </span>
        </div>
      </section>

      {/* Construction Location Hierarchy */}
      <section
        aria-label={t("Construction Location Hierarchy")}
        className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-6"
      >
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-outline-variant pb-4">
          <div>
            <h2 className="font-title text-base font-semibold text-on-surface">
              {t("Construction Location Hierarchy")}
            </h2>
            <p className="text-[13px] text-on-surface-variant">
              {t("Navigate structured quality inspection zones: Site → Area → Floor → Work Item")}
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-on-surface-variant flex-wrap">
            <span className="px-2 py-0.5 rounded bg-primary text-on-primary text-[11px] font-medium">
              {t("Site")}
            </span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="px-2 py-0.5 rounded bg-surface-container text-primary text-[11px] font-medium">
              {t("Area")}
            </span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="px-2 py-0.5 rounded bg-surface-variant text-on-surface text-[11px] font-medium">
              {t("Floor")}
            </span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="px-2 py-0.5 rounded bg-warning-container text-on-warning-container text-[11px] font-medium">
              {t("Work Item")}
            </span>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
          {/* Level 1: Site */}
          <div className="border border-outline-variant rounded-md bg-surface/50 p-4 flex flex-col gap-2">
            <span className="text-[11px] font-semibold text-on-surface-variant">{t("1. Site")}</span>
            <div className="p-3 rounded border-2 border-primary bg-surface-container-lowest flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <MapPin className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                <span className="text-sm font-medium text-on-surface truncate">
                  {site.name.split('—')[0].trim()}
                </span>
              </div>
              <span className="font-mono text-xs text-primary tabular-nums">{openIssueCount}</span>
            </div>
          </div>

          {/* Level 2: Area */}
          <div className="border border-outline-variant rounded-md bg-surface/50 p-4 flex flex-col gap-2">
            <span className="text-[11px] font-semibold text-on-surface-variant">{t("2. Area")}</span>
            {site.areas.map((area) => {
              const isSelected = area.id === selectedArea?.id;
              return (
                <button
                  key={area.id}
                  type="button"
                  onClick={() => {
                    setSelectedAreaId(area.id);
                    setSelectedFloorId(area.floors[0]?.id || '');
                  }}
                  className={`text-left p-3 rounded bg-surface-container-lowest flex items-center justify-between gap-2 transition-colors ${
                    isSelected
                      ? 'border-2 border-primary font-medium'
                      : 'border border-outline-variant hover:border-primary'
                  }`}
                >
                  <span className="text-sm text-on-surface">{area.name}</span>
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      isSelected ? 'text-primary' : 'text-on-surface-variant'
                    }`}
                  >
                    {getAreaCount(area.id)}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Level 3: Floor */}
          <div className="border border-outline-variant rounded-md bg-surface/50 p-4 flex flex-col gap-2">
            <span className="text-[11px] font-semibold text-on-surface-variant">{t("3. Floor")}</span>
            {selectedArea?.floors.map((floor) => {
              const isSelected = floor.id === selectedFloor?.id;
              return (
                <button
                  key={floor.id}
                  type="button"
                  onClick={() => setSelectedFloorId(floor.id)}
                  className={`text-left p-3 rounded bg-surface-container-lowest flex items-center justify-between gap-2 transition-colors ${
                    isSelected
                      ? 'border-2 border-primary font-medium'
                      : 'border border-outline-variant hover:border-primary'
                  }`}
                >
                  <span className="text-sm text-on-surface">{floor.name}</span>
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      isSelected ? 'text-primary' : 'text-on-surface-variant'
                    }`}
                  >
                    {getFloorCount(floor.id)}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Level 4: Work Item */}
          <div className="border border-outline-variant rounded-md bg-surface/50 p-4 flex flex-col gap-2">
            <span className="text-[11px] font-semibold text-on-surface-variant">{t("4. Work Item")}</span>
            {selectedFloor?.workItems.map((wi) => {
              const pillColor =
                wi.issueCount >= 3
                  ? 'bg-error-container text-on-error-container'
                  : wi.issueCount > 0
                  ? 'bg-warning-container text-on-warning-container'
                  : 'bg-success-container text-on-success-container';
              return (
                <button
                  key={wi.id}
                  type="button"
                  onClick={() => navigate({ screen: 'issues', siteId: site.id })}
                  className="text-left p-3 rounded border border-outline-variant bg-surface-container-lowest hover:border-primary flex items-center justify-between gap-2 transition-colors"
                >
                  <span className="text-sm text-on-surface">{wi.name}</span>
                  <span className={`px-2 py-0.5 rounded font-mono text-xs tabular-nums ${pillColor}`}>
                    {wi.issueCount}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Edit Site Modal */}
      {editOpen && (
        <div className="fixed inset-0 z-50 bg-scrim/50 flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-site-title"
            className="w-full max-w-md rounded-lg bg-surface-container-lowest border border-outline-variant shadow-xl overflow-hidden"
          >
            <header className="px-6 py-4 border-b border-outline-variant flex items-center justify-between">
              <h2 id="edit-site-title" className="font-title text-base font-semibold text-on-surface">
                {t("Edit Site —")} {site.code}
              </h2>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                aria-label={t("Close dialog")}
                className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </header>
            <form onSubmit={handleEditSave} className="p-6 flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t("Site Name")}</span>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t("Site Manager")}</span>
                <input
                  type="text"
                  required
                  value={editManager}
                  onChange={(e) => setEditManager(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t("Address")}</span>
                <input
                  type="text"
                  required
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </label>
              <div className="pt-3 border-t border-outline-variant flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  className="px-4 py-2 rounded border border-outline-variant text-sm font-medium text-on-surface hover:bg-surface-container-low"
                >
                  {t("Cancel")}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container"
                >
                  {t("Save Site")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </QualityLayout>
  );
}
