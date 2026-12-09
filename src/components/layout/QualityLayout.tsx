import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Bell,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  HardHat,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  Users,
  Video,
  X,
} from 'lucide-react';
import { useQuality } from '@/features/quality/state/QualityContext';
import { ScreenName } from '@/types/quality';
import { LanguageSelect, useLanguage } from '@/features/quality/i18n';
import { ROLE_UI, canViewScreen } from '@/features/quality/roleUi';

interface BreadcrumbItem {
  label: string;
  onClick?: () => void;
}

interface AppShellProps {
  activeNav: ScreenName;
  breadcrumbs: BreadcrumbItem[];
  contextBadge?: string;
  contextIcon?: 'location' | 'apartment' | 'ncr';
  children: React.ReactNode;
}

export function QualityLayout({
  activeNav,
  breadcrumbs,
  contextBadge,
  contextIcon = 'location',
  children,
}: AppShellProps) {
  const {
    state,
    currentUser,
    navigate,
    logout,
    toast,
    dismissToast,
    markNotificationRead,
    markAllNotificationsRead,
    resetDemoData,
  } = useQuality();

  const { t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState('');

  const issueCount = state.issues.length;
  const activeNcrCount = state.ncrs.filter(
    (n) => n.status !== 'Verified / Closed' && n.status !== 'Rejected / False Positive'
  ).length;
  const unreadCount = state.notifications.filter((n) => n.unread).length;

  const searchResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (!q) return [];
    const results: Array<{ id: string; code: string; title: string; kind: string; onClick: () => void }> = [];

    state.issues.forEach((i) => {
      if (i.code.toLowerCase().includes(q) || i.title.toLowerCase().includes(q)) {
        results.push({
          id: i.id,
          code: i.code,
          title: i.title,
          kind: 'Issue',
          onClick: () => {
            setGlobalQuery('');
            navigate({ screen: 'issue-details', issueId: i.id });
          },
        });
      }
    });

    state.ncrs.forEach((n) => {
      if (n.code.toLowerCase().includes(q) || n.title.toLowerCase().includes(q)) {
        results.push({
          id: n.id,
          code: n.code,
          title: n.title,
          kind: 'NCR',
          onClick: () => {
            setGlobalQuery('');
            navigate({ screen: 'ncr-detail', ncrId: n.id });
          },
        });
      }
    });

    state.projects.forEach((p) => {
      if (p.code.toLowerCase().includes(q) || p.name.toLowerCase().includes(q)) {
        results.push({
          id: p.id,
          code: p.code,
          title: p.name,
          kind: 'Project',
          onClick: () => {
            setGlobalQuery('');
            navigate({ screen: 'project-details', projectId: p.id });
          },
        });
      }
    });

    state.sites.forEach((s) => {
      if (s.code.toLowerCase().includes(q) || s.name.toLowerCase().includes(q)) {
        results.push({
          id: s.id,
          code: s.code,
          title: s.name,
          kind: 'Site',
          onClick: () => {
            setGlobalQuery('');
            navigate({ screen: 'site-details', projectId: s.projectId, siteId: s.id });
          },
        });
      }
    });

    return results.slice(0, 7);
  }, [globalQuery, state.issues, state.ncrs, state.projects, state.sites, navigate]);

  const isNavActive = (key: ScreenName) => {
    if (key === 'projects') {
      return (
        activeNav === 'projects' ||
        activeNav === 'project-details' ||
        activeNav === 'sites' ||
        activeNav === 'site-details'
      );
    }
    if (key === 'issues') {
      return activeNav === 'issues' || activeNav === 'create-issue' || activeNav === 'issue-details';
    }
    if (key === 'ncr') {
      return activeNav === 'ncr' || activeNav === 'ncr-detail' || activeNav === 'review-ncr';
    }
    return activeNav === key;
  };

  const navItems: Array<{
    key: ScreenName;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
    accentBadge?: boolean;
  }> = [
    { key: 'dashboard', label: currentUser.role === 'Director' ? 'Dashboard' : 'My Workspace', icon: LayoutDashboard },
    { key: 'work-queue', label: 'Tasks & Drafts', icon: ClipboardList },
    { key: 'projects', label: 'Projects & Sites', icon: Building2 },
    { key: 'issues', label: ROLE_UI[currentUser.role].issueLabel, icon: AlertTriangle, count: issueCount },
    { key: 'ncr', label: ROLE_UI[currentUser.role].ncrLabel, icon: ClipboardList, count: activeNcrCount, accentBadge: true },
    { key: 'ai-ppe', label: 'AI Vision PPE', icon: Video },
    { key: 'reports', label: 'Reports', icon: BarChart3 },
  ];

  const adminItems: Array<{
    key: ScreenName;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { key: 'users', label: 'User Management', icon: Users },
    { key: 'settings', label: 'Settings', icon: Settings },
  ];

  const renderNavLinks = (closeOnPick: boolean) => (
    <>
      {navItems.filter((item) => canViewScreen(currentUser.role, item.key)).map((item) => {
        const active = isNavActive(item.key);
        const Icon = item.icon;
        return (
          <button
            key={item.key}
            type="button"
            aria-current={active ? 'page' : undefined}
            onClick={() => {
              navigate({ screen: item.key });
              if (closeOnPick) setMobileMenuOpen(false);
            }}
            className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded text-sm font-medium transition-colors duration-120 whitespace-nowrap shrink-0 ${
              active
                ? 'bg-primary-container text-on-primary'
                : 'text-on-primary-container hover:bg-primary-container/60 hover:text-on-primary'
            }`}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Icon
                className={`w-[18px] h-[18px] shrink-0 ${active ? 'text-secondary' : ''}`}
                aria-hidden="true"
              />
              <span className="truncate">{t(item.label)}</span>
            </span>
            {typeof item.count === 'number' && (
              <span
                className={`inline-flex items-center justify-center min-w-6 h-5 px-1.5 rounded text-xs font-mono tabular-nums ${
                  item.accentBadge
                    ? 'bg-secondary text-on-secondary'
                    : 'bg-primary text-on-primary-container'
                }`}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}

      <div className="my-2 border-t border-primary-container" />

      {adminItems.filter((item) => canViewScreen(currentUser.role, item.key)).map((item) => {
        const active = isNavActive(item.key);
        const Icon = item.icon;
        return (
          <button
            key={item.key}
            type="button"
            aria-current={active ? 'page' : undefined}
            onClick={() => {
              navigate({ screen: item.key });
              if (closeOnPick) setMobileMenuOpen(false);
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded text-sm font-medium transition-colors duration-120 whitespace-nowrap shrink-0 ${
              active
                ? 'bg-primary-container text-on-primary'
                : 'text-on-primary-container hover:bg-primary-container/60 hover:text-on-primary'
            }`}
          >
            <Icon
              className={`w-[18px] h-[18px] shrink-0 ${active ? 'text-secondary' : ''}`}
              aria-hidden="true"
            />
            <span>{t(item.label)}</span>
          </button>
        );
      })}
    </>
  );

  return (
    <div className="min-h-screen flex bg-surface">
      {/* Persistent Left Sidebar (Desktop) */}
      <aside
        aria-label={t("Primary Navigation")}
        className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 min-h-screen bg-primary text-on-primary border-r border-primary-container"
      >
        <button
          type="button"
          onClick={() => navigate({ screen: 'dashboard' })}
          className="h-16 px-6 flex items-center gap-2.5 border-b border-primary-container text-left hover:bg-primary-container/40 transition-colors"
        >
          <div className="w-8 h-8 rounded bg-secondary text-on-secondary flex items-center justify-center shrink-0">
            <HardHat className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-headline text-base font-semibold text-on-primary tracking-tight whitespace-nowrap">
              {t("CQMS")}
            </span>
            <span className="text-[11px] font-medium text-on-primary-container whitespace-nowrap">
              {t("Enterprise Quality")}
            </span>
          </div>
        </button>

        <nav className="flex-1 px-3 py-4 flex flex-col gap-1">{renderNavLinks(false)}</nav>

        <div className="p-4 border-t border-primary-container flex items-center gap-2.5">
          <ShieldCheck className="w-[18px] h-[18px] text-success-container shrink-0" aria-hidden="true" />
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-semibold text-on-primary whitespace-nowrap">
              {t("ISO 9001 & OSHA")}
            </span>
            <span className="text-xs text-on-primary-container whitespace-nowrap">
              {state.settings.isoAuditMode ? t('Audit Mode Active') : t('Standard Mode')}
            </span>
          </div>
        </div>
      </aside>

      {/* Main Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky Top Navigation Bar */}
        <header className="sticky top-0 z-20 h-16 bg-surface-container-lowest border-b border-outline-variant px-4 lg:px-6 flex items-center justify-between gap-4">
          {/* Left: Mobile Menu + Breadcrumb + Site Context */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={t("Open navigation menu")}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded text-on-surface hover:bg-surface-container-low shrink-0"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            <nav aria-label={t("Breadcrumb")} className="hidden sm:flex items-center gap-1.5 text-on-surface-variant min-w-0">
              {breadcrumbs.map((bc, idx) => {
                const isLast = idx === breadcrumbs.length - 1;
                return (
                  <React.Fragment key={`${t(bc.label)}-${idx}`}>
                    {idx > 0 && <ChevronRight className="w-4 h-4 text-outline shrink-0" aria-hidden="true" />}
                    {bc.onClick && !isLast ? (
                      <button
                        type="button"
                        onClick={bc.onClick}
                        className="text-[13px] hover:text-primary transition-colors whitespace-nowrap shrink-0"
                      >
                        {t(bc.label)}
                      </button>
                    ) : (
                      <span
                        className={`whitespace-nowrap ${
                          isLast ? 'text-sm font-medium text-on-surface truncate max-w-[240px]' : 'text-[13px] shrink-0'
                        }`}
                      >
                        {t(bc.label)}
                      </span>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>

            {contextBadge && (
              <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface border border-outline-variant shrink-0">
                {contextIcon === 'apartment' ? (
                  <Building2 className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                ) : contextIcon === 'ncr' ? (
                  <ClipboardList className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                ) : (
                  <MapPin className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                )}
                <span className="text-xs font-semibold text-on-surface whitespace-nowrap">{contextBadge}</span>
              </div>
            )}
          </div>

          {/* Right: Global Search, Notifications, User Profile */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <LanguageSelect />
            <div className="relative hidden sm:block w-48 lg:w-64">
              <Search
                className="w-4 h-4 text-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={globalQuery}
                onChange={(e) => setGlobalQuery(e.target.value)}
                placeholder={t("Search issues, NCRs, sites...")}
                aria-label={t("Global search")}
                className="w-full rounded border border-outline-variant bg-surface pl-9 pr-3 py-1.5 text-[13px] text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
              {globalQuery.trim() && (
                <div className="absolute right-0 mt-1.5 w-80 bg-surface-container-lowest border border-outline-variant rounded-md shadow-lg z-40 overflow-hidden">
                  {searchResults.length === 0 ? (
                    <div className="p-3 text-xs text-on-surface-variant">
                      {t("No matching issues, NCRs, projects, or sites.")}
                    </div>
                  ) : (
                    <div className="divide-y divide-outline-variant max-h-72 overflow-y-auto">
                      {searchResults.map((res) => (
                        <button
                          key={res.id}
                          type="button"
                          onClick={res.onClick}
                          className="w-full text-left px-3 py-2.5 hover:bg-surface-container-low flex items-start justify-between gap-2 transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="font-mono text-xs text-primary">{res.code}</div>
                            <div className="text-[13px] text-on-surface truncate">{t(res.title)}</div>
                          </div>
                          <span className="text-[11px] font-semibold text-on-surface-variant shrink-0">
                            {t(res.kind)}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileOpen(false);
                }}
                aria-label={`Notifications: ${unreadCount} unread alerts`}
                className="relative inline-flex items-center justify-center w-9 h-9 rounded text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-colors"
              >
                <Bell className="w-5 h-5" aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-4 h-4 px-1 rounded bg-secondary text-on-secondary text-[10px] font-mono tabular-nums flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-1.5 w-80 bg-surface-container-lowest border border-outline-variant rounded-md shadow-lg z-40 overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-outline-variant flex items-center justify-between">
                    <span className="text-xs font-semibold text-on-surface">
                      {t("Alerts (")}{unreadCount} {t("unread)")}
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-xs font-medium text-primary hover:underline"
                      >
                        {t("Mark all read")}
                      </button>
                    )}
                  </div>
                  <div className="divide-y divide-outline-variant max-h-80 overflow-y-auto">
                    {state.notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(n.id);
                          setNotifOpen(false);
                          navigate(n.targetScreen);
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-surface-container-low transition-colors ${
                          n.unread ? 'bg-surface-container-low/40' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs font-semibold text-on-surface">{t(n.title)}</span>
                          {n.unread && (
                            <span className="text-[11px] font-semibold text-secondary shrink-0">{t("New")}</span>
                          )}
                        </div>
                        <p className="text-xs text-on-surface-variant mt-0.5">{t(n.detail)}</p>
                        <span className="text-[11px] font-mono text-outline mt-1 block">{n.time}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="h-6 w-px bg-outline-variant hidden sm:block" />

            {/* User Profile Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                }}
                aria-label={`User profile menu for ${currentUser.name}`}
                className="flex items-center gap-2 pl-1 pr-2 py-1 rounded hover:bg-surface-container-low transition-colors"
              >
                <span className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center text-xs font-semibold shrink-0">
                  {currentUser.initials}
                </span>
                <span className="hidden md:flex flex-col items-start text-left">
                  <span className="text-xs font-semibold text-on-surface whitespace-nowrap">
                    {currentUser.name}
                  </span>
                  <span className="text-xs text-on-surface-variant whitespace-nowrap">
                    {t(currentUser.role)}
                  </span>
                </span>
                <ChevronDown className="w-4 h-4 text-on-surface-variant hidden md:inline-block" aria-hidden="true" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-1.5 w-60 bg-surface-container-lowest border border-outline-variant rounded-md shadow-lg z-40 py-1">
                  <div className="px-3.5 py-2 border-b border-outline-variant">
                    <div className="text-xs font-semibold text-on-surface">{currentUser.name}</div>
                    <div className="text-xs text-on-surface-variant truncate">{currentUser.email}</div>
                  </div>
                  {canViewScreen(currentUser.role, 'settings') && <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate({ screen: 'settings' });
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs font-medium text-on-surface hover:bg-surface-container-low flex items-center gap-2"
                  >
                    <Settings className="w-4 h-4 text-on-surface-variant" aria-hidden="true" />
                    <span>{t('Workspace Settings')}</span>
                  </button>}
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      if (window.confirm(t('Reset all demo records? This cannot be undone.'))) resetDemoData();
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs font-medium text-on-surface hover:bg-surface-container-low flex items-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4 text-on-surface-variant" aria-hidden="true" />
                    <span>{t("Reset Sample Data")}</span>
                  </button>
                  <div className="my-1 border-t border-outline-variant" />
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      logout();
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs font-semibold text-error hover:bg-error-container/40 flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" aria-hidden="true" />
                    <span>{t("Sign Out")}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 lg:p-6 max-w-[1440px] w-full mx-auto flex flex-col gap-6">
          {children}
        </main>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-scrim/50"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside
            aria-label={t("Mobile Navigation")}
            className="relative z-10 w-72 max-w-[85vw] h-full bg-primary text-on-primary flex flex-col border-r border-primary-container"
          >
            <header className="h-16 px-6 flex items-center justify-between border-b border-primary-container">
              <span className="font-headline text-base font-semibold text-on-primary">
                {t("CQMS Navigation")}
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label={t("Close navigation menu")}
                className="inline-flex items-center justify-center w-8 h-8 rounded text-on-primary-container hover:bg-primary-container"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </header>
            <nav className="p-3 flex-1 overflow-y-auto flex flex-col gap-1">
              {renderNavLinks(true)}
            </nav>
          </aside>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm bg-inverse-surface text-inverse-on-surface border border-primary-container rounded-md shadow-lg px-4 py-3 flex items-center gap-3"
        >
          <Check className="w-4 h-4 text-success-container shrink-0" aria-hidden="true" />
          <span className="text-[13px] font-medium flex-1">{t(toast.text)}</span>
          <button
            type="button"
            onClick={dismissToast}
            aria-label={t("Dismiss message")}
            className="text-inverse-on-surface/80 hover:text-inverse-on-surface"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
