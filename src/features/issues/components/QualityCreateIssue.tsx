import { useLanguage } from '@/features/quality/i18n';
import React, { useMemo, useState } from 'react';
import { Camera, Info, Sparkles, Trash2 } from 'lucide-react';
import { QualityLayout } from '@/components/layout/QualityLayout';
import { ResilientImage } from '@/components/ui/ResilientImage';
import { useQuality } from '@/features/quality/state/QualityContext';
import { ASSETS } from '@/features/quality/data/seedData';
import { EvidenceItem, IssueCategory, IssueType, Severity } from '@/types/quality';

interface AiSuggestion {
  title: string;
  type: IssueType;
  category: IssueCategory;
  severity: Severity;
  projectId: string;
  siteId: string;
  areaName: string;
  floorName: string;
  workItemName: string;
  description: string;
}

export function QualityCreateIssue() {
  const { t } = useLanguage();
  const { state, currentUser, route, navigate, createIssue, showToast, selectedProjectId } = useQuality();

  // Màn ghi nhận mới của Cán bộ kỹ thuật tự lấy công trường đang chọn.
  const initialProjectId =
    route.projectId || selectedProjectId || state.projects[0]?.id || 'prj-vn-01';
  const initialSites = state.sites.filter((s) => s.projectId === initialProjectId);
  const initialSite =
    state.sites.find((s) => s.id === route.siteId) || initialSites[0] || state.sites[0];

  const [aiPrompt, setAiPrompt] = useState(
    'Hairline concrete surface cracks observed on Shear Wall C2 at Level 12 in Tower S10 after formwork removal.'
  );

  const [aiSuggestion, setAiSuggestion] = useState<AiSuggestion>({
    title: 'Concrete surface cracks on Shear Wall C2',
    type: 'Quality',
    category: 'Structural Concrete',
    severity: 'Major',
    projectId: initialProjectId,
    siteId: initialSite?.id || 'site-hcm-01',
    areaName: initialSite?.areas[0]?.name || 'Zone A — Core',
    floorName: initialSite?.areas[0]?.floors[1]?.name || initialSite?.areas[0]?.floors[0]?.name || 'Level 12',
    workItemName: 'Concrete Pouring',
    description:
      'Hairline concrete surface cracks (~0.3mm width) observed along the north face of Shear Wall C2 immediately after formwork stripping.',
  });

  const [title, setTitle] = useState('Concrete surface cracks on Shear Wall C2');
  const [issueType, setIssueType] = useState<IssueType>('Quality');
  const [category, setCategory] = useState<IssueCategory>('Structural Concrete');
  const [severity, setSeverity] = useState<Severity>('Major');
  const [projectId, setProjectId] = useState<string>(initialProjectId);
  const [siteId, setSiteId] = useState<string>(initialSite?.id || state.sites[0]?.id || '');
  const [description, setDescription] = useState(
    'Hairline concrete surface cracks (~0.3mm width) observed along the north face of Shear Wall C2 immediately after formwork stripping.'
  );

  const selectedSite = useMemo(
    () => state.sites.find((s) => s.id === siteId) || state.sites[0],
    [state.sites, siteId]
  );

  const projectSites = useMemo(
    () => state.sites.filter((s) => s.projectId === projectId),
    [state.sites, projectId]
  );

  const [areaName, setAreaName] = useState<string>(
    initialSite?.areas[0]?.name || 'Zone A — Core'
  );
  const selectedArea = useMemo(
    () => selectedSite?.areas.find((a) => a.name === areaName) || selectedSite?.areas[0],
    [selectedSite, areaName]
  );

  const [floorName, setFloorName] = useState<string>(
    selectedArea?.floors.find((f) => f.name === 'Level 12')?.name ||
      selectedArea?.floors[0]?.name ||
      'Level 12'
  );
  const selectedFloor = useMemo(
    () => selectedArea?.floors.find((f) => f.name === floorName) || selectedArea?.floors[0],
    [selectedArea, floorName]
  );

  const [workItemName, setWorkItemName] = useState<string>(
    selectedFloor?.workItems[1]?.name || selectedFloor?.workItems[0]?.name || 'Concrete Pouring'
  );
  const [locationNote, setLocationNote] = useState(
    'Gridline C2–C3, North Face, 1.4m above finished slab'
  );
  const [reportDate, setReportDate] = useState('2026-12-03');

  const [evidenceList, setEvidenceList] = useState<EvidenceItem[]>([
    {
      id: 'draft-ev-1',
      filename: 'shear_wall_c2_01.jpg',
      url: ASSETS.concreteCrack,
      caption: 'Close-up of hairline crack at 1.4m elevation',
      uploadedAt: 'Dec 03, 2026',
      kind: 'inspection',
    },
    {
      id: 'draft-ev-2',
      filename: 'shear_wall_c2_02.jpg',
      url: ASSETS.wallPlaster,
      caption: 'Adjacent wall surface reference after formwork removal',
      uploadedAt: 'Dec 03, 2026',
      kind: 'inspection',
    },
  ]);

  const handleProjectChange = (nextProjectId: string) => {
    setProjectId(nextProjectId);
    const matchingSites = state.sites.filter((s) => s.projectId === nextProjectId);
    const nextSite = matchingSites[0];
    if (nextSite) {
      setSiteId(nextSite.id);
      const firstArea = nextSite.areas[0];
      const firstFloor = firstArea?.floors[0];
      const firstWorkItem = firstFloor?.workItems[0];
      setAreaName(firstArea?.name || 'General Zone');
      setFloorName(firstFloor?.name || 'Ground Level');
      setWorkItemName(firstWorkItem?.name || 'General Inspection');
    }
  };

  const handleSiteChange = (nextSiteId: string) => {
    setSiteId(nextSiteId);
    const nextSite = state.sites.find((s) => s.id === nextSiteId);
    if (nextSite) {
      const firstArea = nextSite.areas[0];
      const firstFloor = firstArea?.floors[0];
      const firstWorkItem = firstFloor?.workItems[0];
      setAreaName(firstArea?.name || 'General Zone');
      setFloorName(firstFloor?.name || 'Ground Level');
      setWorkItemName(firstWorkItem?.name || 'General Inspection');
    }
  };

  const handleAreaChange = (nextAreaName: string) => {
    setAreaName(nextAreaName);
    const areaObj = selectedSite?.areas.find((a) => a.name === nextAreaName);
    const firstFloor = areaObj?.floors[0];
    const firstWorkItem = firstFloor?.workItems[0];
    setFloorName(firstFloor?.name || '');
    setWorkItemName(firstWorkItem?.name || '');
  };

  const handleFloorChange = (nextFloorName: string) => {
    setFloorName(nextFloorName);
    const floorObj = selectedArea?.floors.find((f) => f.name === nextFloorName);
    setWorkItemName(floorObj?.workItems[0]?.name || '');
  };

  const generateAiSuggestion = () => {
    const text = aiPrompt.trim();
    const lower = text.toLowerCase();

    let nextType: IssueType = 'Quality';
    let nextCategory: IssueCategory = 'Structural Concrete';
    let nextSeverity: Severity = 'Major';

    if (lower.includes('helmet') || lower.includes('vest') || lower.includes('ppe') || lower.includes('gate')) {
      nextType = 'PPE';
      nextCategory = 'PPE & Site Access';
      nextSeverity = 'Critical';
    } else if (lower.includes('guardrail') || lower.includes('fall') || lower.includes('lifeline') || lower.includes('safety') || lower.includes('edge')) {
      nextType = 'Safety';
      nextCategory = 'Fall Protection & Safety';
      nextSeverity = 'Critical';
    } else if (lower.includes('conduit') || lower.includes('mep') || lower.includes('pipe') || lower.includes('electrical') || lower.includes('chiller')) {
      nextType = 'MEP';
      nextCategory = 'MEP & Electrical';
      nextSeverity = 'Major';
    } else if (lower.includes('waterproof') || lower.includes('membrane') || lower.includes('plaster') || lower.includes('leak')) {
      nextType = 'Quality';
      nextCategory = 'Waterproofing & Civil';
      nextSeverity = lower.includes('failure') || lower.includes('leak') ? 'Critical' : 'Minor';
    }

    if (lower.includes('critical') || lower.includes('severe') || lower.includes('unprotected')) {
      nextSeverity = 'Critical';
    } else if (lower.includes('minor') || lower.includes('cosmetic') || lower.includes('hairline')) {
      nextSeverity = lower.includes('crack') ? 'Major' : 'Minor';
    }

    let matchedSite = selectedSite;
    if (lower.includes('metro') || lower.includes('concourse') || lower.includes('shaft')) {
      matchedSite = state.sites.find((s) => s.id === 'site-mtd-01') || matchedSite;
    } else if (lower.includes('podium') || lower.includes('b2')) {
      matchedSite = state.sites.find((s) => s.id === 'site-hcm-02') || matchedSite;
    } else if (lower.includes('terminal') || lower.includes('apron')) {
      matchedSite = state.sites.find((s) => s.id === 'site-lta-01') || matchedSite;
    } else if (lower.includes('tower') || lower.includes('s10')) {
      matchedSite = state.sites.find((s) => s.id === 'site-hcm-01') || matchedSite;
    }

    const matchedArea = matchedSite?.areas[0];
    const matchedFloor =
      matchedArea?.floors.find((f) => lower.includes(f.name.toLowerCase())) ||
      matchedArea?.floors[0];
    const matchedWorkItem = matchedFloor?.workItems[0];

    const firstSentence = text.split('.')[0]?.trim() || 'Field quality / safety observation';
    const suggestedTitle =
      firstSentence.length > 68 ? `${firstSentence.slice(0, 65)}...` : firstSentence;

    setAiSuggestion({
      title: suggestedTitle,
      type: nextType,
      category: nextCategory,
      severity: nextSeverity,
      projectId: matchedSite?.projectId || projectId,
      siteId: matchedSite?.id || siteId,
      areaName: matchedArea?.name || areaName,
      floorName: matchedFloor?.name || floorName,
      workItemName: matchedWorkItem?.name || workItemName,
      description: text || description,
    });
    showToast('AI draft suggestion updated', 'info');
  };

  const applyAiSuggestion = () => {
    setTitle(aiSuggestion.title);
    setIssueType(aiSuggestion.type);
    setCategory(aiSuggestion.category);
    setSeverity(aiSuggestion.severity);
    setProjectId(aiSuggestion.projectId);
    setSiteId(aiSuggestion.siteId);
    setAreaName(aiSuggestion.areaName);
    setFloorName(aiSuggestion.floorName);
    setWorkItemName(aiSuggestion.workItemName);
    setDescription(aiSuggestion.description);
    showToast('AI suggestions applied to form fields', 'success');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setEvidenceList((prev) => [
            ...prev,
            {
              id: `ev-up-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              filename: file.name,
              url: reader.result as string,
              caption: '',
              uploadedAt: reportDate,
              kind: 'inspection',
            },
          ]);
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const submitIssue = (status: 'Draft' | 'Pending Review') => {
    if (!title.trim()) {
      showToast('Please enter an issue title', 'warning');
      return;
    }
    const created = createIssue({
      title: title.trim(),
      type: issueType,
      category,
      severity,
      projectId,
      siteId,
      areaName: areaName || 'General Zone',
      floorName: floorName || 'Ground Level',
      workItemName: workItemName || 'Field Inspection',
      locationNote: locationNote.trim() || 'Logged on site inspection',
      description: description.trim(),
      reportedBy: currentUser.name,
      assignedTo: 'Unassigned',
      status,
      createdAt: reportDate,
      evidence: evidenceList,
    });
    navigate({ screen: 'issue-details', issueId: created.id });
  };

  const suggestedSiteObj = state.sites.find((s) => s.id === aiSuggestion.siteId);

  return (
    <QualityLayout
      activeNav="create-issue"
      breadcrumbs={[
        { label: 'Quality Records' },
        { label: 'New Record' },
      ]}
      contextBadge={selectedSite ? selectedSite.name.split('—')[0].trim() : t('New Field Report')}
      contextIcon="location"
    >
      <div className="max-w-5xl w-full mx-auto flex flex-col gap-6">
        <section>
          <h1 className="font-headline text-2xl font-semibold text-on-surface">{t("Create Issue")}</h1>
          <p className="text-sm text-on-surface-variant mt-1">
            {t("Log a construction quality defect or safety incident for QA/QC review.")}
          </p>
        </section>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitIssue('Pending Review');
          }}
          className="flex flex-col gap-6"
        >
          {/* AI Form Assistance */}
          <section
            aria-labelledby="ai-assist-heading"
            className="bg-surface-container-lowest border border-primary/30 rounded-md p-6 shadow-sm flex flex-col gap-4"
          >
            <header className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                <h2 id="ai-assist-heading" className="font-title text-base font-semibold text-on-surface">
                  {t("AI Form Assistance")}
                </h2>
              </div>
              <span className="px-2.5 py-0.5 rounded-md bg-info-container text-on-info-container text-[11px] font-semibold">
                {t("Optional Draft Helper")}
              </span>
            </header>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder={t("Describe the construction issue in natural language...")}
                aria-label={t("Describe the construction issue in natural language")}
                className="flex-1 rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <button
                type="button"
                onClick={generateAiSuggestion}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container shrink-0 whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>{t("AI Suggest")}</span>
              </button>
            </div>

            {/* AI Suggestions Output */}
            <div className="p-4 rounded border border-outline-variant bg-surface/70 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-info">
                  <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t("AI Suggestion — Review and edit fields below before saving")}</span>
                </span>
                <button
                  type="button"
                  onClick={applyAiSuggestion}
                  className="px-2.5 py-1 rounded border border-primary text-primary text-xs font-semibold hover:bg-primary-90/40 whitespace-nowrap"
                >
                  {t("Apply to Form")}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[13px]">
                <div>
                  <span className="text-[11px] font-medium text-on-surface-variant block">
                    {t("Suggested Title:")}
                  </span>
                  <div className="text-on-surface font-medium">{t(aiSuggestion.title)}</div>
                </div>
                <div>
                  <span className="text-[11px] font-medium text-on-surface-variant block">
                    {t("Suggested Type & Severity:")}
                  </span>
                  <div className="text-on-surface">
                    {t(aiSuggestion.type)} · {t(aiSuggestion.severity)}
                  </div>
                </div>
                <div>
                  <span className="text-[11px] font-medium text-on-surface-variant block">
                    {t("Location Suggestion:")}
                  </span>
                  <div className="text-on-surface">
                    {suggestedSiteObj?.name.split('—')[0].trim() || t('Tower S10')} →{' '}
                    {aiSuggestion.areaName.split('—')[0].trim()} → {aiSuggestion.floorName}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 1. Basic Information */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
            <h2 className="font-title text-base font-semibold text-on-surface border-b border-outline-variant pb-2">
              {t("1. Basic Information")}
            </h2>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-on-surface">{t("Issue Title")}</span>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t("Issue Type")}</span>
                <select
                  value={issueType}
                  onChange={(e) => setIssueType(e.target.value as IssueType)}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="Quality">{t("Quality")}</option>
                  <option value="Safety">{t("Safety")}</option>
                  <option value="PPE">{t("PPE")}</option>
                  <option value="MEP">{t("MEP")}</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t("Severity")}</span>
                <select
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value as Severity)}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="Critical">{t("Critical")}</option>
                  <option value="Major">{t("Major")}</option>
                  <option value="Minor">{t("Minor")}</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t("Project")}</span>
                <select
                  value={projectId}
                  onChange={(e) => handleProjectChange(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  {state.projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t("Site")}</span>
                <select
                  value={siteId}
                  onChange={(e) => handleSiteChange(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  {(projectSites.length > 0 ? projectSites : state.sites).map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code} — {s.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t("Technical Category")}</span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as IssueCategory)}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="Structural Concrete">{t("Structural Concrete")}</option>
                  <option value="Fall Protection & Safety">{t("Fall Protection & Safety")}</option>
                  <option value="MEP & Electrical">{t("MEP & Electrical")}</option>
                  <option value="PPE & Site Access">{t("PPE & Site Access")}</option>
                  <option value="Waterproofing & Civil">{t("Waterproofing & Civil")}</option>
                </select>
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-on-surface">{t("Description")}</span>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </label>
          </section>

          {/* 2. Location */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
            <h2 className="font-title text-base font-semibold text-on-surface border-b border-outline-variant pb-2">
              {t("2. Location")}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t("Area")}</span>
                <select
                  value={selectedArea?.name || areaName}
                  onChange={(e) => handleAreaChange(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  {(selectedSite?.areas || []).map((a) => (
                    <option key={a.id} value={a.name}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t("Floor")}</span>
                <select
                  value={selectedFloor?.name || floorName}
                  onChange={(e) => handleFloorChange(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  {(selectedArea?.floors || []).map((f) => (
                    <option key={f.id} value={f.name}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t("Work Item")}</span>
                <select
                  value={workItemName}
                  onChange={(e) => setWorkItemName(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  {(selectedFloor?.workItems || []).map((wi) => (
                    <option key={wi.id} value={wi.name}>
                      {wi.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-on-surface">
                {t("Specific Location Description")}
              </span>
              <input
                type="text"
                value={locationNote}
                onChange={(e) => setLocationNote(e.target.value)}
                className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </label>
          </section>

          {/* 3. Evidence */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
            <h2 className="font-title text-base font-semibold text-on-surface border-b border-outline-variant pb-2">
              {t("3. Evidence (")}{evidenceList.length})
            </h2>

            <label className="flex flex-col items-center justify-center gap-1.5 rounded-md border border-dashed border-outline bg-surface-container-low/40 px-4 py-6 text-center cursor-pointer hover:bg-surface-container-low transition-colors">
              <Camera className="w-7 h-7 text-primary" aria-hidden="true" />
              <span className="text-sm font-medium text-primary">{t("Upload inspection photos")}</span>
              <span className="text-[13px] text-on-surface-variant">
                {t("PNG or JPG up to 15 MB per file")}
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>

            {evidenceList.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {evidenceList.map((ev) => (
                  <div
                    key={ev.id}
                    className="border border-outline-variant rounded-md p-3 bg-surface/40 flex gap-3 items-start"
                  >
                    <ResilientImage
                      src={ev.url}
                      alt={ev.caption || ev.filename}
                      className="w-24 h-20 object-cover rounded shrink-0"
                    />
                    <div className="flex-1 flex flex-col gap-1.5 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs text-on-surface truncate">
                          {ev.filename}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setEvidenceList((prev) => prev.filter((item) => item.id !== ev.id))
                          }
                          aria-label={`Remove ${ev.filename}`}
                          className="text-error hover:bg-error-container rounded p-1 shrink-0"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={ev.caption}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEvidenceList((prev) =>
                            prev.map((item) =>
                              item.id === ev.id ? { ...item, caption: val } : item
                            )
                          );
                        }}
                        placeholder={t("Optional photo description...")}
                        className="w-full rounded border border-outline-variant bg-surface-container-lowest px-2.5 py-1 text-[13px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 4. Reporting Information */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
            <h2 className="font-title text-base font-semibold text-on-surface border-b border-outline-variant pb-2">
              {t("4. Reporting Information")}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t("Reporter")}</span>
                <input
                  type="text"
                  value={`${currentUser.name} (${t(currentUser.role)})`}
                  readOnly
                  className="w-full rounded border border-outline-variant bg-surface px-3 py-2 text-sm text-on-surface-variant"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t("Report Date")}</span>
                <input
                  type="date"
                  value={reportDate}
                  onChange={(e) => setReportDate(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-mono text-[13px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </label>
            </div>
          </section>

          {/* Form Actions */}
          <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-outline-variant">
            <button
              type="button"
              onClick={() => navigate({ screen: 'my-records' })}
              className="px-4 py-2 rounded border border-outline-variant bg-surface-container-lowest text-on-surface text-sm font-medium hover:bg-surface-container-low"
            >
              {t("Cancel")}
            </button>
            <button
              type="button"
              onClick={() => submitIssue('Draft')}
              className="px-4 py-2 rounded border border-outline-variant bg-surface-container-lowest text-on-surface text-sm font-medium hover:bg-surface-container-low"
            >
              {t("Save Draft")}
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container"
            >
              {t("Submit for Review")}
            </button>
          </div>
        </form>
      </div>
    </QualityLayout>
  );
}
