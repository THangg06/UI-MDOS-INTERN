import { useLanguage } from '@/features/quality/i18n';
import { useState } from 'react';
import { ArrowRight, ClipboardCheck, FilePlus2 } from 'lucide-react';
import { QualityLayout } from '@/components/layout/QualityLayout';
import { SeverityText, StatusBadge } from '@/components/ui/StatusBadge';
import { useQuality } from '@/features/quality/state/QualityContext';
import { ROLE_UI, canRecordFinding, canReviewNcr } from '@/features/quality/roleUi';
import type { WorkflowStatus } from '@/types/quality';

export function overdueDays(dueDate: string, status: WorkflowStatus, today = new Date()): number {
  if (['Draft', 'Verified / Closed', 'Rejected / False Positive'].includes(status)) return 0;
  const due = new Date(`${dueDate}T00:00:00Z`);
  const now = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Number.isFinite(due.getTime()) ? Math.max(0, Math.floor((now - due.getTime()) / 86400000)) : 0;
}

// ponytail: work queues use mock records; API must enforce scope and business transitions.
export function RoleWorkspace({ queue = false }: { queue?: boolean }) {
  const { t, lang } = useLanguage();
  const { state, currentUser, navigate } = useQuality();
  const profile = ROLE_UI[currentUser.role];
  const [project, setProject] = useState('all');
  const [filter, setFilter] = useState('priority');
  const [severity, setSeverity] = useState('all');
  const [kind, setKind] = useState('all');
  const [search, setSearch] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const inProject = (item: { projectId: string }) => project === 'all' || item.projectId === project;
  const issues = state.issues.filter(inProject);
  const ncrs = state.ncrs.filter(inProject);
  const open = (n: { status: WorkflowStatus }) => !['Verified / Closed', 'Rejected / False Positive', 'Draft'].includes(n.status);
  const review = canReviewNcr(currentUser.role);
  const field = currentUser.role === 'Technical Officer';
  const manager = currentUser.role === 'Site Manager';
  const overdue = ncrs.filter((n) => overdueDays(n.dueDate, n.status) > 0);
  const pending = ncrs.filter((n) => n.status === 'Resolved' || n.status === 'Pending Review');
  const assignments = ncrs.filter((n) => open(n) && n.assignedTo === 'Unassigned');
  const drafts = issues.filter((i) => i.status === 'Draft');
  const rows = [
    ...issues.map((i) => ({ id: i.id, code: i.code, title: i.title, kind: i.status === 'Draft' ? 'draft' : 'issue',
      severity: i.severity, status: i.status, assignedTo: i.assignedTo, dueDate: i.dueDate || '', createdAt: i.createdAt,
      open: () => navigate({ screen: 'issue-details', issueId: i.id }) })),
    ...ncrs.map((n) => ({ id: n.id, code: n.code, title: n.title, kind: 'ncr', severity: n.severity,
      status: n.status, assignedTo: n.assignedTo, dueDate: n.dueDate, createdAt: n.createdAt,
      open: () => navigate({ screen: review && n.status === 'Pending Review' ? 'review-ncr' : 'ncr-detail', ncrId: n.id }) })),
  ].filter((r) => {
    if (kind !== 'all' && r.kind !== kind) return false;
    if (severity !== 'all' && r.severity !== severity) return false;
    if (from && r.createdAt < from || to && r.createdAt > to) return false;
    if (search && !`${r.code} ${r.title} ${r.assignedTo}`.toLowerCase().includes(search.toLowerCase())) return false;
    if (filter === 'draft') return r.kind === 'draft';
    if (filter === 'overdue') return overdueDays(r.dueDate, r.status) > 0;
    if (filter === 'review') return r.status === 'Resolved' || r.status === 'Pending Review';
    if (filter === 'unassigned') return r.kind === 'ncr' && r.assignedTo === 'Unassigned' && open(r);
    if (filter === 'mine') return r.assignedTo === currentUser.name;
    if (filter === 'priority') return !['Verified / Closed', 'Rejected / False Positive', 'Draft'].includes(r.status);
    return true;
  }).sort((a, b) => overdueDays(b.dueDate, b.status) - overdueDays(a.dueDate, a.status));
  const inputClass = 'rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface min-w-0 focus:outline-none focus:ring-2 focus:ring-primary';
  const metrics = [
    { label: t('Open NCRs'), value: ncrs.filter(open).length, filter: 'priority' },
    { label: t(manager ? 'Awaiting assignment' : field ? 'My assigned records' : 'Awaiting QA/QC review'), value: manager ? assignments.length : field ? issues.filter((i) => i.assignedTo === currentUser.name).length + ncrs.filter((n) => n.assignedTo === currentUser.name && open(n)).length : pending.length, filter: manager ? 'unassigned' : field ? 'mine' : 'review' },
    { label: t('Overdue NCRs'), value: overdue.length, filter: 'overdue' },
    { label: t('Saved record drafts'), value: drafts.length, filter: 'draft' },
  ];

  return (
    <QualityLayout activeNav={queue ? 'work-queue' : 'dashboard'} breadcrumbs={[{ label: 'Workspace' }, { label: queue ? 'Tasks & Drafts' : profile.title }]} contextBadge={currentUser.assignedProject}>
      <section className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">{t(currentUser.role)}</p>
          <h1 className="font-headline text-2xl font-semibold text-on-surface mt-1">{t(queue ? 'Tasks, deadlines & drafts' : profile.title)}</h1>
          <p className="text-sm text-on-surface-variant mt-2 max-w-2xl">{t(profile.description)}</p>
        </div>
        {canRecordFinding(currentUser.role) && <button type="button" onClick={() => navigate({ screen: 'create-issue' })} className="self-start inline-flex items-center gap-2 rounded bg-primary text-on-primary px-4 py-2.5 text-sm font-semibold">
          <FilePlus2 size={18} aria-hidden="true" />{t('Record a finding')}
        </button>}
      </section>
      <p className="text-xs text-on-surface-variant border border-outline-variant rounded p-3 mt-4">{t('Demo workspace · browser data only. Role filtering is not server authorization. Saved drafts are local records, not an offline sync queue.')}</p>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 mt-5">
        {metrics.map((m) => <button type="button" key={m.label} onClick={() => setFilter(m.filter)} className={`text-left rounded-md border p-4 bg-surface-container-lowest ${filter === m.filter ? 'border-primary ring-1 ring-primary' : 'border-outline-variant'}`}>
          <span className="text-xs font-medium text-on-surface-variant">{t(m.label)}</span>
          <span className="block text-3xl font-semibold text-on-surface mt-2 tabular-nums">{m.value}</span>
          <span className="flex gap-1 items-center text-xs text-on-surface-variant mt-2">{t('View records')} <ArrowRight size={13} aria-hidden="true" /></span>
        </button>)}
      </div>
      {!queue && <section className="mt-5 grid md:grid-cols-3 gap-3" aria-label={t("Role workflow")}>
        {profile.steps.map((rawStep, i) => { const step = t(rawStep); return <div key={step} className="flex gap-3 items-center p-3 rounded border border-outline-variant text-sm text-on-surface"><span className="rounded-full bg-surface-container-high px-2 py-1 text-xs font-mono">{i + 1}</span>{t(step)}</div>; })}
      </section>}
      <section className="mt-5 border border-outline-variant rounded-md bg-surface-container-lowest overflow-hidden">
        <div className="p-4 border-b border-outline-variant flex items-center gap-2"><ClipboardCheck size={18} aria-hidden="true" /><h2 className="font-headline font-semibold text-on-surface">{t(review ? 'Inspection & verification queue' : manager ? 'Site assignment queue' : field ? 'My corrective work' : 'Work records')}</h2></div>
        <div className="p-4 grid sm:grid-cols-2 xl:grid-cols-4 gap-3">
          <label className="flex flex-col gap-1 text-xs text-on-surface-variant">{t('Project')}<select className={inputClass} value={project} onChange={(e) => setProject(e.target.value)}><option value="all">{t('All assigned projects')}</option>{state.projects.map((p) => <option key={p.id} value={p.id}>{p.code} · {p.name}</option>)}</select></label>
          <label className="flex flex-col gap-1 text-xs text-on-surface-variant">{t('Queue')}<select className={inputClass} value={filter} onChange={(e) => setFilter(e.target.value)}>{[['priority', 'Open records'], ['all', 'All records'], ['mine', 'Assigned to me'], ['review', 'Awaiting review'], ['unassigned', 'Awaiting assignment'], ['overdue', 'Overdue'], ['draft', 'Saved drafts']].map(([v, l]) => <option key={v} value={v}>{t(l)}</option>)}</select></label>
          <label className="flex flex-col gap-1 text-xs text-on-surface-variant">{t('Severity')}<select className={inputClass} value={severity} onChange={(e) => setSeverity(e.target.value)}>{['all', 'Critical', 'Major', 'Minor'].map((v) => <option key={v} value={v}>{t(v === 'all' ? 'All severities' : v)}</option>)}</select></label>
          <label className="flex flex-col gap-1 text-xs text-on-surface-variant">{t('Record type')}<select className={inputClass} value={kind} onChange={(e) => setKind(e.target.value)}>{[['all', 'All types'], ['issue', 'Finding'], ['ncr', 'NCR'], ['draft', 'Draft']].map(([v, l]) => <option key={v} value={v}>{t(l)}</option>)}</select></label>
          <label className="flex flex-col gap-1 text-xs text-on-surface-variant">{t('Created from')}<input className={inputClass} type="date" value={from} onChange={(e) => setFrom(e.target.value)} max={to || undefined} /></label>
          <label className="flex flex-col gap-1 text-xs text-on-surface-variant">{t('Created until')}<input className={inputClass} type="date" value={to} onChange={(e) => setTo(e.target.value)} min={from || undefined} /></label>
          <label className="flex flex-col gap-1 text-xs text-on-surface-variant sm:col-span-2">{t('Search')}<input className={inputClass} value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('Record code, title or assignee')} /></label>
        </div>
        <div className="overflow-x-auto"><table className="w-full text-sm text-left">
          <caption className="sr-only">{t("Records in your demo scope, sorted by days overdue")}</caption>
          <thead className="bg-surface-container-low text-on-surface-variant text-xs"><tr>{['Record', 'Owner', 'Status', 'Severity', 'Deadline', 'Action'].map((h) => <th scope="col" key={h} className="p-3 font-semibold">{t(h)}</th>)}</tr></thead>
          <tbody>{rows.map((r) => <tr key={`${r.kind}-${r.id}`} className="border-t border-outline-variant">
            <td className="p-3 min-w-64"><span className="block text-xs font-mono text-on-surface-variant">{r.code}</span><span className="text-on-surface">{t(r.title)}</span></td>
            <td className="p-3 text-on-surface">{r.assignedTo}</td><td className="p-3"><StatusBadge status={r.status} compact /></td><td className="p-3"><SeverityText severity={r.severity} /></td>
            <td className="p-3 text-xs text-on-surface whitespace-nowrap">{r.dueDate || t('Not set')}{overdueDays(r.dueDate, r.status) > 0 && <span className="block font-semibold mt-1">{lang === 'vi' ? `Quá hạn ${overdueDays(r.dueDate, r.status)} ngày` : `Overdue ${overdueDays(r.dueDate, r.status)} days`}</span>}</td>
            <td className="p-3"><button type="button" onClick={r.open} aria-label={`${t('Open')} ${r.code}`} className="px-3 py-1.5 rounded border border-outline-variant text-primary font-semibold hover:bg-surface-container-low">{t('Open')}</button></td>
          </tr>)}</tbody>
        </table></div>
        {!rows.length && <p role="status" className="p-10 text-center text-sm text-on-surface-variant">{t('No matching records. Change filters or record a new finding.')}</p>}
        <p aria-live="polite" className="p-3 text-xs text-on-surface-variant border-t border-outline-variant">{rows.length} {lang === 'vi' ? t('hồ sơ') : t('records')}</p>
      </section>
    </QualityLayout>
  );
}
