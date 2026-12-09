import React, { useState } from 'react';
import { ResilientImage } from '@/components/ui/ResilientImage';
import { useOperations } from '@/features/operations/state/OperationsContext';
import { EVIDENCE_IMAGES } from '@/features/operations/data/sampleData';
import { IssueDraft, Severity } from '@/types/operations';

import { useLanguage } from '@/features/quality/i18n';
export function OperationsAiFormAssistant() {
  const { t } = useLanguage();
  const { setIssueDraft, navigate } = useOperations();

  const [note, setNote] = useState(
    'Tuong tang 2 xuat hien nhieu vet nut gan khu vuc cua so, lop vua trat bi bong troc va chua duoc doi thi cong xu ly.'
  );
  const [attachedImage, setAttachedImage] = useState<{
    name: string;
    sizeLabel: string;
    url: string;
    base64?: string;
    mimeType?: string;
  } | null>({
    name: 'floor2-window-plaster.jpg',
    sizeLabel: '1.42 MB · Attached',
    url: EVIDENCE_IMAGES.wallPlaster,
  });

  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Editable AI Suggestions (pre-populated with Stitch sample values, updated live by Gemini)
  const [title, setTitle] = useState('Wall Cracks and Peeling Plaster');
  const [titleConf, setTitleConf] = useState(94);
  const [issueType, setIssueType] = useState<IssueDraft['issueType']>('Construction Quality');
  const [typeConf, setTypeConf] = useState(92);
  const [severity, setSeverity] = useState<Severity | ''>('');
  const [location, setLocation] = useState('Floor 2, near window area');
  const [locationConf, setLocationConf] = useState(90);
  const [description, setDescription] = useState(
    'A wall has multiple cracks near the window area, and the plaster layer is peeling.'
  );
  const [descConf, setDescConf] = useState(95);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : undefined;
      setAttachedImage({
        name: file.name,
        sizeLabel: `${(file.size / (1024 * 1024)).toFixed(2)} MB · Attached`,
        url: result,
        base64,
        mimeType: file.type || 'image/jpeg',
      });
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateSuggestions = async () => {
    if (!note.trim() || loading) return;
    setLoading(true);
    setErrorMessage(null);
    setStatusMessage('Extracting title, category, and location from note...');

    try {
      const response = await fetch('/api/ai/suggest-issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          note: note.trim(),
          imageBase64: attachedImage?.base64,
          imageMimeType: attachedImage?.mimeType,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate AI suggestions.');
      }

      if (data.title) setTitle(data.title);
      if (typeof data.titleConfidence === 'number') setTitleConf(data.titleConfidence);
      if (
        data.issueType === 'Construction Quality' ||
        data.issueType === 'Safety / PPE' ||
        data.issueType === 'MEP / Installation'
      ) {
        setIssueType(data.issueType);
      }
      if (typeof data.issueTypeConfidence === 'number') setTypeConf(data.issueTypeConfidence);

      if (
        data.severity === 'Minor' ||
        data.severity === 'Major' ||
        data.severity === 'Critical'
      ) {
        setSeverity(data.severity);
      } else {
        setSeverity('');
      }

      if (data.location) setLocation(data.location);
      if (typeof data.locationConfidence === 'number') setLocationConf(data.locationConfidence);
      if (data.description) setDescription(data.description);
      if (typeof data.descriptionConfidence === 'number') setDescConf(data.descriptionConfidence);

      setStatusMessage('Suggestions updated from your observation. Review fields before populating.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to generate suggestions.');
      setStatusMessage(null);
    } finally {
      setLoading(false);
    }
  };

  const handleDiscard = () => {
    setTitle('');
    setLocation('');
    setDescription('');
    setSeverity('');
    setStatusMessage('Draft suggestions cleared.');
  };

  const handlePopulateForm = () => {
    setIssueDraft((prev) => ({
      ...prev,
      title: title.trim(),
      issueType,
      severity,
      location: location.trim(),
      description: description.trim(),
      attachedImageName: attachedImage?.name,
      attachedImageUrl: attachedImage?.url,
    }));
    navigate('create-issue');
  };

  return (
    <main className="flex-1 p-4 lg:p-6 max-w-6xl w-full mx-auto flex flex-col gap-6">
      {/* Page Title */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-headline text-[24px] leading-[32px] font-semibold tracking-[-0.25px] text-on-surface">
            {t("AI-Assisted Issue Entry")}
          </h1>
          <p className="font-body text-[14px] leading-[20px] text-on-surface-variant mt-1 text-balance">
            {t("Describe what happened in plain language to draft structured issue fields. Review and edit every suggestion before populating the form.")}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('create-issue')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-outline bg-surface-container-lowest text-on-surface font-label text-[12px] font-semibold hover:bg-surface shrink-0 whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            {t("arrow_back")}
          </span>
          <span>{t("Back to Issue Form")}</span>
        </button>
      </section>

      {/* Two-Panel Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Panel — User Input */}
        <section
          aria-label={t("User Input")}
          className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4"
        >
          <div className="flex items-center justify-between border-b border-outline-variant pb-2">
            <h2 className="font-title text-[16px] leading-[24px] font-semibold text-on-surface">
              {t("1. User Input")}
            </h2>
            <span className="font-label text-[11px] font-medium text-on-surface-variant">
              {t("Natural Language")}
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="nl-description"
              className="font-label text-[12px] font-semibold text-on-surface"
            >
              {t("Site Observation")}
            </label>
            <textarea
              id="nl-description"
              rows={5}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t("Describe what happened at the construction site...")}
              className="rounded border border-outline-variant bg-surface-container-lowest p-3 font-body text-[14px] leading-[20px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <span className="font-body text-[13px] text-on-surface-variant">
              {t("Supports Vietnamese or English field notes.")}
            </span>
          </div>

          {/* Optional Supporting Image */}
          <div className="flex flex-col gap-1.5">
            <span className="font-label text-[12px] font-semibold text-on-surface">
              {t("Supporting Image (Optional)")}
            </span>
            {attachedImage ? (
              <div className="border border-outline-variant rounded-md p-2 bg-surface/50 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <ResilientImage variant="operations"
                    src={attachedImage.url}
                    alt={t("Attached site defect photo")}
                    className="w-12 h-12 rounded object-cover border border-outline-variant shrink-0"
                  />
                  <div className="min-w-0">
                    <span className="font-label text-[11px] font-medium text-on-surface block truncate">
                      {attachedImage.name}
                    </span>
                    <span className="font-mono text-[12px] font-medium text-on-surface-variant">
                      {attachedImage.sizeLabel}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setAttachedImage(null)}
                  className="text-error font-label text-[11px] font-medium hover:underline shrink-0"
                >
                  {t("Remove")}
                </button>
              </div>
            ) : (
              <div className="border border-dashed border-outline-variant rounded-md p-3 bg-surface/50 flex flex-wrap items-center justify-between gap-2">
                <label className="cursor-pointer inline-flex items-center gap-1.5 font-label text-[12px] font-semibold text-primary hover:underline">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    {t("upload")}
                  </span>
                  <span>{t("Upload Image")}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="sr-only"
                  />
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setAttachedImage({
                      name: 'floor2-window-plaster.jpg',
                      sizeLabel: '1.42 MB · Attached',
                      url: EVIDENCE_IMAGES.wallPlaster,
                    })
                  }
                  className="font-label text-[11px] font-medium text-on-surface-variant hover:text-primary"
                >
                  {t("Use Sample Site Photo")}
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={loading || !note.trim()}
            onClick={handleGenerateSuggestions}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary font-label text-[14px] font-medium hover:bg-primary-container shadow-sm disabled:opacity-60"
          >
            <span
              className={`material-symbols-outlined text-[20px] ${loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            >
              {loading ? t('sync') : t('auto_awesome')}
            </span>
            <span>{loading ? t('Generating Suggestions...') : t('Generate Suggestions')}</span>
          </button>

          {/* Loading / Status Indicator */}
          {(loading || statusMessage) && (
            <div
              role="status"
              className="flex items-center gap-2 px-3 py-2.5 rounded border border-outline-variant bg-info-container/50 text-on-info-container"
            >
              <span
                className={`material-symbols-outlined text-[18px] shrink-0 ${
                  loading ? 'animate-spin' : ''
                }`}
                aria-hidden="true"
              >
                {loading ? t('sync') : t('check_circle')}
              </span>
              <span className="font-body text-[13px]">
                {loading ? (
                  <>
                    <strong>{t("Loading state:")}</strong> {t("Extracting title, category, and location from note...")}
                  </>
                ) : (
                  statusMessage
                )}
              </span>
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="px-3 py-2.5 rounded border border-error/40 bg-error-container/30 text-on-error-container font-body text-[13px]"
            >
              {errorMessage}
            </div>
          )}
        </section>

        {/* Right Panel — AI Suggestions */}
        <section
          aria-label={t("AI Suggestions")}
          className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant pb-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">
                {t("auto_awesome")}
              </span>
              <h2 className="font-title text-[16px] leading-[24px] font-semibold text-on-surface">
                {t("2. AI Suggestions (Editable)")}
              </h2>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-info-container text-on-info-container font-label text-[11px] font-medium whitespace-nowrap">
              {t("Not Saved · Review Required")}
            </span>
          </div>

          {/* Suggested Issue Title */}
          <div className="p-3 rounded-md border border-outline-variant bg-primary-90/20 flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="ai-title"
                className="font-label text-[12px] font-semibold text-on-surface"
              >
                {t("Suggested Issue Title")}
              </label>
              <span className="px-2 py-0.5 rounded bg-info-container text-on-info-container font-mono text-[12px] font-medium whitespace-nowrap tabular-nums">
                {t("AI Suggested ·")} {titleConf}%
              </span>
            </div>
            <input
              id="ai-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-[14px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* Suggested Issue Type & Severity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3 rounded-md border border-outline-variant bg-primary-90/20 flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <label
                  htmlFor="ai-type"
                  className="font-label text-[12px] font-semibold text-on-surface"
                >
                  {t("Issue Type")}
                </label>
                <span className="px-2 py-0.5 rounded bg-info-container text-on-info-container font-mono text-[12px] font-medium whitespace-nowrap tabular-nums">
                  {t("AI ·")} {typeConf}%
                </span>
              </div>
              <select
                id="ai-type"
                value={issueType}
                onChange={(e) => setIssueType(e.target.value as IssueDraft['issueType'])}
                className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-[13px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="Construction Quality">{t("Construction Quality")}</option>
                <option value="Safety / PPE">{t("Safety / PPE")}</option>
                <option value="MEP / Installation">{t("MEP / Installation")}</option>
              </select>
            </div>

            {/* Missing / Uncertain Severity: Needs user input */}
            <div
              className={`p-3 rounded-md border flex flex-col gap-1.5 ${
                severity === ''
                  ? 'border-secondary bg-warning-container/40'
                  : 'border-outline-variant bg-primary-90/20'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-1">
                <label
                  htmlFor="ai-severity"
                  className="font-label text-[12px] font-semibold text-on-surface"
                >
                  {t("Severity")}
                </label>
                <span
                  className={`px-2 py-0.5 rounded font-label text-[11px] font-medium whitespace-nowrap ${
                    severity === ''
                      ? 'bg-warning-container text-on-warning-container'
                      : 'bg-success-container text-on-success-container'
                  }`}
                >
                  {severity === '' ? t('Needs user input') : t('Confirmed')}
                </span>
              </div>
              <select
                id="ai-severity"
                value={severity}
                onChange={(e) => setSeverity(e.target.value as Severity | '')}
                className={`rounded border bg-surface-container-lowest px-3 py-2 font-body text-[13px] text-on-surface focus:outline-none focus:ring-1 ${
                  severity === ''
                    ? 'border-secondary focus:border-secondary focus:ring-secondary'
                    : 'border-outline-variant focus:border-primary focus:ring-primary'
                }`}
              >
                <option value="">{t("Needs user input — Select severity...")}</option>
                <option value="Minor">{t("Minor")}</option>
                <option value="Major">{t("Major")}</option>
                <option value="Critical">{t("Critical")}</option>
              </select>
            </div>
          </div>

          {/* Suggested Location */}
          <div className="p-3 rounded-md border border-outline-variant bg-primary-90/20 flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="ai-location"
                className="font-label text-[12px] font-semibold text-on-surface"
              >
                {t("Suggested Location")}
              </label>
              <span className="px-2 py-0.5 rounded bg-info-container text-on-info-container font-mono text-[12px] font-medium whitespace-nowrap tabular-nums">
                {t("AI Suggested ·")} {locationConf}%
              </span>
            </div>
            <input
              id="ai-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-[14px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* Suggested Description */}
          <div className="p-3 rounded-md border border-outline-variant bg-primary-90/20 flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="ai-desc"
                className="font-label text-[12px] font-semibold text-on-surface"
              >
                {t("Suggested Description")}
              </label>
              <span className="px-2 py-0.5 rounded bg-info-container text-on-info-container font-mono text-[12px] font-medium whitespace-nowrap tabular-nums">
                {t("AI Suggested ·")} {descConf}%
              </span>
            </div>
            <textarea
              id="ai-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="rounded border border-outline-variant bg-surface-container-lowest p-3 font-body text-[14px] leading-[20px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* Confirmation Bar */}
          <div className="pt-4 border-t border-outline-variant flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <span className="font-body text-[13px] text-on-surface-variant">
              {t("Confirming populates the Create Issue form without auto-saving.")}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleDiscard}
                className="px-4 py-2 rounded border border-outline bg-surface-container-lowest text-on-surface font-label text-[12px] font-semibold hover:bg-surface"
              >
                {t("Discard")}
              </button>
              <button
                type="button"
                onClick={handlePopulateForm}
                className="px-4 py-2 rounded bg-secondary text-on-secondary font-label text-[12px] font-semibold hover:opacity-95 shadow-sm"
              >
                {t("Populate Issue Form")}
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
