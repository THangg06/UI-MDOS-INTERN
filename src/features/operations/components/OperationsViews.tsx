import { ResilientImage } from '@/components/ui/ResilientImage';
import { useOperations } from '@/features/operations/state/OperationsContext';

import { useLanguage } from '@/features/quality/i18n';
export function OperationsDashboard() {
  const { t } = useLanguage();
  const {
    activeUser,
    totalIssueCount,
    openNcrCount,
    ppeDetections,
    records,
    projects,
    navigate,
  } = useOperations();

  const pendingPpeCount = ppeDetections.filter((d) => d.reviewStatus === 'pending').length;

  return (
    <main className="flex-1 p-4 lg:p-6 flex flex-col gap-6">
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-headline text-[24px] leading-[32px] font-semibold tracking-[-0.25px] text-on-surface">
            {t("Quality & Safety Operations Overview")}
          </h1>
          <p className="font-body text-[14px] leading-[20px] text-on-surface-variant mt-1">
            {t("Signed in as")} <strong>{activeUser.fullName}</strong> ({t(activeUser.role)}{t("). Authorized across")} {projects.length} {t("active construction projects.")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('ai-form-assistant')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-outline bg-surface-container-lowest text-on-surface font-label text-[12px] font-semibold hover:bg-surface whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
              {t("auto_awesome")}
            </span>
            <span>{t("AI Form Assistant")}</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('workspace')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-secondary text-on-secondary font-label text-[12px] font-semibold hover:opacity-95 shadow-sm whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {t("auto_awesome_mosaic")}
            </span>
            <span>{t("Open Task Workspace")}</span>
          </button>
        </div>
      </section>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => navigate('issues')}
          className="text-left bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-sm hover:border-primary transition-colors flex flex-col gap-1"
        >
          <span className="font-label text-[12px] font-semibold text-on-surface-variant">
            {t("Total Issues")}
          </span>
          <span className="font-headline text-[24px] leading-[32px] font-semibold text-on-surface tabular-nums">
            {totalIssueCount}
          </span>
          <span className="font-body text-[13px] text-primary">{t("View Issue Register →")}</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('ncr')}
          className="text-left bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-sm hover:border-primary transition-colors flex flex-col gap-1"
        >
          <span className="font-label text-[12px] font-semibold text-on-surface-variant">
            {t("Open NCRs")}
          </span>
          <span className="font-headline text-[24px] leading-[32px] font-semibold text-secondary tabular-nums">
            {openNcrCount}
          </span>
          <span className="font-body text-[13px] text-primary">{t("Open NCR + Assistant →")}</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('ai-ppe')}
          className="text-left bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-sm hover:border-primary transition-colors flex flex-col gap-1"
        >
          <span className="font-label text-[12px] font-semibold text-on-surface-variant">
            {t("PPE Pending Review")}
          </span>
          <span className="font-headline text-[24px] leading-[32px] font-semibold text-on-surface tabular-nums">
            {pendingPpeCount}
          </span>
          <span className="font-body text-[13px] text-primary">{t("Review PPE Queue →")}</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('reports')}
          className="text-left bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-sm hover:border-primary transition-colors flex flex-col gap-1"
        >
          <span className="font-label text-[12px] font-semibold text-on-surface-variant">
            {t("NCR Avg. Resolution")}
          </span>
          <span className="font-headline text-[24px] leading-[32px] font-semibold text-success tabular-nums">
            {t("4.2 days")}
          </span>
          <span className="font-body text-[13px] text-primary">{t("Open Reports & Analytics →")}</span>
        </button>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-[16px] font-semibold text-on-surface">
              {t("Priority Action Queue")}
            </h2>
            <button
              type="button"
              onClick={() => navigate('workspace')}
              className="font-label text-[12px] font-semibold text-primary hover:underline"
            >
              {t("Verify in Workspace")}
            </button>
          </div>
          <div className="divide-y divide-outline-variant">
            {records.slice(0, 4).map((rec) => (
              <div
                key={rec.id}
                onClick={() => navigate(rec.kind === 'NCR' ? 'ncr' : 'issues')}
                className="py-3 flex items-center justify-between gap-4 cursor-pointer hover:bg-surface/60 px-2 rounded"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[12px] font-medium text-primary">
                      {rec.code}
                    </span>
                    <span className="font-label text-[11px] text-on-surface-variant">
                      {rec.projectCode} · {rec.siteName}
                    </span>
                  </div>
                  <p className="font-body text-[14px] text-on-surface truncate">{t(rec.title)}</p>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full font-label text-[11px] font-medium shrink-0 ${
                    rec.isOverdue
                      ? 'bg-error-container text-on-error-container'
                      : 'bg-info-container text-on-info-container'
                  }`}
                >
                  {rec.isOverdue ? t('Overdue') : t(rec.status)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
          <h2 className="font-title text-[16px] font-semibold text-on-surface">
            {t("Quick Module Access")}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              {
                route: 'workspace' as const,
                icon: 'auto_awesome_mosaic',
                title: 'Task Workspace',
                desc: 'Verify NCRs & compose tasks',
              },
              {
                route: 'ai-ppe' as const,
                icon: 'visibility',
                title: 'AI Vision PPE',
                desc: 'Human review for safety',
              },
              {
                route: 'ai-form-assistant' as const,
                icon: 'auto_awesome',
                title: 'AI Form Assistant',
                desc: 'Draft issues from notes',
              },
              {
                route: 'users' as const,
                icon: 'group',
                title: 'User & RBAC',
                desc: 'Scope & role permissions',
              },
            ].map((card) => (
              <button
                key={card.route}
                type="button"
                onClick={() => navigate(card.route)}
                className="text-left p-3.5 rounded border border-outline-variant bg-surface/50 hover:border-primary hover:bg-primary-90/20 transition-colors flex flex-col gap-1"
              >
                <span
                  className="material-symbols-outlined text-[20px] text-primary"
                  aria-hidden="true"
                >
                  {card.icon}
                </span>
                <span className="font-title text-[14px] font-semibold text-on-surface">
                  {t(card.title)}
                </span>
                <span className="font-body text-[12px] text-on-surface-variant">{t(card.desc)}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

export function OperationsProjectsSites() {
  const { t } = useLanguage();
  const { projects, records, navigate } = useOperations();

  return (
    <main className="flex-1 p-4 lg:p-6 flex flex-col gap-6">
      <section>
        <h1 className="font-headline text-[24px] leading-[32px] font-semibold tracking-[-0.25px] text-on-surface">
          {t("Projects & Sites")}
        </h1>
        <p className="font-body text-[14px] leading-[20px] text-on-surface-variant mt-1">
          {t("Authorized construction projects, active site zones, and open quality records.")}
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {projects.map((project) => {
          const projectRecords = records.filter((r) => r.projectId === project.id);
          return (
            <article
              key={project.id}
              className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[12px] font-medium text-primary">
                    {project.code}
                  </span>
                  <h2 className="font-title text-[16px] font-semibold text-on-surface mt-0.5">
                    {project.name}
                  </h2>
                  <p className="font-body text-[13px] text-on-surface-variant">
                    {project.location} {t("· Lead:")} {project.lead}
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-[11px] font-medium">
                  {t(project.status)}
                </span>
              </div>

              <div className="border-t border-outline-variant pt-3 flex flex-col gap-2">
                <span className="font-label text-[11px] font-semibold text-on-surface-variant">
                  {t("Assigned Sites (")}{project.sites.length})
                </span>
                {project.sites.map((site) => (
                  <div
                    key={site.id}
                    className="p-2.5 rounded border border-outline-variant bg-surface flex items-center justify-between gap-2"
                  >
                    <div>
                      <span className="font-mono text-[11px] text-primary block">{site.code}</span>
                      <span className="font-label text-[13px] font-medium text-on-surface">
                        {site.name}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-on-surface-variant tabular-nums">
                      {site.zoneCount} {t("zones ·")} {site.activeWorkers} {t("crew")}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-auto pt-3 border-t border-outline-variant flex items-center justify-between">
                <span className="font-mono text-[12px] text-on-surface-variant tabular-nums">
                  {projectRecords.length} {t("tracked records")}
                </span>
                <button
                  type="button"
                  onClick={() => navigate('reports')}
                  className="font-label text-[12px] font-semibold text-primary hover:underline"
                >
                  {t("View Analytics →")}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}

export function OperationsEvidenceGallery() {
  const { t } = useLanguage();
  const { evidence, navigate } = useOperations();

  return (
    <main className="flex-1 p-4 lg:p-6 flex flex-col gap-6">
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-headline text-[24px] leading-[32px] font-semibold tracking-[-0.25px] text-on-surface">
            {t("Inspection Evidence Gallery")}
          </h1>
          <p className="font-body text-[14px] leading-[20px] text-on-surface-variant mt-1">
            {t("Original defect captures, corrective repair verification photos, and AI PPE inspection frames.")}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('workspace')}
          className="px-4 py-2 rounded bg-primary text-on-primary font-label text-[12px] font-semibold hover:bg-primary-container shrink-0 whitespace-nowrap"
        >
          {t("Open Verification Workspace")}
        </button>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {evidence.map((item) => (
          <article
            key={item.id}
            className="bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden shadow-sm flex flex-col"
          >
            <ResilientImage variant="operations"
              src={item.imageUrl}
              alt={item.title}
              className="w-full h-44 object-cover"
            />
            <div className="p-4 flex flex-col gap-1.5 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-medium text-primary">
                  {item.linkedCode}
                </span>
                <span className="font-label text-[11px] text-on-surface-variant">
                  {item.phase}
                </span>
              </div>
              <h2 className="font-title text-[14px] font-semibold text-on-surface">
                {t(item.title)}
              </h2>
              <p className="font-body text-[12px] text-on-surface-variant mt-auto pt-2">
                {item.projectCode} · {item.siteName} · {item.capturedDate}
              </p>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}

export function OperationsSettings() {
  const { t } = useLanguage();
  const { users, activeUser, setActiveUserId, resetDemoData, navigate } = useOperations();

  return (
    <main className="flex-1 p-4 lg:p-6 max-w-4xl w-full mx-auto flex flex-col gap-6">
      <section>
        <h1 className="font-headline text-[24px] leading-[32px] font-semibold tracking-[-0.25px] text-on-surface">
          {t("System & Access Settings")}
        </h1>
        <p className="font-body text-[14px] leading-[20px] text-on-surface-variant mt-1">
          {t("Switch active operator profile to preview role-scoped labels or reset sample records.")}
        </p>
      </section>

      <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
        <h2 className="font-title text-[16px] font-semibold text-on-surface">
          {t("Active Operator Profile")}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {users
            .filter((u) => u.status === 'Active')
            .map((user) => {
              const selected = user.id === activeUser.id;
              return (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => setActiveUserId(user.id)}
                  className={`text-left p-3.5 rounded-md border flex items-center justify-between gap-3 transition-colors ${
                    selected
                      ? 'border-2 border-primary bg-primary-90/30'
                      : 'border-outline-variant bg-surface/50 hover:bg-surface'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center font-label text-[12px] font-semibold shrink-0">
                      {user.initials}
                    </span>
                    <div className="min-w-0">
                      <span className="font-label text-[13px] font-semibold text-on-surface block truncate">
                        {user.fullName}
                      </span>
                      <span className="font-body text-[12px] text-on-surface-variant block truncate">
                        {t(user.role)}
                      </span>
                    </div>
                  </div>
                  {selected && (
                    <span className="font-label text-[11px] font-semibold text-primary shrink-0">
                      {t("Active")}
                    </span>
                  )}
                </button>
              );
            })}
        </div>
      </section>

      <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-title text-[16px] font-semibold text-on-surface">
            {t("Governance & Sample Data")}
          </h2>
          <p className="font-body text-[13px] text-on-surface-variant">
            {t("Inspect the role permission matrix or restore initial sample records.")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigate('roles')}
            className="px-4 py-2 rounded border border-outline bg-surface-container-lowest text-on-surface font-label text-[12px] font-semibold hover:bg-surface"
          >
            {t("View Role Matrix")}
          </button>
          <button
            type="button"
            onClick={resetDemoData}
            className="px-4 py-2 rounded border border-error text-error font-label text-[12px] font-semibold hover:bg-error-container/30"
          >
            {t("Reset Sample Data")}
          </button>
        </div>
      </section>
    </main>
  );
}
