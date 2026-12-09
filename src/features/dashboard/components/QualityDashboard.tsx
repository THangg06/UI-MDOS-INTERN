import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Filter,
  Hourglass,
  Inbox,
  RotateCcw,
  Search,
  SearchX,
  UserX,
} from 'lucide-react';
import { QualityLayout } from '@/components/layout/QualityLayout';
import { SeverityText, StatusBadge } from '@/components/ui/StatusBadge';
import { useQuality } from '@/features/quality/state/QualityContext';
import { IssueCategory } from '@/types/quality';

import { useLanguage } from '@/features/quality/i18n';
const CATEGORY_ORDER: Array<{ label: IssueCategory; barColor: string }> = [
  { label: 'Structural Concrete', barColor: 'bg-primary' },
  { label: 'Fall Protection & Safety', barColor: 'bg-secondary' },
  { label: 'MEP & Electrical', barColor: 'bg-info' },
  { label: 'PPE & Site Access', barColor: 'bg-assigned' },
  { label: 'Waterproofing & Civil', barColor: 'bg-success' },
];

export function QualityDashboard() {
  const { t } = useLanguage();
  const { state, navigate } = useQuality();

  const [projectFilter, setProjectFilter] = useState<string>('all');
  const [siteFilter, setSiteFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>(state.settings.defaultDateRange);
  const [activeStatusFilter, setActiveStatusFilter] = useState<string>('all');
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('all');
  const [tableSearch, setTableSearch] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const [hoveredWeek, setHoveredWeek] = useState<number | null>(null);

  const pageSize = 6;
  const isEmptyDemo = projectFilter === 'empty-demo';

  const availableSites = useMemo(() => {
    if (projectFilter === 'all' || projectFilter === 'empty-demo') return state.sites;
    return state.sites.filter((s) => s.projectId === projectFilter);
  }, [projectFilter, state.sites]);

  const scopedIssues = useMemo(() => {
    if (isEmptyDemo) return [];
    return state.issues.filter((iss) => {
      if (projectFilter !== 'all' && iss.projectId !== projectFilter) return false;
      if (siteFilter !== 'all' && iss.siteId !== siteFilter) return false;
      if (dateFilter === '7d' && iss.createdAt < '2026-11-27') return false;
      return true;
    });
  }, [isEmptyDemo, state.issues, projectFilter, siteFilter, dateFilter]);

  const scopedNcrs = useMemo(() => {
    if (isEmptyDemo) return [];
    return state.ncrs.filter((ncr) => {
      if (projectFilter !== 'all' && ncr.projectId !== projectFilter) return false;
      if (siteFilter !== 'all' && ncr.siteId !== siteFilter) return false;
      return true;
    });
  }, [isEmptyDemo, state.ncrs, projectFilter, siteFilter]);

  const metrics = useMemo(() => {
    const total = scopedIssues.length;
    const pendingReview = scopedIssues.filter((i) => i.status === 'Pending Review').length;
    const inProgress = scopedIssues.filter((i) => i.status === 'In Progress' || i.status === 'Assigned').length;
    const resolved = scopedIssues.filter((i) => i.status === 'Resolved').length;
    const reopenedOrOverdue = scopedIssues.filter((i) => i.status === 'Reopened').length +
      scopedNcrs.filter((n) => n.isOverdue && n.status !== 'Verified / Closed').length;
    const verified = scopedIssues.filter((i) => i.status === 'Verified / Closed').length;
    const closedNcrs = scopedNcrs.filter((n) => n.status === 'Verified / Closed').length;
    const unassigned = scopedIssues.filter((i) => i.assignedTo === 'Unassigned').length;
    const criticalPending = scopedIssues.filter(
      (i) => i.status === 'Pending Review' && i.severity === 'Critical'
    ).length;

    return {
      total,
      pendingReview,
      inProgress,
      resolved,
      reopenedOrOverdue,
      verified,
      closedNcrs,
      unassigned,
      criticalPending,
      reopenedCount: scopedIssues.filter((i) => i.status === 'Reopened').length,
      overdueNcrCount: scopedNcrs.filter((n) => n.isOverdue && n.status !== 'Verified / Closed').length,
    };
  }, [scopedIssues, scopedNcrs]);

  const statusDistribution = useMemo(() => {
    const total = Math.max(scopedIssues.length, 1);
    const items = [
      {
        label: 'Verified',
        filterKey: 'Verified / Closed',
        count: scopedIssues.filter((i) => i.status === 'Verified / Closed').length,
        bg: 'bg-success',
      },
      {
        label: 'In Progress',
        filterKey: 'In Progress',
        count: scopedIssues.filter((i) => i.status === 'In Progress' || i.status === 'Assigned').length,
        bg: 'bg-primary',
      },
      {
        label: 'Resolved',
        filterKey: 'Resolved',
        count: scopedIssues.filter((i) => i.status === 'Resolved').length,
        bg: 'bg-secondary',
      },
      {
        label: 'Pending',
        filterKey: 'Pending Review',
        count: scopedIssues.filter((i) => i.status === 'Pending Review').length,
        bg: 'bg-info',
      },
      {
        label: 'Reopened',
        filterKey: 'Reopened',
        count: scopedIssues.filter((i) => i.status === 'Reopened').length,
        bg: 'bg-error',
      },
    ];
    return items.map((item) => ({
      ...item,
      pct: (item.count / total) * 100,
    }));
  }, [scopedIssues]);

  const categoryCounts = useMemo(() => {
    const maxCount = Math.max(
      ...CATEGORY_ORDER.map((c) => scopedIssues.filter((i) => i.category === c.label).length),
      1
    );
    return CATEGORY_ORDER.map((c) => {
      const count = scopedIssues.filter((i) => i.category === c.label).length;
      return {
        ...c,
        count,
        widthPct: Math.round((count / maxCount) * 100),
      };
    });
  }, [scopedIssues]);

  const tableItems = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    return scopedIssues.filter((item) => {
      const matchesStatus =
        activeStatusFilter === 'all' ||
        (activeStatusFilter === 'In Progress'
          ? item.status === 'In Progress' || item.status === 'Assigned'
          : item.status === activeStatusFilter);
      const matchesCategory =
        activeCategoryFilter === 'all' || item.category === activeCategoryFilter;
      const proj = state.projects.find((p) => p.id === item.projectId);
      const site = state.sites.find((s) => s.id === item.siteId);
      const haystack = `${item.code} ${item.title} ${proj?.name || ''} ${site?.name || ''} ${item.assignedTo} ${item.severity} ${item.status}`.toLowerCase();
      const matchesQuery = !q || haystack.includes(q);
      return matchesStatus && matchesCategory && matchesQuery;
    });
  }, [scopedIssues, activeStatusFilter, activeCategoryFilter, tableSearch, state.projects, state.sites]);

  const totalPages = Math.max(1, Math.ceil(tableItems.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedItems = tableItems.slice((safePage - 1) * pageSize, safePage * pageSize);

  const weeklyTrend = [
    { week: 'W1', created: 12, resolved: 8, cx: 35, cyC: 72, cyR: 88 },
    { week: 'W2', created: 16, resolved: 11, cx: 80, cyC: 58, cyR: 76 },
    { week: 'W3', created: 21, resolved: 15, cx: 125, cyC: 44, cyR: 64 },
    { week: 'W4', created: 15, resolved: 18, cx: 170, cyC: 62, cyR: 55 },
    { week: 'W5', created: 23, resolved: 19, cx: 215, cyC: 38, cyR: 50 },
    { week: 'W6', created: 20, resolved: 22, cx: 260, cyC: 48, cyR: 42 },
    { week: 'W7', created: 24, resolved: 27, cx: 305, cyC: 34, cyR: 28 },
  ];

  const activeSitesCount = state.sites.filter((s) => s.status !== 'Verified / Closed').length;

  const resetAllFilters = () => {
    setProjectFilter('all');
    setSiteFilter('all');
    setDateFilter('30d');
    setActiveStatusFilter('all');
    setActiveCategoryFilter('all');
    setTableSearch('');
    setPage(1);
  };

  return (
    <QualityLayout
      activeNav="dashboard"
      breadcrumbs={[{ label: 'Workspace' }, { label: 'Dashboard' }]}
      contextBadge={`All Authorized Sites · ${activeSitesCount} Active`}
      contextIcon="location"
    >
      {/* Dashboard Header with Project, Site, and Date Range Filters */}
      <section className="flex flex-col xl:flex-row xl:items-end xl:justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl font-semibold text-on-surface">{t("Dashboard")}</h1>
          <p className="text-sm text-on-surface-variant mt-1">
            {t("Overview of construction quality and safety")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-medium text-on-surface-variant">{t("Project")}</span>
            <select
              aria-label={t("Filter by Project")}
              value={projectFilter}
              onChange={(e) => {
                setProjectFilter(e.target.value);
                setSiteFilter('all');
                setPage(1);
              }}
              className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-1.5 text-[13px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="all">{t("All Authorized Projects")}</option>
              {state.projects
                .filter((p) => p.status !== 'Archived')
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.code} — {p.name}
                  </option>
                ))}
              <option value="empty-demo">{t("Westfield Depot (No Data)")}</option>
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-medium text-on-surface-variant">{t("Site")}</span>
            <select
              aria-label={t("Filter by Site")}
              value={siteFilter}
              onChange={(e) => {
                setSiteFilter(e.target.value);
                setPage(1);
              }}
              className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-1.5 text-[13px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="all">{t("All Sites")}</option>
              {availableSites.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-medium text-on-surface-variant">{t("Date Range")}</span>
            <select
              aria-label={t("Filter by Date Range")}
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value);
                setPage(1);
              }}
              className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-1.5 text-[13px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="30d">{t("Last 30 Days")}</option>
              <option value="7d">{t("Last 7 Days")}</option>
              <option value="90d">{t("Last 90 Days")}</option>
              <option value="ytd">{t("Year to Date")}</option>
            </select>
          </label>
        </div>
      </section>

      {/* Active Filter Feedback Banner */}
      {(activeStatusFilter !== 'all' || activeCategoryFilter !== 'all') && (
        <div
          role="status"
          className="flex items-center justify-between gap-4 px-4 py-2.5 rounded-md border border-outline-variant bg-info-container text-on-info-container"
        >
          <div className="flex items-center gap-2">
            <Filter className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
            <span className="text-[13px]">
              {t("Filtered view active")}
              {activeStatusFilter !== 'all' ? ` · Status: ${activeStatusFilter}` : ''}
              {activeCategoryFilter !== 'all' ? ` · Category: ${activeCategoryFilter}` : ''}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setActiveStatusFilter('all');
              setActiveCategoryFilter('all');
              setPage(1);
            }}
            className="text-xs font-semibold text-on-info-container underline whitespace-nowrap"
          >
            {t("Reset view")}
          </button>
        </div>
      )}

      {/* 6 Clickable KPI Cards */}
      <section
        aria-label={t("Key Operational Indicators")}
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 items-stretch"
      >
        <button
          type="button"
          onClick={() => {
            setActiveStatusFilter('all');
            setPage(1);
          }}
          className={`group text-left h-full bg-surface-container-lowest border rounded-md p-4 shadow-sm hover:border-primary transition-colors flex flex-col justify-between gap-1 ${
            activeStatusFilter === 'all' ? 'border-primary' : 'border-outline-variant'
          }`}
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-semibold text-on-surface-variant">{t("Total Issues")}</span>
            <ArrowRight className="w-4 h-4 text-primary opacity-70 group-hover:opacity-100" aria-hidden="true" />
          </div>
          <span className="font-headline text-2xl font-semibold text-on-surface tabular-nums">
            {metrics.total}
          </span>
          <span className="text-[13px] text-on-surface-variant">{t("+4 this week")}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveStatusFilter('Pending Review');
            setPage(1);
          }}
          className={`group text-left h-full bg-surface-container-lowest border rounded-md p-4 shadow-sm hover:border-primary transition-colors flex flex-col justify-between gap-1 ${
            activeStatusFilter === 'Pending Review' ? 'border-primary ring-1 ring-primary' : 'border-outline-variant'
          }`}
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-semibold text-on-surface-variant">{t("Pending Review")}</span>
            <ArrowRight className="w-4 h-4 text-info opacity-70 group-hover:opacity-100" aria-hidden="true" />
          </div>
          <span className="font-headline text-2xl font-semibold text-on-surface tabular-nums">
            {metrics.pendingReview}
          </span>
          <span className="text-xs font-semibold text-info tabular-nums">
            {metrics.criticalPending} {t("critical")}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveStatusFilter('In Progress');
            setPage(1);
          }}
          className={`group text-left h-full bg-surface-container-lowest border rounded-md p-4 shadow-sm hover:border-primary transition-colors flex flex-col justify-between gap-1 ${
            activeStatusFilter === 'In Progress' ? 'border-primary ring-1 ring-primary' : 'border-outline-variant'
          }`}
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-semibold text-on-surface-variant">{t("In Progress")}</span>
            <ArrowRight className="w-4 h-4 text-primary opacity-70 group-hover:opacity-100" aria-hidden="true" />
          </div>
          <span className="font-headline text-2xl font-semibold text-on-surface tabular-nums">
            {metrics.inProgress}
          </span>
          <span className="text-[13px] text-on-surface-variant">{t("Active remediation")}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveStatusFilter('Resolved');
            setPage(1);
          }}
          className={`group text-left h-full bg-surface-container-lowest border rounded-md p-4 shadow-sm hover:border-primary transition-colors flex flex-col justify-between gap-1 ${
            activeStatusFilter === 'Resolved' ? 'border-primary ring-1 ring-primary' : 'border-outline-variant'
          }`}
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-semibold text-on-surface-variant">{t("Resolved")}</span>
            <ArrowRight className="w-4 h-4 text-secondary opacity-70 group-hover:opacity-100" aria-hidden="true" />
          </div>
          <span className="font-headline text-2xl font-semibold text-on-surface tabular-nums">
            {metrics.resolved}
          </span>
          <span className="text-xs font-semibold text-secondary">{t("Needs sign-off")}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveStatusFilter('Reopened');
            setPage(1);
          }}
          className={`group text-left h-full bg-surface-container-lowest border rounded-md p-4 shadow-sm hover:border-primary transition-colors flex flex-col justify-between gap-1 ${
            activeStatusFilter === 'Reopened' ? 'border-primary ring-1 ring-primary' : 'border-outline-variant'
          }`}
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-semibold text-on-surface-variant">{t("Overdue / Reopened")}</span>
            <ArrowRight className="w-4 h-4 text-error opacity-70 group-hover:opacity-100" aria-hidden="true" />
          </div>
          <span className="font-headline text-2xl font-semibold text-error tabular-nums">
            {metrics.reopenedOrOverdue}
          </span>
          <span className="text-xs font-semibold text-error">{t("Past SLA or failed")}</span>
        </button>

        <button
          type="button"
          onClick={() => navigate({ screen: 'ncr', initialStatusFilter: 'Verified / Closed' })}
          className="group text-left h-full bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-sm hover:border-primary transition-colors flex flex-col justify-between gap-1"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-semibold text-on-surface-variant">{t("Closed NCRs")}</span>
            <ArrowRight className="w-4 h-4 text-success opacity-70 group-hover:opacity-100" aria-hidden="true" />
          </div>
          <span className="font-headline text-2xl font-semibold text-on-surface tabular-nums">
            {metrics.closedNcrs}
          </span>
          <span className="text-xs font-semibold text-success">{t("94% on time")}</span>
        </button>
      </section>

      {/* Empty State or Analytics + Tables */}
      {isEmptyDemo ? (
        <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-8 text-center flex flex-col items-center gap-2">
          <Inbox className="w-9 h-9 text-outline" aria-hidden="true" />
          <h2 className="font-title text-base font-semibold text-on-surface">
            {t("No quality or safety data available")}
          </h2>
          <p className="text-sm text-on-surface-variant max-w-md">
            {t("No issues or NCRs were recorded for the selected project, site, and date range.")}
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="mt-2 px-4 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container"
          >
            {t("Reset Filters")}
          </button>
        </section>
      ) : (
        <div className="flex flex-col gap-6">
          {/* Row 1: Issue Status Overview + Issue Trends + Issues by Category */}
          <section aria-label={t("Issue Analytics")} className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            {/* 1. Issue Status Overview */}
            <article className="lg:col-span-4 h-full bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col justify-between gap-4">
              <header className="flex items-center justify-between">
                <h2 className="font-title text-base font-semibold text-on-surface">
                  {t("Issue Status Overview")}
                </h2>
                <span className="font-mono text-xs text-on-surface-variant tabular-nums">
                  {metrics.total} {t("total")}
                </span>
              </header>

              <div className="flex flex-col gap-3">
                <div
                  className="w-full h-4 rounded-full overflow-hidden flex bg-surface-variant"
                  role="img"
                  aria-label={`Distribution of ${metrics.total} issues by status`}
                >
                  {statusDistribution.map((seg) => (
                    <button
                      key={seg.label}
                      type="button"
                      title={`${seg.label}: ${seg.count}`}
                      onClick={() => {
                        setActiveStatusFilter(seg.filterKey);
                        setPage(1);
                      }}
                      className={`h-full ${seg.bg} hover:opacity-85 transition-opacity`}
                      style={{ width: `${seg.pct}%` }}
                    />
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-1 pt-1">
                  {statusDistribution.map((seg) => (
                    <button
                      key={seg.label}
                      type="button"
                      onClick={() => {
                        setActiveStatusFilter(seg.filterKey);
                        setPage(1);
                      }}
                      className="flex items-center justify-between text-left py-1 hover:text-primary transition-colors"
                    >
                      <span className="flex items-center gap-1.5">
                        <span className={`w-2.5 h-2.5 rounded-full ${seg.bg} shrink-0`} />
                        <span className="text-[13px] text-on-surface">{t(seg.label)}</span>
                      </span>
                      <span className="font-mono text-xs text-on-surface-variant tabular-nums">
                        {seg.count}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              <p className="text-[13px] text-on-surface-variant">
                {t("Click any status segment to filter the issues table.")}
              </p>
            </article>

            {/* 2. Issue Trends */}
            <article className="lg:col-span-4 h-full bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col justify-between gap-4">
              <header className="flex items-center justify-between gap-2">
                <h2 className="font-title text-base font-semibold text-on-surface">{t("Issue Trends")}</h2>
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1 text-[13px] text-on-surface-variant">
                    <span className="w-2.5 h-0.5 bg-primary inline-block" /> {t("Created")}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[13px] text-on-surface-variant">
                    <span className="w-2.5 h-0.5 bg-secondary inline-block" /> {t("Resolved")}
                  </span>
                </div>
              </header>

              <div className="w-full relative">
                <svg
                  viewBox="0 0 320 132"
                  className="w-full h-32 overflow-visible"
                  role="img"
                  aria-label={t("Weekly issue creation and resolution trend line chart")}
                >
                  <line x1="28" y1="15" x2="310" y2="15" stroke="#D0D5DD" strokeDasharray="2 2" strokeWidth="1" />
                  <line x1="28" y1="50" x2="310" y2="50" stroke="#D0D5DD" strokeDasharray="2 2" strokeWidth="1" />
                  <line x1="28" y1="85" x2="310" y2="85" stroke="#D0D5DD" strokeDasharray="2 2" strokeWidth="1" />
                  <line x1="28" y1="115" x2="310" y2="115" stroke="#D0D5DD" strokeWidth="1" />

                  <text x="20" y="19" textAnchor="end" fill="#44474E" fontSize="10" fontFamily="Source Code Pro, monospace">30</text>
                  <text x="20" y="54" textAnchor="end" fill="#44474E" fontSize="10" fontFamily="Source Code Pro, monospace">20</text>
                  <text x="20" y="89" textAnchor="end" fill="#44474E" fontSize="10" fontFamily="Source Code Pro, monospace">10</text>

                  <polyline
                    fill="none"
                    stroke="#122B4A"
                    strokeWidth="2.2"
                    points={weeklyTrend.map((w) => `${w.cx},${w.cyC}`).join(' ')}
                  />
                  <polyline
                    fill="none"
                    stroke="#AB3600"
                    strokeWidth="2.2"
                    points={weeklyTrend.map((w) => `${w.cx},${w.cyR}`).join(' ')}
                  />

                  {weeklyTrend.map((w, idx) => (
                    <g
                      key={w.week}
                      onMouseEnter={() => setHoveredWeek(idx)}
                      onMouseLeave={() => setHoveredWeek(null)}
                      className="cursor-pointer"
                    >
                      <rect x={w.cx - 14} y={10} width={28} height={108} fill="transparent" />
                      <circle cx={w.cx} cy={w.cyC} r={hoveredWeek === idx ? 4.5 : 3} fill="#122B4A" />
                      <circle cx={w.cx} cy={w.cyR} r={hoveredWeek === idx ? 4.5 : 3} fill="#AB3600" />
                    </g>
                  ))}

                  <text x="35" y="128" textAnchor="middle" fill="#44474E" fontSize="10">{t("W1")}</text>
                  <text x="125" y="128" textAnchor="middle" fill="#44474E" fontSize="10">{t("W3")}</text>
                  <text x="215" y="128" textAnchor="middle" fill="#44474E" fontSize="10">{t("W5")}</text>
                  <text x="305" y="128" textAnchor="middle" fill="#44474E" fontSize="10">{t("W7")}</text>
                </svg>

                {hoveredWeek !== null && (
                  <div className="mt-1 px-2.5 py-1 rounded bg-surface border border-outline-variant text-xs font-mono text-on-surface flex items-center justify-between tabular-nums">
                    <span>{weeklyTrend[hoveredWeek].week}</span>
                    <span>
                      {t("Created:")} {weeklyTrend[hoveredWeek].created} {t("· Resolved:")} {weeklyTrend[hoveredWeek].resolved}
                    </span>
                  </div>
                )}
              </div>
              <p className="text-[13px] text-on-surface-variant">
                {t("Resolution velocity outpaced new issues by 14% this week.")}
              </p>
            </article>

            {/* 3. Issues by Category */}
            <article className="lg:col-span-4 h-full bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col justify-between gap-4">
              <header className="flex items-center justify-between">
                <h2 className="font-title text-base font-semibold text-on-surface">
                  {t("Issues by Category")}
                </h2>
                <span className="text-[13px] text-on-surface-variant">{t("Top 5")}</span>
              </header>

              <div className="flex flex-col gap-2.5">
                {categoryCounts.map((cat) => (
                  <button
                    key={cat.label}
                    type="button"
                    onClick={() => {
                      setActiveCategoryFilter((prev) => (prev === cat.label ? 'all' : cat.label));
                      setPage(1);
                    }}
                    className="flex flex-col gap-1 text-left group"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-[13px] group-hover:text-primary transition-colors ${
                          activeCategoryFilter === cat.label
                            ? 'font-semibold text-primary'
                            : 'text-on-surface'
                        }`}
                      >
                        {t(cat.label)}
                      </span>
                      <span className="font-mono text-xs text-on-surface-variant tabular-nums">
                        {cat.count}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-surface-variant overflow-hidden">
                      <div
                        className={`h-full ${cat.barColor} rounded-full transition-all`}
                        style={{ width: `${cat.widthPct}%` }}
                      />
                    </div>
                  </button>
                ))}
              </div>
            </article>
          </section>

          {/* Row 2: Recent Issues Table + Outstanding Issues Queue */}
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* 4. Recent Issues Table */}
            <div className="xl:col-span-8 bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-outline-variant flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-title text-base font-semibold text-on-surface">{t("Recent Issues")}</h2>
                <div className="flex items-center gap-2">
                  <div className="relative w-56">
                    <Search
                      className="w-4 h-4 text-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={tableSearch}
                      onChange={(e) => {
                        setTableSearch(e.target.value);
                        setPage(1);
                      }}
                      placeholder={t("Filter issues...")}
                      aria-label={t("Filter recent issues")}
                      className="w-full rounded border border-outline-variant bg-surface-container-lowest pl-9 pr-3 py-1.5 text-[13px] text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate({ screen: 'issues' })}
                    className="px-3 py-1.5 rounded border border-outline-variant text-xs font-semibold text-on-surface hover:bg-surface-container-low whitespace-nowrap"
                  >
                    {t("View All")}
                  </button>
                </div>
              </div>

              {pagedItems.length === 0 ? (
                <div className="p-8 text-center flex flex-col items-center gap-1.5">
                  <SearchX className="w-7 h-7 text-outline" aria-hidden="true" />
                  <span className="font-title text-[15px] font-semibold text-on-surface">
                    {t("No matching issues")}
                  </span>
                  <span className="text-[13px] text-on-surface-variant">
                    {t("Clear the search or status filter to view all recent issues.")}
                  </span>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-surface border-b border-outline-variant">
                      <tr>
                        <th scope="col" className="px-3 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                          {t("Issue ID")}
                        </th>
                        <th scope="col" className="px-3 py-3 text-xs font-semibold text-on-surface-variant">
                          {t("Title")}
                        </th>
                        <th scope="col" className="px-3 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                          {t("Project / Site")}
                        </th>
                        <th scope="col" className="px-3 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                          {t("Location")}
                        </th>
                        <th scope="col" className="px-3 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                          {t("Severity")}
                        </th>
                        <th scope="col" className="px-3 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                          {t("Assigned")}
                        </th>
                        <th scope="col" className="px-3 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                          {t("Status")}
                        </th>
                        <th scope="col" className="px-3 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                          {t("Created")}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {pagedItems.map((item) => {
                        const proj = state.projects.find((p) => p.id === item.projectId);
                        const site = state.sites.find((s) => s.id === item.siteId);
                        return (
                          <tr
                            key={item.id}
                            onClick={() => navigate({ screen: 'issue-details', issueId: item.id })}
                            className="hover:bg-surface-container-low/50 transition-colors cursor-pointer"
                          >
                            <td className="px-3 py-3 font-mono text-xs text-primary tabular-nums whitespace-nowrap">
                              {item.code}
                            </td>
                            <td className="px-3 py-3 text-[13px] text-on-surface font-medium">
                              {t(item.title)}
                            </td>
                            <td className="px-3 py-3 text-[13px] text-on-surface-variant whitespace-nowrap">
                              {proj?.code || t('PRJ')}
                            </td>
                            <td className="px-3 py-3 text-[13px] text-on-surface-variant whitespace-nowrap">
                              {site?.name.split('—')[0].trim()} · {item.floorName}
                            </td>
                            <td className="px-3 py-3 whitespace-nowrap">
                              <SeverityText severity={item.severity} />
                            </td>
                            <td className="px-3 py-3 text-[13px] text-on-surface whitespace-nowrap">
                              {item.assignedTo}
                            </td>
                            <td className="px-3 py-3 whitespace-nowrap">
                              <StatusBadge status={item.status} compact />
                            </td>
                            <td className="px-3 py-3 font-mono text-xs text-on-surface-variant tabular-nums whitespace-nowrap">
                              {item.createdDisplay}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              <nav
                aria-label={t("Pagination")}
                className="px-6 py-3 border-t border-outline-variant bg-surface-container-lowest flex items-center justify-between gap-4"
              >
                <span className="text-[13px] text-on-surface-variant tabular-nums">
                  {t("Showing")} {tableItems.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–
                  {Math.min(safePage * pageSize, tableItems.length)} {t("of")} {tableItems.length} {t("issues")}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="px-2.5 py-1 rounded border border-outline-variant text-xs font-semibold text-on-surface bg-surface hover:bg-surface-container-low disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {t("Previous")}
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => (
                    <button
                      key={pNum}
                      type="button"
                      onClick={() => setPage(pNum)}
                      className={`px-2.5 py-1 rounded font-mono text-xs ${
                        pNum === safePage
                          ? 'bg-primary text-on-primary'
                          : 'border border-outline-variant text-on-surface hover:bg-surface-container-low'
                      }`}
                    >
                      {pNum}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="px-2.5 py-1 rounded border border-outline-variant text-xs font-semibold text-on-surface hover:bg-surface-container-low disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {t("Next")}
                  </button>
                </div>
              </nav>
            </div>

            {/* 5. Outstanding Issues (Attention Queue) */}
            <article className="xl:col-span-4 bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
              <header className="flex items-center justify-between">
                <h2 className="font-title text-base font-semibold text-on-surface">
                  {t("Outstanding Issues")}
                </h2>
                <span className="text-xs font-semibold text-error">{t("Action Needed")}</span>
              </header>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveStatusFilter('Pending Review');
                    setPage(1);
                  }}
                  className="w-full text-left p-3 rounded border border-outline-variant bg-surface/50 hover:border-primary transition-colors flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5">
                    <Hourglass className="w-5 h-5 text-info shrink-0" aria-hidden="true" />
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-on-surface">{t("Pending Review")}</span>
                      <span className="text-[13px] text-on-surface-variant">
                        {metrics.criticalPending} {t("critical items awaiting triage")}
                      </span>
                    </div>
                  </div>
                  <span className="font-mono text-[13px] font-medium text-info tabular-nums">
                    {metrics.pendingReview}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setTableSearch('Unassigned');
                    setActiveStatusFilter('all');
                    setPage(1);
                  }}
                  className="w-full text-left p-3 rounded border border-outline-variant bg-surface/50 hover:border-primary transition-colors flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5">
                    <UserX className="w-5 h-5 text-assigned shrink-0" aria-hidden="true" />
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-on-surface">{t("Unassigned Issues")}</span>
                      <span className="text-[13px] text-on-surface-variant">
                        {t("Needs site engineer owner")}
                      </span>
                    </div>
                  </div>
                  <span className="font-mono text-[13px] font-medium text-assigned tabular-nums">
                    {metrics.unassigned}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate({ screen: 'ncr' })}
                  className="w-full text-left p-3 rounded border border-outline-variant bg-surface/50 hover:border-primary transition-colors flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5">
                    <Clock className="w-5 h-5 text-secondary shrink-0" aria-hidden="true" />
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-on-surface">
                        {t("Overdue Corrective Actions")}
                      </span>
                      <span className="text-[13px] text-on-surface-variant">
                        {t("Past target closure date")}
                      </span>
                    </div>
                  </div>
                  <span className="font-mono text-[13px] font-medium text-secondary tabular-nums">
                    {metrics.overdueNcrCount}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveStatusFilter('Reopened');
                    setPage(1);
                  }}
                  className="w-full text-left p-3 rounded border border-outline-variant bg-error-container/30 hover:border-error transition-colors flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5">
                    <RotateCcw className="w-5 h-5 text-error shrink-0" aria-hidden="true" />
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-on-surface">{t("Reopened Issues")}</span>
                      <span className="text-[13px] text-on-surface-variant">
                        {t("Failed verification re-check")}
                      </span>
                    </div>
                  </div>
                  <span className="font-mono text-[13px] font-medium text-error tabular-nums">
                    {metrics.reopenedCount}
                  </span>
                </button>
              </div>
            </article>
          </section>
        </div>
      )}
    </QualityLayout>
  );
}
