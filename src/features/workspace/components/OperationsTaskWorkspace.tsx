import { useState } from 'react';
import { ResilientImage } from '@/components/ui/ResilientImage';
import { useOperations } from '@/features/operations/state/OperationsContext';
import { EVIDENCE_IMAGES } from '@/features/operations/data/sampleData';
import { Severity } from '@/types/operations';

import { useLanguage } from '@/features/quality/i18n';
type TaskKey = 'verify' | 'report' | 'ppe';

export function OperationsTaskWorkspace() {
  const { t } = useLanguage();
  const {
    activeUser,
    scopedProjects,
    records,
    updateNcrStatus,
    createRecord,
    ppeDetections,
    confirmPpeDetection,
    rejectPpeDetection,
    navigate,
  } = useOperations();

  const [activeTask, setActiveTask] = useState<TaskKey>('verify');
  const [instruction, setInstruction] = useState(
    'Show verification evidence and sign-off controls for Pier B-12.'
  );
  const [suggestedNextAction, setSuggestedNextAction] = useState(
    'Compare the 45mm spacer photo against the original defect and confirm closure if specification is met.'
  );
  const [composeLoading, setComposeLoading] = useState(false);
  const [composeError, setComposeError] = useState<string | null>(null);

  // Verify NCR state
  const ncr041 = records.find((r) => r.code === 'NCR-2026-041') || records[0];
  const [verifyNotes, setVerifyNotes] = useState(
    ncr041?.verificationNotes || 'Laser cover gauge confirmed 45mm–48mm along east face.'
  );

  // Report Issue state — chỉ chọn được dự án/công trường trong phạm vi được phân công
  const [reportProjectId, setReportProjectId] = useState(scopedProjects[0]?.id || 'prj-1');
  const [reportSiteId, setReportSiteId] = useState(scopedProjects[0]?.sites[0]?.id || 'site-1');
  const [reportTitle, setReportTitle] = useState('Wall Cracks and Peeling Plaster');
  const [reportDescription, setReportDescription] = useState(
    'A wall has multiple cracks near the window area on Floor 2, and the plaster layer is peeling.'
  );
  const [reportSeverity] = useState<Severity>('Major');

  // Action feedback
  const [feedback, setFeedback] = useState<{ type: 'success' | 'info'; message: string } | null>(
    null
  );

  const ppe01 = ppeDetections[0];

  const handleTaskSelect = (key: TaskKey) => {
    setActiveTask(key);
    setFeedback(null);
    if (key === 'verify') {
      setSuggestedNextAction(
        'Compare the 45mm spacer photo against the original defect and confirm closure if specification is met.'
      );
    } else if (key === 'report') {
      setSuggestedNextAction(
        'Review project, site, and defect description before confirming issue submission.'
      );
    } else {
      setSuggestedNextAction(
        'Inspect the highlighted crew frame and explicitly confirm or reject the PPE detection.'
      );
    }
  };

  const handleComposeWorkspace = async () => {
    if (!instruction.trim()) return;
    setComposeLoading(true);
    setComposeError(null);
    setFeedback(null);

    try {
      const response = await fetch('/api/ai/compose-workspace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instruction: instruction.trim(),
          activeRole: activeUser.role,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to compose task workspace.');
      }

      const taskKey: TaskKey =
        data.taskKey === 'report' || data.taskKey === 'ppe' ? data.taskKey : 'verify';
      setActiveTask(taskKey);
      if (data.suggestedNextAction) {
        setSuggestedNextAction(data.suggestedNextAction);
      }
      if (taskKey === 'verify' && data.draftNote) {
        setVerifyNotes(data.draftNote);
      } else if (taskKey === 'report' && data.draftNote) {
        setReportTitle(data.draftNote);
      }
    } catch (err) {
      setComposeError(err instanceof Error ? err.message : 'Unable to compose workspace.');
    } finally {
      setComposeLoading(false);
    }
  };

  const handleCloseNcr = () => {
    updateNcrStatus('NCR-2026-041', 'Closed', verifyNotes);
    setFeedback({
      type: 'success',
      message: 'NCR-2026-041 confirmed and marked as Closed.',
    });
  };

  const handleReopenNcr = () => {
    updateNcrStatus('NCR-2026-041', 'In Progress', verifyNotes);
    setFeedback({
      type: 'info',
      message: 'NCR-2026-041 reopened and returned to In Progress.',
    });
  };

  const handleSubmitIssue = () => {
    const created = createRecord({
      projectId: reportProjectId,
      siteId: reportSiteId,
      title: reportTitle,
      issueType: 'Construction Quality',
      severity: reportSeverity,
      location: 'Floor 2, near window area',
      description: reportDescription,
      attachedImageUrl: EVIDENCE_IMAGES.wallPlaster,
    });
    if (!created) return;
    setFeedback({
      type: 'success',
      message: `Created ${created.code}: "${created.title}".`,
    });
  };

  const handleConfirmPpe = () => {
    if (!ppe01) return;
    const created = confirmPpeDetection(ppe01.id);
    setFeedback({
      type: 'success',
      message: `Confirmed Safety Incident ${created?.code || 'ISS-2026-149'} in live register.`,
    });
  };

  const handleFalsePositivePpe = () => {
    if (!ppe01) return;
    rejectPpeDetection(ppe01.id);
    setFeedback({
      type: 'info',
      message: 'Detection marked as False Positive. No Safety Incident was created.',
    });
  };

  const selectedProjectObj =
    scopedProjects.find((p) => p.id === reportProjectId) || scopedProjects[0];

  return (
    <main className="flex-1 p-4 lg:p-6 flex flex-col gap-6">
      <section>
        <h1 className="font-headline text-[24px] leading-[32px] font-semibold tracking-[-0.25px] text-on-surface">
          {t("Contextual Task Workspace")}
        </h1>
        <p className="font-body text-[14px] leading-[20px] text-on-surface-variant mt-1 text-balance">
          {t("Composes approved CQMS components for your active role and task. All data-changing actions require explicit confirmation.")}
        </p>
      </section>

      {feedback && (
        <div
          role="status"
          className={`px-4 py-3 rounded-md border flex flex-wrap items-center justify-between gap-2 font-body text-[13px] ${
            feedback.type === 'success'
              ? 'border-success/40 bg-success-container/30 text-on-success-container'
              : 'border-outline-variant bg-info-container/40 text-on-info-container'
          }`}
        >
          <span>{feedback.message}</span>
          <button
            type="button"
            onClick={() => navigate(activeTask === 'verify' ? 'ncr' : 'issues')}
            className="font-label text-[12px] font-semibold underline"
          >
            {t("View in Register")}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT SECTION: Current Task & Natural Language Instruction */}
        <aside aria-label={t("Task Context Selector")} className="lg:col-span-4 flex flex-col gap-4">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-2">
            <h2 className="font-title text-[15px] leading-[22px] font-semibold text-on-surface">
              {t("Active Task Context")}
            </h2>
            <div className="flex flex-col gap-1.5" role="tablist" aria-label={t("Select Task Context")}>
              {[
                { key: 'verify' as TaskKey, icon: 'verified', label: 'Verify corrective action' },
                { key: 'report' as TaskKey, icon: 'add_circle', label: 'Report a new issue' },
                { key: 'ppe' as TaskKey, icon: 'visibility', label: 'Review this PPE detection' },
              ].map((item) => {
                const isActive = activeTask === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleTaskSelect(item.key)}
                    className={`text-left px-3 py-2.5 rounded font-label text-[12px] font-semibold flex items-center gap-2 transition-colors ${
                      isActive
                        ? 'border-2 border-primary bg-primary-90/30 text-primary'
                        : 'border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-[18px] shrink-0 ${
                        isActive ? 'text-primary' : 'text-on-surface-variant'
                      }`}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <span className="whitespace-nowrap">{t(item.label)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Short Natural Language Instruction Area */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-2">
            <label
              htmlFor="task-instruction"
              className="font-label text-[12px] font-semibold text-on-surface"
            >
              {t("Task Instruction")}
            </label>
            <textarea
              id="task-instruction"
              rows={3}
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              placeholder={t("What do you need to do right now?")}
              className="rounded border border-outline-variant bg-surface-container-lowest p-2.5 font-body text-[13px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <button
              type="button"
              disabled={composeLoading || !instruction.trim()}
              onClick={handleComposeWorkspace}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded bg-primary text-on-primary font-label text-[12px] font-semibold hover:bg-primary-container disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {composeLoading ? t('sync') : t('auto_awesome')}
              </span>
              <span>{composeLoading ? t('Composing...') : t('Compose Workspace')}</span>
            </button>
            {composeError && (
              <p role="alert" className="font-body text-[12px] text-error">
                {composeError}
              </p>
            )}
          </div>
        </aside>

        {/* MAIN SECTION: Dynamically Composed Approved Components */}
        <section
          aria-label={t("Context-Aware UI Components")}
          className="lg:col-span-5 flex flex-col gap-4"
        >
          {activeTask === 'verify' && (
            <div className="flex flex-col gap-4">
              <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[13px] font-medium text-primary">
                      {ncr041.code}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label text-[11px] font-medium whitespace-nowrap ${
                        ncr041.status === 'Closed'
                          ? 'bg-success-container text-on-success-container'
                          : ncr041.status === 'In Progress'
                          ? 'bg-primary-90 text-primary-10'
                          : 'bg-warning-container text-on-warning-container'
                      }`}
                    >
                      {ncr041.status === 'Resolved' ? t('Resolved (Unverified)') : t(ncr041.status)}
                    </span>
                  </div>
                  <span className="font-label text-[11px] font-medium text-secondary whitespace-nowrap">
                    {t(ncr041.severity)} {t("Severity")}
                  </span>
                </div>
                <h2 className="font-title text-[16px] leading-[24px] font-semibold text-on-surface">
                  {t(ncr041.title)}
                </h2>
                <p className="font-body text-[13px] leading-[18px] text-on-surface-variant">
                  {t("Assigned to")} {ncr041.assignedTo} ·{' '}
                  {ncr041.correctiveSummary ||
                    t('Rebar cage realigned with 45mm spacers at 600mm centers.')}
                </p>
              </article>

              <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-2">
                <h3 className="font-title text-[15px] leading-[22px] font-semibold text-on-surface">
                  {t("Original vs. Corrective Evidence")}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <figure className="border border-outline-variant rounded overflow-hidden bg-surface">
                    <ResilientImage variant="operations"
                      src={EVIDENCE_IMAGES.concreteCrack}
                      alt={t("Original evidence before repair")}
                      className="w-full h-36 object-cover"
                    />
                    <figcaption className="p-2 font-label text-[11px] font-medium text-on-surface-variant">
                      {t("Original · Nov 28, 2026")}
                    </figcaption>
                  </figure>
                  <figure className="border border-outline-variant rounded overflow-hidden bg-surface">
                    <ResilientImage variant="operations"
                      src={EVIDENCE_IMAGES.rebarFixed}
                      alt={t("Corrective evidence after repair")}
                      className="w-full h-36 object-cover"
                    />
                    <figcaption className="p-2 font-label text-[11px] font-medium text-success">
                      {t("Corrective · Dec 03, 2026")}
                    </figcaption>
                  </figure>
                </div>
              </article>

              <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
                <h3 className="font-title text-[15px] leading-[22px] font-semibold text-on-surface">
                  {t("QA/QC Verification Sign-Off")}
                </h3>
                <textarea
                  rows={2}
                  value={verifyNotes}
                  onChange={(e) => setVerifyNotes(e.target.value)}
                  placeholder={t("Enter verification notes before closing or reopening...")}
                  className="rounded border border-outline-variant bg-surface-container-lowest p-2.5 font-body text-[13px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleReopenNcr}
                    className="px-4 py-2 rounded border border-error text-error font-label text-[12px] font-semibold hover:bg-error-container/40"
                  >
                    {t("Reopen NCR")}
                  </button>
                  <button
                    type="button"
                    onClick={handleCloseNcr}
                    className="px-4 py-2 rounded bg-secondary text-on-secondary font-label text-[12px] font-semibold hover:opacity-95 shadow-sm"
                  >
                    {t("Confirm & Close NCR")}
                  </button>
                </div>
              </article>
            </div>
          )}

          {activeTask === 'report' && (
            <div className="flex flex-col gap-4">
              <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-title text-[16px] leading-[24px] font-semibold text-on-surface">
                    {t("Issue Reporting + AI Assistant")}
                  </h2>
                  <span className="px-2 py-0.5 rounded bg-info-container text-on-info-container font-label text-[11px] font-medium">
                    {t("Draft Mode")}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <select
                    aria-label={t("Select Project")}
                    value={reportProjectId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setReportProjectId(nextId);
                      const proj = scopedProjects.find((p) => p.id === nextId);
                      if (proj?.sites[0]) setReportSiteId(proj.sites[0].id);
                    }}
                    className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-[13px] text-on-surface"
                  >
                    {scopedProjects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.code} · {p.name.split(' — ')[0]}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label={t("Select Site")}
                    value={reportSiteId}
                    onChange={(e) => setReportSiteId(e.target.value)}
                    className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-[13px] text-on-surface"
                  >
                    {selectedProjectObj?.sites.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.code} · {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <input
                  type="text"
                  value={reportTitle}
                  onChange={(e) => setReportTitle(e.target.value)}
                  aria-label={t("Issue Title")}
                  className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-[14px] text-on-surface"
                />
                <textarea
                  rows={3}
                  value={reportDescription}
                  onChange={(e) => setReportDescription(e.target.value)}
                  aria-label={t("Issue Description")}
                  className="rounded border border-outline-variant bg-surface-container-lowest p-2.5 font-body text-[13px] text-on-surface"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => navigate('ai-form-assistant')}
                    className="inline-flex items-center gap-1.5 font-label text-[12px] font-semibold text-primary hover:underline"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      {t("auto_awesome")}
                    </span>
                    {t("Open Full AI Form Assistant")}
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmitIssue}
                    className="px-4 py-2 rounded bg-secondary text-on-secondary font-label text-[12px] font-semibold hover:opacity-95 shadow-sm"
                  >
                    {t("Confirm & Submit Issue")}
                  </button>
                </div>
              </article>
            </div>
          )}

          {activeTask === 'ppe' && ppe01 && (
            <div className="flex flex-col gap-4">
              <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-title text-[16px] leading-[24px] font-semibold text-on-surface">
                    {t("PPE Detection Review")}
                  </h2>
                  <span className="px-2 py-0.5 rounded bg-warning-container text-on-warning-container font-label text-[11px] font-medium">
                    {t("Possible Missing Helmet")}
                  </span>
                </div>

                <div className="relative rounded border border-outline-variant overflow-hidden bg-surface">
                  <ResilientImage variant="operations"
                    src={ppe01.imageUrl}
                    alt={t("PPE detection preview")}
                    className="w-full h-48 object-cover"
                  />
                  <div
                    style={{
                      left: ppe01.boundingBox.left,
                      top: ppe01.boundingBox.top,
                      width: ppe01.boundingBox.width,
                      height: ppe01.boundingBox.height,
                    }}
                    className="absolute border-2 border-secondary rounded-sm pointer-events-none"
                  >
                    <span className="absolute -top-6 left-0 px-1.5 py-0.5 bg-secondary text-on-secondary font-mono text-[11px] rounded-t whitespace-nowrap">
                      {ppe01.boundingBox.badgeLabel}
                    </span>
                  </div>
                </div>

                <p className="font-body text-[13px] leading-[18px] text-on-surface-variant">
                  {t("Person 2 flagged with")} {ppe01.modelConfidence}{t("% confidence for missing helmet. Requires human confirmation before creating a Safety Incident.")}
                </p>

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleFalsePositivePpe}
                    className="px-4 py-2 rounded border border-outline text-on-surface font-label text-[12px] font-semibold hover:bg-surface"
                  >
                    {t("False Positive")}
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmPpe}
                    className="px-4 py-2 rounded bg-secondary text-on-secondary font-label text-[12px] font-semibold hover:opacity-95 shadow-sm"
                  >
                    {t("Confirm Safety Incident")}
                  </button>
                </div>
              </article>
            </div>
          )}
        </section>

        {/* RIGHT SECTION: Context Info, Metadata & Suggested Next Action */}
        <aside
          aria-label={t("Context Metadata and Next Action")}
          className="lg:col-span-3 flex flex-col gap-4"
        >
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-2">
            <h2 className="font-title text-[15px] leading-[22px] font-semibold text-on-surface">
              {t("Context Metadata")}
            </h2>
            <dl className="flex flex-col gap-2 text-[13px]">
              <div>
                <dt className="font-label text-[11px] font-medium text-on-surface-variant">
                  {t("Active Role")}
                </dt>
                <dd className="font-body text-[13px] text-on-surface">
                  {t(activeUser.role)} {t("(Verify & Close Permitted)")}
                </dd>
              </div>
              <div>
                <dt className="font-label text-[11px] font-medium text-on-surface-variant">
                  {t("Project / Site")}
                </dt>
                <dd className="font-body text-[13px] text-on-surface">{t("PRJ-VN-01 · Tower S10")}</dd>
              </div>
              <div>
                <dt className="font-label text-[11px] font-medium text-on-surface-variant">
                  {t("Target Due Date")}
                </dt>
                <dd className="font-mono text-[12px] font-medium text-on-surface tabular-nums">
                  {t("Dec 08, 2026")}
                </dd>
              </div>
            </dl>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-2">
            <h2 className="font-title text-[15px] leading-[22px] font-semibold text-on-surface">
              {t("Suggested Next Action")}
            </h2>
            <p className="font-body text-[13px] leading-[18px] text-on-surface-variant">
              {suggestedNextAction}
            </p>
            <div className="p-2.5 rounded bg-surface border border-outline-variant flex items-start gap-2">
              <span
                className="material-symbols-outlined text-[16px] text-primary shrink-0 mt-0.5"
                aria-hidden="true"
              >
                {t("lock")}
              </span>
              <span className="font-body text-[13px] leading-[18px] text-on-surface-variant">
                {t("AI cannot execute state changes or bypass role permissions.")}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
