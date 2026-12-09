import { useState } from 'react';
import type { AppRoute, PpeInspectionRecord } from '@/types/inspection';
import { ResilientImage } from '@/components/ui/ResilientImage';

import { useLanguage } from '@/features/quality/i18n';
interface PpeDetectionVisualizationProps {
  inspection: PpeInspectionRecord;
  onNavigate: (route: AppRoute) => void;
}

export function PpeDetectionVisualization({
  inspection,
  onNavigate,
}: PpeDetectionVisualizationProps) {
  const { t } = useLanguage();
  const [zoom, setZoom] = useState(100);
  const [showPersons, setShowPersons] = useState(true);
  const [showHelmets, setShowHelmets] = useState(true);
  const [showVests, setShowVests] = useState(true);
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);

  const helmetsCount = inspection.persons.filter((p) => p.helmetStatus === 'Detected').length;
  const vestsCount = inspection.persons.filter((p) => p.vestStatus === 'Detected').length;

  const selectedPerson = inspection.persons.find((p) => p.id === selectedPersonId);

  return (
    <div className="max-w-6xl w-full mx-auto flex flex-col gap-gutter-md">
      {/* Visualization Toolbar: Legend + Zoom Controls */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-md">
          <h1 className="font-title text-title-lg text-on-surface">{t("Bounding Box Overlay")}</h1>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => setShowPersons((v) => !v)}
              aria-pressed={showPersons}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border font-label text-label-sm whitespace-nowrap transition-opacity ${
                showPersons
                  ? 'border-primary bg-primary-90/30 text-primary'
                  : 'border-outline-variant bg-surface text-on-surface-variant opacity-60'
              }`}
            >
              <span className="w-3 h-3 border-2 border-primary inline-block" />
              <span>{t("Person (")}{inspection.persons.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setShowHelmets((v) => !v)}
              aria-pressed={showHelmets}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border font-label text-label-sm whitespace-nowrap transition-opacity ${
                showHelmets
                  ? 'border-success bg-success-container/50 text-on-success-container'
                  : 'border-outline-variant bg-surface text-on-surface-variant opacity-60'
              }`}
            >
              <span className="w-3 h-3 border-2 border-success inline-block" />
              <span>{t("Helmet (")}{helmetsCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setShowVests((v) => !v)}
              aria-pressed={showVests}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border font-label text-label-sm whitespace-nowrap transition-opacity ${
                showVests
                  ? 'border-secondary bg-warning-container/50 text-on-warning-container'
                  : 'border-outline-variant bg-surface text-on-surface-variant opacity-60'
              }`}
            >
              <span className="w-3 h-3 border-2 border-dashed border-secondary inline-block" />
              <span>{t("Safety Vest (")}{vestsCount})</span>
            </button>
          </div>
        </div>

        {/* Zoom Controls */}
        <div className="flex items-center gap-1 shrink-0" role="group" aria-label={t("Image Zoom Controls")}>
          <button
            type="button"
            aria-label={t("Zoom out")}
            disabled={zoom <= 75}
            onClick={() => setZoom((z) => Math.max(75, z - 25))}
            className="px-2.5 py-1.5 rounded border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface disabled:opacity-45"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {t("zoom_out")}
            </span>
          </button>
          <span className="px-3 py-1.5 rounded border border-outline-variant bg-surface font-mono text-mono-sm text-on-surface tabular-nums min-w-[58px] text-center">
            {zoom}%
          </span>
          <button
            type="button"
            aria-label={t("Zoom in")}
            disabled={zoom >= 200}
            onClick={() => setZoom((z) => Math.min(200, z + 25))}
            className="px-2.5 py-1.5 rounded border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface disabled:opacity-45"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {t("zoom_in")}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setZoom(100)}
            className="px-3 py-1.5 rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-sm hover:bg-surface"
          >
            {t("Fit")}
          </button>
        </div>
      </section>

      {/* Image Canvas with Distinct Bounding Boxes */}
      <section
        aria-label={t("Annotated Site Photo")}
        className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm"
      >
        <div className="w-full overflow-auto rounded border border-outline-variant bg-surface">
          <div
            className="relative origin-top-left transition-transform duration-150"
            style={{
              width: `${zoom}%`,
              minWidth: '100%',
            }}
          >
            <ResilientImage variant="inspection"
              src={inspection.imageUrl}
              alt={t("Site photo with AI PPE bounding boxes")}
              fallbackLabel={inspection.filename}
              className="w-full h-[460px] object-cover block"
            />

            {inspection.persons.map((person) => {
              const isUncertain = person.reviewStatus === 'Needs Review';
              const isSelected = selectedPersonId === person.id;

              return (
                <div
                  key={person.id}
                  onClick={() => setSelectedPersonId(isSelected ? null : person.id)}
                  style={{
                    left: `${person.box.left}%`,
                    top: `${person.box.top}%`,
                    width: `${person.box.width}%`,
                    height: `${person.box.height}%`,
                  }}
                  className={`absolute rounded-sm cursor-pointer transition-opacity ${
                    showPersons
                      ? `border-2 ${isUncertain ? 'border-dashed' : ''} ${
                          isSelected ? 'border-secondary ring-2 ring-secondary/40' : 'border-primary'
                        }`
                      : 'border-0'
                  }`}
                >
                  {showPersons && (
                    <span
                      className={`absolute -top-6 left-0 px-1.5 py-0.5 text-on-primary font-mono text-mono-sm rounded-t whitespace-nowrap tabular-nums ${
                        isSelected
                          ? 'bg-secondary'
                          : isUncertain
                          ? 'bg-primary-container'
                          : 'bg-primary'
                      }`}
                    >
                      {t(person.label)} · {person.personConfidence}%
                    </span>
                  )}

                  {/* Helmet Box */}
                  {showHelmets && person.helmetBox && (
                    <div
                      style={{
                        left: `${person.helmetBox.left}%`,
                        top: `${person.helmetBox.top}%`,
                        width: `${person.helmetBox.width}%`,
                        height: `${person.helmetBox.height}%`,
                      }}
                      className="absolute border-2 border-success rounded-sm pointer-events-none"
                    >
                      <span className="absolute -top-5 left-0 px-1 bg-success text-on-primary font-mono text-mono-sm rounded-t whitespace-nowrap tabular-nums">
                        {t("Helmet")} {person.helmetConfidence}%
                      </span>
                    </div>
                  )}

                  {/* Safety Vest Box */}
                  {showVests && person.vestBox && (
                    <div
                      style={{
                        left: `${person.vestBox.left}%`,
                        top: `${person.vestBox.top}%`,
                        width: `${person.vestBox.width}%`,
                        height: `${person.vestBox.height}%`,
                      }}
                      className="absolute border-2 border-dashed border-secondary rounded-sm pointer-events-none"
                    >
                      <span className="absolute -bottom-5 left-0 px-1 bg-secondary text-on-secondary font-mono text-mono-sm rounded-b whitespace-nowrap tabular-nums">
                        {t("Vest")} {person.vestConfidence}%
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {selectedPerson && (
          <div className="mt-gutter-md p-3 rounded border border-outline-variant bg-surface flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex flex-col gap-0.5">
              <span className="font-label text-label-md text-on-surface">
                {t("Selected:")} {t(selectedPerson.label)} ({selectedPerson.reviewStatus})
              </span>
              <span className="font-body text-body-sm text-on-surface-variant">
                {t("Helmet:")} {selectedPerson.helmetStatus} ({selectedPerson.helmetConfidence}{t("%) · Safety Vest:")} {selectedPerson.vestStatus} ({selectedPerson.vestConfidence}%)
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('ai-ppe-review')}
              className="px-3 py-1.5 rounded bg-secondary text-on-secondary font-label text-label-sm hover:opacity-95"
            >
              {t("Review")} {t(selectedPerson.label)}
            </button>
          </div>
        )}

        <div className="mt-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm">
          <span className="font-body text-body-sm text-on-surface-variant">
            {t("Source:")} <span className="font-mono text-mono-sm text-on-surface">{inspection.filename}</span>{' '}
            {t("· Model:")} {inspection.modelVersion}
          </span>
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => onNavigate('ai-ppe')}
              className="px-gutter-md py-gutter-sm rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-md hover:bg-surface"
            >
              {t("Back to Workspace")}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ai-ppe-review')}
              className="px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md hover:bg-primary-container"
            >
              {t("View Person Cards")}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
