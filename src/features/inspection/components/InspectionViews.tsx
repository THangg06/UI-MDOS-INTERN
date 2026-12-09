import { useMemo, useState, type FormEvent } from 'react';
import type {
  AppRoute,
  IssueRecord,
  IssueSeverity,
  NcrRecord,
  ProjectSite,
  TeamMember,
} from '@/types/inspection';

import { useLanguage } from '@/features/quality/i18n';
/* -------------------- Projects & Sites -------------------- */
export function ProjectsSitesView({
  sites,
  onNavigate,
}: {
  sites: ProjectSite[];
  onNavigate: (route: AppRoute) => void;
}) {
  const { t } = useLanguage();
  return (
    <div className="flex flex-col gap-gutter-lg">
      <section>
        <h1 className="font-headline text-headline-lg text-on-surface">{t("Projects & Sites")}</h1>
        <p className="font-body text-body-md text-on-surface-variant mt-1">
          {t("Active construction projects, site quality leads, and PPE compliance metrics.")}
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
        {sites.map((site) => (
          <article
            key={site.id}
            className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
          >
            <div className="border-b border-outline-variant pb-gutter-sm">
              <span className="font-mono text-mono-sm text-primary">
                {site.projectCode} · {site.siteCode}
              </span>
              <h2 className="font-title text-title-lg text-on-surface mt-1">{site.projectName}</h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                {site.siteName} — {site.location}
              </p>
            </div>

            <dl className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <dt className="font-label text-label-sm text-on-surface-variant">{t("Site Manager")}</dt>
                <dd className="font-body text-body-sm text-on-surface">{site.manager}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="font-label text-label-sm text-on-surface-variant">{t("Open NCRs")}</dt>
                <dd className="font-mono text-mono-sm text-secondary tabular-nums">
                  {site.openNcrs}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="font-label text-label-sm text-on-surface-variant">{t("Active Issues")}</dt>
                <dd className="font-mono text-mono-sm text-on-surface tabular-nums">
                  {site.activeIssues}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="font-label text-label-sm text-on-surface-variant">{t("PPE Compliance")}</dt>
                <dd className="font-mono text-mono-sm text-success tabular-nums">
                  {site.ppeComplianceRate}%
                </dd>
              </div>
            </dl>

            <div className="pt-gutter-sm mt-auto border-t border-outline-variant flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onNavigate('ncr')}
                className="font-label text-label-sm text-primary hover:underline"
              >
                {t("View NCRs")}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('evidence')}
                className="font-label text-label-sm text-primary hover:underline"
              >
                {t("Site Evidence")}
              </button>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

/* -------------------- Issues / Incidents -------------------- */
export function IssuesView({
  issues,
  searchQuery,
  currentUserName,
  onCreateIssue,
  onEscalateToNcr,
  onOpenNcr,
  onNavigate,
}: {
  issues: IssueRecord[];
  searchQuery: string;
  currentUserName: string;
  onCreateIssue: (issue: IssueRecord) => void;
  onEscalateToNcr: (issueId: string) => void;
  onOpenNcr: (ncrId: string) => void;
  onNavigate: (route: AppRoute) => void;
}) {
  const { t } = useLanguage();
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<IssueRecord['category']>('PPE / Safety');
  const [severity, setSeverity] = useState<IssueSeverity>('Major');
  const [location, setLocation] = useState('Zone A · Level 4 Slab');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return issues.filter((iss) => {
      if (categoryFilter !== 'All' && iss.category !== categoryFilter) return false;
      if (
        q &&
        !iss.id.toLowerCase().includes(q) &&
        !iss.title.toLowerCase().includes(q) &&
        !iss.location.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [issues, categoryFilter, searchQuery]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const nextNum = 149 + issues.length;
    onCreateIssue({
      id: `ISS-2026-${nextNum}`,
      title: title.trim(),
      category,
      severity,
      status: 'Open',
      projectLabel: 'PRJ-VN-01 · Vinhomes Grand Park',
      siteLabel: 'SITE-HCM-01 · Tower S10',
      location: location.trim() || 'Tower S10',
      reportedBy: currentUserName,
      reportedDate: '2026-12-03',
    });
    setTitle('');
    setShowAdd(false);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-on-surface">
            {t("Issues / Incidents")}
          </h1>
          <p className="font-body text-body-md text-on-surface-variant mt-1">
            {t("Field quality issues and confirmed PPE safety incidents prior to NCR escalation.")}
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => onNavigate('ai-ppe')}
            className="px-gutter-md py-gutter-sm rounded border border-outline bg-surface-container-lowest text-on-surface font-label text-label-md hover:bg-surface whitespace-nowrap"
          >
            {t("Run AI PPE Check")}
          </button>
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="px-gutter-md py-gutter-sm rounded bg-secondary text-on-secondary font-label text-label-md hover:opacity-95 whitespace-nowrap"
          >
            {showAdd ? t('Close') : t('Log Issue')}
          </button>
        </div>
      </section>

      {showAdd && (
        <form
          onSubmit={handleSubmit}
          className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm grid grid-cols-1 md:grid-cols-3 gap-gutter-md"
        >
          <label className="flex flex-col gap-1 md:col-span-3">
            <span className="font-label text-label-md text-on-surface">{t("Issue Summary")}</span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t("e.g. Unsecured floor penetration cover at Level 6")}
              className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-md text-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface">{t("Category")}</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as IssueRecord['category'])}
              className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-sm"
            >
              <option>{t("PPE / Safety")}</option>
              <option>{t("Structural")}</option>
              <option>{t("MEP")}</option>
              <option>{t("Finishing")}</option>
              <option>{t("Civil")}</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface">{t("Severity")}</span>
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value as IssueSeverity)}
              className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-sm"
            >
              <option>{t("Critical")}</option>
              <option>{t("Major")}</option>
              <option>{t("Minor")}</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface">{t("Location")}</span>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-sm"
            />
          </label>
          <div className="md:col-span-3 flex justify-end gap-2">
            <button
              type="submit"
              className="px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md"
            >
              {t("Save Issue")}
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-wrap items-center gap-1 p-1 rounded-md bg-surface-container-lowest border border-outline-variant self-start">
        {(['All', 'PPE / Safety', 'Structural', 'MEP', 'Finishing'] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1.5 rounded font-label text-label-md whitespace-nowrap ${
              categoryFilter === cat
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-outline-variant bg-surface/60 text-on-surface-variant">
              <th className="py-3 px-4 font-label text-label-sm">{t("Issue ID")}</th>
              <th className="py-3 px-4 font-label text-label-sm">{t("Description")}</th>
              <th className="py-3 px-4 font-label text-label-sm">{t("Category")}</th>
              <th className="py-3 px-4 font-label text-label-sm">{t("Severity")}</th>
              <th className="py-3 px-4 font-label text-label-sm">{t("Status")}</th>
              <th className="py-3 px-4 font-label text-label-sm text-right">{t("Action")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {filtered.map((iss) => (
              <tr key={iss.id} className="hover:bg-surface/40">
                <td className="py-3 px-4 font-mono text-mono-sm text-primary whitespace-nowrap">
                  {iss.id}
                </td>
                <td className="py-3 px-4">
                  <div className="font-title text-title-md text-on-surface">{t(iss.title)}</div>
                  <div className="font-body text-body-sm text-on-surface-variant">
                    {iss.location} {t("· Reported by")} {iss.reportedBy} ({iss.reportedDate})
                  </div>
                </td>
                <td className="py-3 px-4 font-body text-body-sm whitespace-nowrap">
                  {t(iss.category)}
                </td>
                <td className="py-3 px-4 font-label text-label-md whitespace-nowrap">
                  {t(iss.severity)}
                </td>
                <td className="py-3 px-4 whitespace-nowrap">
                  <span
                    className={`inline-flex px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                      iss.status === 'Escalated to NCR'
                        ? 'bg-assigned-container text-on-assigned-container'
                        : iss.status === 'Under Review'
                        ? 'bg-info-container text-on-info-container'
                        : 'bg-warning-container text-on-warning-container'
                    }`}
                  >
                    {t(iss.status)}
                  </span>
                </td>
                <td className="py-3 px-4 text-right whitespace-nowrap">
                  {iss.linkedNcrId ? (
                    <button
                      type="button"
                      onClick={() => onOpenNcr(iss.linkedNcrId!)}
                      className="font-mono text-mono-sm text-primary hover:underline"
                    >
                      {t("Open")} {iss.linkedNcrId}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onEscalateToNcr(iss.id)}
                      className="px-3 py-1.5 rounded bg-primary text-on-primary font-label text-label-sm hover:bg-primary-container"
                    >
                      {t("Escalate to NCR")}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

/* -------------------- Reports -------------------- */
export function ReportsView({
  ncrs,
  sites,
  onNavigate,
}: {
  ncrs: NcrRecord[];
  sites: ProjectSite[];
  onNavigate: (route: AppRoute) => void;
}) {
  const { t } = useLanguage();
  const closedCount = ncrs.filter((n) => n.status === 'Verified / Closed').length;
  const closureRate = Math.round((closedCount / Math.max(1, ncrs.length)) * 100);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-on-surface">
            {t("Quality & PPE Reports")}
          </h1>
          <p className="font-body text-body-md text-on-surface-variant mt-1">
            {t("NCR closure velocity, defect distribution, and site PPE compliance breakdown.")}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('ncr')}
          className="px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md hover:bg-primary-container self-start"
        >
          {t("Review NCR Queue")}
        </button>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
        <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-lg text-on-surface">{t("NCR Lifecycle Breakdown")}</h2>
          <div className="flex flex-col gap-3">
            {(
              ['Open', 'Assigned', 'In Progress', 'Resolved', 'Reopened', 'Verified / Closed'] as const
            ).map((status) => {
              const count = ncrs.filter((n) => n.status === status).length;
              const pct = Math.round((count / Math.max(1, ncrs.length)) * 100);
              return (
                <div key={status} className="flex flex-col gap-1">
                  <div className="flex justify-between font-body text-body-sm">
                    <span className="text-on-surface">{status}</span>
                    <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-surface-variant overflow-hidden">
                    <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
          <p className="font-body text-body-sm text-on-surface-variant pt-2 border-t border-outline-variant tabular-nums">
            {t("Verified closure rate:")} <strong className="text-on-surface">{closureRate}%</strong> (
            {closedCount} {t("of")} {ncrs.length} {t("NCRs closed)")}
          </p>
        </section>

        <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-lg text-on-surface">
            {t("PPE Compliance by Project Site")}
          </h2>
          <div className="flex flex-col gap-4">
            {sites.map((s) => (
              <div key={s.id} className="flex flex-col gap-1">
                <div className="flex justify-between font-body text-body-sm">
                  <span className="text-on-surface">
                    {s.projectName} · {s.siteName}
                  </span>
                  <span className="font-mono text-mono-sm text-success tabular-nums">
                    {s.ppeComplianceRate}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-surface-variant overflow-hidden">
                  <div
                    className="h-full bg-success"
                    style={{ width: `${s.ppeComplianceRate}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

/* -------------------- User Management & Settings -------------------- */
export function UsersView({
  members,
  currentUserId,
  onSwitchUser,
}: {
  members: TeamMember[];
  currentUserId: string;
  onSwitchUser: (id: string) => void;
}) {
  const { t } = useLanguage();
  return (
    <div className="flex flex-col gap-gutter-lg">
      <section>
        <h1 className="font-headline text-headline-lg text-on-surface">{t("User Management")}</h1>
        <p className="font-body text-body-md text-on-surface-variant mt-1">
          {t("Active QA/QC engineers, site managers, and field inspectors. Switch active session user to test role workflows.")}
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
        {members.map((m) => {
          const isCurrent = m.id === currentUserId;
          return (
            <article
              key={m.id}
              className={`bg-surface-container-lowest rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-sm ${
                isCurrent ? 'border-2 border-primary' : 'border border-outline-variant'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-gutter-sm">
                  <span className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center font-label text-label-md">
                    {m.initials}
                  </span>
                  <div>
                    <h2 className="font-title text-title-md text-on-surface">{m.name}</h2>
                    <p className="font-body text-body-sm text-on-surface-variant">{t(m.role)}</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-assigned-container text-on-assigned-container font-label text-label-sm">
                  {t(m.status)}
                </span>
              </div>

              <div className="font-body text-body-sm text-on-surface-variant pt-2 border-t border-outline-variant">
                <div>{t("Site:")} {m.assignedSite}</div>
                <div className="font-mono text-mono-sm mt-0.5 tabular-nums">
                  {m.activeNcrs} {t("active NCRs ·")} {m.email}
                </div>
              </div>

              <button
                type="button"
                disabled={isCurrent}
                onClick={() => onSwitchUser(m.id)}
                className={`mt-auto px-3 py-1.5 rounded font-label text-label-sm ${
                  isCurrent
                    ? 'bg-primary-90 text-primary-10 cursor-default'
                    : 'border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface'
                }`}
              >
                {isCurrent ? t('Active Session User') : t('Switch to User')}
              </button>
            </article>
          );
        })}
      </section>
    </div>
  );
}

export function SettingsView({
  onResetSampleData,
}: {
  onResetSampleData: () => void;
}) {
  const { t } = useLanguage();
  const [confidenceThreshold, setConfidenceThreshold] = useState(85);
  const [requireHumanReview, setRequireHumanReview] = useState(true);
  const [saved, setSaved] = useState(false);

  return (
    <div className="max-w-3xl flex flex-col gap-gutter-lg">
      <section>
        <h1 className="font-headline text-headline-lg text-on-surface">{t("Workspace Settings")}</h1>
        <p className="font-body text-body-md text-on-surface-variant mt-1">
          {t("Configure AI Vision PPE confidence thresholds and NCR verification guardrails.")}
        </p>
      </section>

      <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
        <label className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface">
              {t("Minimum PPE Auto-Clearance Confidence")}
            </span>
            <span className="font-mono text-mono-sm text-primary tabular-nums">
              {confidenceThreshold}%
            </span>
          </div>
          <input
            type="range"
            min={60}
            max={98}
            value={confidenceThreshold}
            onChange={(e) => {
              setConfidenceThreshold(Number(e.target.value));
              setSaved(false);
            }}
            className="accent-primary"
          />
        </label>

        <label className="flex items-center gap-2 font-body text-body-md text-on-surface">
          <input
            type="checkbox"
            checked={requireHumanReview}
            onChange={(e) => {
              setRequireHumanReview(e.target.checked);
              setSaved(false);
            }}
            className="rounded text-primary focus:ring-primary"
          />
          <span>
            {t("Always require human supervisor confirmation before logging PPE violations")}
          </span>
        </label>

        <div className="pt-gutter-sm border-t border-outline-variant flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onResetSampleData}
            className="px-3 py-2 rounded border border-error text-error font-label text-label-md hover:bg-error-container/30"
          >
            {t("Reset Sample Workspace Data")}
          </button>

          <button
            type="button"
            onClick={() => setSaved(true)}
            className="px-4 py-2 rounded bg-primary text-on-primary font-label text-label-md hover:bg-primary-container"
          >
            {saved ? t('Settings Saved') : t('Save Preferences')}
          </button>
        </div>
      </div>
    </div>
  );
}
