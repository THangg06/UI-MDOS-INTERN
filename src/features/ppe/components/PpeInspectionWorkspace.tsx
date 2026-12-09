import { useState, type ChangeEvent, type DragEvent } from 'react';
import { SAMPLE_PPE_PHOTOS, STITCH_IMAGES } from '@/features/inspection/data/sampleData';
import type { AppRoute, PpeBoundingBox, PpeInspectionRecord } from '@/types/inspection';
import { ResilientImage } from '@/components/ui/ResilientImage';

import { useLanguage } from '@/features/quality/i18n';
interface PpeInspectionWorkspaceProps {
  inspection: PpeInspectionRecord;
  reviewQueueCount: number;
  onUpdateInspection: (updated: PpeInspectionRecord) => void;
  onNavigate: (route: AppRoute) => void;
}

type AnalysisState = 'results' | 'processing' | 'failed';

export function PpeInspectionWorkspace({
  inspection,
  reviewQueueCount,
  onUpdateInspection,
  onNavigate,
}: PpeInspectionWorkspaceProps) {
  const { t } = useLanguage();
  const [selectedFilename, setSelectedFilename] = useState(inspection.filename);
  const [selectedDimensions, setSelectedDimensions] = useState(inspection.dimensions);
  const [previewUrl, setPreviewUrl] = useState(inspection.imageUrl);
  const [isLowRes, setIsLowRes] = useState(false);

  const [project, setProject] = useState(inspection.projectLabel);
  const [site, setSite] = useState(inspection.siteLabel);
  const [location, setLocation] = useState(inspection.location);
  const [analysisState, setAnalysisState] = useState<AnalysisState>('results');
  const [isDragging, setIsDragging] = useState(false);

  const runAnalysis = (
    filename: string,
    dimensions: string,
    imageUrl: string,
    lowResFlag: boolean
  ) => {
    setAnalysisState('processing');
    window.setTimeout(() => {
      if (lowResFlag) {
        setAnalysisState('failed');
        return;
      }

      const isCam04 = filename.includes('cam04') || filename.includes('vest');
      const nextPersons: PpeBoundingBox[] = isCam04
        ? [
            {
              id: 'person-1',
              label: 'Person 1',
              personConfidence: 95,
              helmetStatus: 'Detected',
              helmetConfidence: 93,
              vestStatus: 'Not Detected',
              vestConfidence: 90,
              reviewStatus: 'Possible Missing Helmet',
              box: { left: 28, top: 18, width: 24, height: 70 },
              helmetBox: { left: 30, top: 4, width: 40, height: 15 },
              notes: 'High-visibility vest not detected on upper torso. Needs supervisor confirmation.',
            },
            {
              id: 'person-2',
              label: 'Person 2',
              personConfidence: 92,
              helmetStatus: 'Detected',
              helmetConfidence: 91,
              vestStatus: 'Detected',
              vestConfidence: 89,
              reviewStatus: 'PPE Detected',
              box: { left: 58, top: 22, width: 20, height: 64 },
              helmetBox: { left: 28, top: 4, width: 42, height: 16 },
              vestBox: { left: 22, top: 24, width: 56, height: 34 },
            },
          ]
        : [
            {
              id: 'person-1',
              label: 'Person 1',
              personConfidence: 96,
              helmetStatus: 'Detected',
              helmetConfidence: 94,
              vestStatus: 'Detected',
              vestConfidence: 92,
              reviewStatus: 'PPE Detected',
              box: { left: 14, top: 20, width: 20, height: 68 },
              helmetBox: { left: 26, top: 2, width: 44, height: 16 },
              vestBox: { left: 20, top: 24, width: 58, height: 34 },
            },
            {
              id: 'person-2',
              label: 'Person 2',
              personConfidence: 91,
              helmetStatus: 'Not Detected',
              helmetConfidence: 89,
              vestStatus: 'Detected',
              vestConfidence: 91,
              reviewStatus: 'Possible Missing Helmet',
              box: { left: 41, top: 22, width: 20, height: 66 },
              vestBox: { left: 20, top: 25, width: 58, height: 34 },
            },
            {
              id: 'person-3',
              label: 'Person 3',
              personConfidence: 64,
              helmetStatus: 'Unknown',
              helmetConfidence: 54,
              vestStatus: 'Detected',
              vestConfidence: 88,
              reviewStatus: 'Needs Review',
              box: { left: 69, top: 25, width: 18, height: 62 },
              vestBox: { left: 22, top: 26, width: 56, height: 32 },
              notes:
                'Head region partially occluded by scaffolding. Manual inspection required before any incident is logged.',
            },
          ];

      onUpdateInspection({
        ...inspection,
        filename,
        dimensions,
        projectLabel: project,
        siteLabel: site,
        location,
        imageUrl,
        analyzedAt: 'Just now',
        persons: nextPersons,
        reviewQueuePending: true,
      });
      setAnalysisState('results');
    }, 650);
  };

  const handleImageFile = (file: File | undefined) => {
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const dims = `${img.naturalWidth} × ${img.naturalHeight} px`;
      const low = img.naturalWidth < 640 || img.naturalHeight < 480;
      setSelectedFilename(file.name);
      setSelectedDimensions(dims);
      setPreviewUrl(objectUrl);
      setIsLowRes(low);
      runAnalysis(file.name, dims, objectUrl, low);
    };
    img.onerror = () => {
      setSelectedFilename(file.name);
      setSelectedDimensions('1920 × 1080 px');
      setPreviewUrl(STITCH_IMAGES.ppeCrew);
      setIsLowRes(false);
    };
    img.src = objectUrl;
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    handleImageFile(e.target.files?.[0]);
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleImageFile(e.dataTransfer.files?.[0]);
  };

  const helmetsCount = inspection.persons.filter((p) => p.helmetStatus === 'Detected').length;
  const vestsCount = inspection.persons.filter((p) => p.vestStatus === 'Detected').length;
  const flaggedCount = inspection.persons.filter((p) => p.reviewStatus !== 'PPE Detected').length;

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Page Header */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-on-surface">{t("AI PPE Inspection")}</h1>
          <p className="font-body text-body-md text-on-surface-variant mt-1 text-balance">
            {t("Analyze construction-site images for potential PPE violations.")}
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('ai-ppe-review')}
            className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-sm rounded border border-outline bg-surface-container-lowest text-on-surface font-label text-label-lg hover:bg-surface whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {t("fact_check")}
            </span>
            <span className="tabular-nums">{t("Review Queue (")}{reviewQueueCount})</span>
          </button>
        </div>
      </section>

      {/* Two-Panel Inspection Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Left Panel — Image Input */}
        <section
          aria-label={t("Image Input")}
          className="lg:col-span-6 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
        >
          <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
            <h2 className="font-title text-title-lg text-on-surface">{t("Image Input")}</h2>
            <span className="font-label text-label-sm text-on-surface-variant">
              {t("Static Image Analysis")}
            </span>
          </div>

          {/* Drag & Drop + Browse */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-md p-gutter-md flex flex-col sm:flex-row items-center justify-between gap-gutter-md transition-colors ${
              isDragging
                ? 'border-primary bg-surface-container-low'
                : 'border-outline-variant bg-surface/50'
            }`}
          >
            <div className="flex items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined text-[24px] text-primary shrink-0"
                aria-hidden="true"
              >
                {t("add_photo_alternate")}
              </span>
              <div>
                <p className="font-label text-label-md text-on-surface">{t("Drop site photo here")}</p>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {t("JPG or PNG · Min 640×480 px")}
                </p>
              </div>
            </div>
            <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-outline bg-surface-container-lowest text-on-surface font-label text-label-md hover:bg-surface cursor-pointer shrink-0">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {t("folder_open")}
              </span>
              <span>{t("Browse Image")}</span>
              <input
                type="file"
                accept="image/jpeg,image/png"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          </div>

          {/* Quick Sample Switcher */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-label text-label-sm text-on-surface-variant mr-1">
              {t("Sample Frames:")}
            </span>
            {SAMPLE_PPE_PHOTOS.map((sample) => {
              const active = selectedFilename === sample.filename;
              return (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => {
                    setSelectedFilename(sample.filename);
                    setSelectedDimensions(sample.dimensions);
                    setPreviewUrl(sample.imageUrl);
                    setIsLowRes(Boolean(sample.lowRes));
                    runAnalysis(
                      sample.filename,
                      sample.dimensions,
                      sample.imageUrl,
                      Boolean(sample.lowRes)
                    );
                  }}
                  className={`px-2 py-1 rounded text-label-sm font-label border transition-colors ${
                    active
                      ? 'border-primary bg-primary-90/40 text-primary'
                      : 'border-outline-variant bg-surface text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {t(sample.label)}
                </button>
              );
            })}
          </div>

          {/* Image Preview */}
          <div className="border border-outline-variant rounded-md overflow-hidden bg-surface">
            <ResilientImage variant="inspection"
              src={previewUrl}
              alt={t("Uploaded site photo of construction workers")}
              fallbackLabel={selectedFilename}
              className="w-full h-56 object-cover"
            />
            <div className="px-gutter-sm py-2 bg-surface-container-lowest border-t border-outline-variant flex items-center justify-between gap-2">
              <span className="font-mono text-mono-sm text-on-surface truncate">
                {selectedFilename}
              </span>
              <span className="font-mono text-mono-sm text-on-surface-variant shrink-0 tabular-nums">
                {selectedDimensions}
              </span>
            </div>
          </div>

          {/* Context Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="flex flex-col gap-1">
              <label htmlFor="ppe-project" className="font-label text-label-sm text-on-surface-variant">
                {t("Project")}
              </label>
              <select
                id="ppe-project"
                value={project}
                onChange={(e) => setProject(e.target.value)}
                className="rounded border border-outline-variant bg-surface-container-lowest px-2.5 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              >
                <option>{t("PRJ-VN-01 · Vinhomes Grand Park")}</option>
                <option>{t("PRJ-VN-02 · HCMC Metro Depot")}</option>
                <option>{t("PRJ-VN-03 · Landmark Tower S2")}</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="ppe-site" className="font-label text-label-sm text-on-surface-variant">
                {t("Site")}
              </label>
              <select
                id="ppe-site"
                value={site}
                onChange={(e) => setSite(e.target.value)}
                className="rounded border border-outline-variant bg-surface-container-lowest px-2.5 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              >
                <option>{t("SITE-HCM-01 · Tower S10")}</option>
                <option>{t("SITE-HCM-02 · Concourse L2")}</option>
                <option>{t("SITE-HN-01 · Podium B2")}</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="ppe-location" className="font-label text-label-sm text-on-surface-variant">
              {t("Location (Optional)")}
            </label>
            <input
              id="ppe-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>

          <button
            type="button"
            disabled={analysisState === 'processing'}
            onClick={() => runAnalysis(selectedFilename, selectedDimensions, previewUrl, isLowRes)}
            className="w-full inline-flex items-center justify-center gap-2 px-gutter-md py-2.5 rounded bg-secondary text-on-secondary font-label text-label-lg hover:opacity-95 shadow-sm disabled:opacity-70"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {analysisState === 'processing' ? t('hourglass_top') : t('analytics')}
            </span>
            <span>{analysisState === 'processing' ? t('Analyzing Image...') : t('Analyze Image')}</span>
          </button>
        </section>

        {/* Right Panel — Detection Results */}
        <section aria-label={t("Detection Results")} className="lg:col-span-6 flex flex-col gap-gutter-md">
          {/* Main Results Card */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
              <h2 className="font-title text-title-lg text-on-surface">{t("Detection Results")}</h2>
              {analysisState === 'results' && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-md whitespace-nowrap">
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    {t("pending_actions")}
                  </span>
                  {t("Review Required (Unconfirmed)")}
                </span>
              )}
              {analysisState === 'processing' && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-info-container text-on-info-container font-label text-label-md whitespace-nowrap">
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    {t("hourglass_top")}
                  </span>
                  {t("Processing Frame")}
                </span>
              )}
              {analysisState === 'failed' && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container font-label text-label-md whitespace-nowrap">
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    {t("broken_image")}
                  </span>
                  {t("Unable to Analyze")}
                </span>
              )}
            </div>

            {analysisState === 'processing' && (
              <div className="py-12 flex flex-col items-center justify-center gap-3 text-center">
                <div className="w-12 h-12 rounded-full bg-info-container text-on-info-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                    {t("hourglass_top")}
                  </span>
                </div>
                <p className="font-title text-title-md text-on-surface">
                  {t("Running PPE object detection model...")}
                </p>
                <p className="font-body text-body-sm text-on-surface-variant max-w-sm">
                  {t("Scanning")} {selectedFilename} {t("for persons, safety helmets, and reflective vests.")}
                </p>
              </div>
            )}

            {analysisState === 'failed' && (
              <div className="flex flex-col gap-gutter-md py-4">
                <div className="flex items-start gap-2 px-3 py-3 rounded bg-error-container/70 text-on-error-container border border-error/30">
                  <span
                    className="material-symbols-outlined text-[20px] shrink-0 mt-0.5"
                    aria-hidden="true"
                  >
                    {t("broken_image")}
                  </span>
                  <div className="font-body text-body-sm">
                    <strong>{t("Unable to Analyze:")}</strong> {t("Image resolution (")}{selectedDimensions}{t(") is below 640×480 px or contains heavy motion blur. Please upload a clearer photo.")}
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      const fallback = SAMPLE_PPE_PHOTOS[0];
                      setSelectedFilename(fallback.filename);
                      setSelectedDimensions(fallback.dimensions);
                      setPreviewUrl(fallback.imageUrl);
                      setIsLowRes(false);
                      runAnalysis(fallback.filename, fallback.dimensions, fallback.imageUrl, false);
                    }}
                    className="px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md hover:bg-primary-container"
                  >
                    {t("Load Standard 1080p Sample")}
                  </button>
                </div>
              </div>
            )}

            {analysisState === 'results' && (
              <>
                {/* Key Detection Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
                  <div className="p-3 rounded border border-outline-variant bg-surface/50">
                    <span className="font-label text-label-sm text-on-surface-variant block">
                      {t("Persons")}
                    </span>
                    <span className="font-headline text-headline-md text-on-surface tabular-nums">
                      {inspection.persons.length}
                    </span>
                  </div>
                  <div className="p-3 rounded border border-outline-variant bg-surface/50">
                    <span className="font-label text-label-sm text-on-surface-variant block">
                      {t("Helmets")}
                    </span>
                    <span className="font-headline text-headline-md text-success tabular-nums">
                      {helmetsCount}
                    </span>
                  </div>
                  <div className="p-3 rounded border border-outline-variant bg-surface/50">
                    <span className="font-label text-label-sm text-on-surface-variant block">
                      {t("Safety Vests")}
                    </span>
                    <span className="font-headline text-headline-md text-success tabular-nums">
                      {vestsCount}
                    </span>
                  </div>
                  <div className="p-3 rounded border border-outline-variant bg-warning-container/40">
                    <span className="font-label text-label-sm text-on-warning-container block whitespace-nowrap">
                      {t("Flagged")}
                    </span>
                    <span className="font-headline text-headline-md text-secondary tabular-nums">
                      {flaggedCount}
                    </span>
                  </div>
                </div>

                {/* Per-Person Confidence Summary */}
                <div className="flex flex-col gap-gutter-sm">
                  <h3 className="font-label text-label-md text-on-surface">
                    {t("Per-Person Confidence Summary")}
                  </h3>
                  <ul className="divide-y divide-outline-variant border border-outline-variant rounded-md">
                    {inspection.persons.map((person) => {
                      const badgeStyle =
                        person.reviewStatus === 'PPE Detected'
                          ? 'bg-success-container text-on-success-container'
                          : person.reviewStatus === 'Possible Missing Helmet'
                          ? 'bg-warning-container text-on-warning-container'
                          : 'bg-info-container text-on-info-container';

                      const helmetText =
                        person.helmetStatus === 'Detected'
                          ? `Helmet (${person.helmetConfidence}%)`
                          : person.helmetStatus === 'Not Detected'
                          ? `Helmet Not Detected (${person.helmetConfidence}%)`
                          : `Helmet Unknown (${person.helmetConfidence}% occluded)`;

                      const vestText =
                        person.vestStatus === 'Detected'
                          ? `Safety Vest (${person.vestConfidence}%)`
                          : `Safety Vest Not Detected (${person.vestConfidence}%)`;

                      return (
                        <li
                          key={person.id}
                          className="p-3 flex flex-wrap items-center justify-between gap-gutter-sm hover:bg-surface/40"
                        >
                          <div>
                            <span className="font-label text-label-md text-on-surface">
                              {t(person.label)}
                            </span>
                            <span className="font-body text-body-sm text-on-surface-variant block">
                              {helmetText} · {vestText}
                            </span>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${badgeStyle}`}
                          >
                            {person.humanDecision || person.reviewStatus}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
                  <button
                    type="button"
                    onClick={() => onNavigate('ai-ppe-visualization')}
                    className="px-gutter-md py-gutter-sm rounded border border-outline bg-surface-container-lowest text-on-surface font-label text-label-md hover:bg-surface"
                  >
                    {t("Inspect Bounding Boxes")}
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('ai-ppe-review')}
                    className="px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md hover:bg-primary-container"
                  >
                    {t("Proceed to Human Review")}
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Model States Reference */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-on-surface-variant">
                {t("Analysis State Examples")}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAnalysisState('processing')}
                  className="font-label text-label-sm text-primary hover:underline"
                >
                  {t("Preview Processing")}
                </button>
                <span className="text-outline" aria-hidden="true">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => setAnalysisState('failed')}
                  className="font-label text-label-sm text-error hover:underline"
                >
                  {t("Preview Failure")}
                </button>
                {analysisState !== 'results' && (
                  <>
                    <span className="text-outline" aria-hidden="true">
                      ·
                    </span>
                    <button
                      type="button"
                      onClick={() => setAnalysisState('results')}
                      className="font-label text-label-sm text-success hover:underline"
                    >
                      {t("Restore Results")}
                    </button>
                  </>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded bg-info-container/60 text-on-info-container">
              <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
                {t("hourglass_top")}
              </span>
              <span className="font-body text-body-sm">
                <strong>{t("Processing:")}</strong> {t("Running PPE object detection model on uploaded image...")}
              </span>
            </div>
            <div className="flex items-start gap-2 px-3 py-2 rounded bg-error-container/70 text-on-error-container">
              <span
                className="material-symbols-outlined text-[18px] shrink-0 mt-0.5"
                aria-hidden="true"
              >
                {t("broken_image")}
              </span>
              <span className="font-body text-body-sm">
                <strong>{t("Unable to Analyze:")}</strong> {t("Image resolution is below 640×480 px or contains heavy motion blur. Please upload a clearer photo.")}
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
