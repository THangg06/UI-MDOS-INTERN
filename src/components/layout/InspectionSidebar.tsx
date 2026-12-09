import type { AppRoute } from '@/types/inspection';

import { useLanguage } from '@/features/quality/i18n';
interface SidebarProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  issueCount: number;
  ncrCount: number;
  evidenceCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function isRouteGroup(activeRoute: AppRoute, group: 'ncr' | 'evidence' | 'ai-ppe'): boolean {
  if (group === 'ncr') {
    return (
      activeRoute === 'ncr' ||
      activeRoute === 'ncr-assign' ||
      activeRoute === 'ncr-resolve' ||
      activeRoute === 'ncr-verify'
    );
  }
  if (group === 'evidence') {
    return (
      activeRoute === 'evidence' ||
      activeRoute === 'evidence-preview' ||
      activeRoute === 'evidence-upload'
    );
  }
  return (
    activeRoute === 'ai-ppe' ||
    activeRoute === 'ai-ppe-visualization' ||
    activeRoute === 'ai-ppe-review'
  );
}

export function InspectionSidebar({
  activeRoute,
  onNavigate,
  issueCount,
  ncrCount,
  evidenceCount,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const { t } = useLanguage();
  const handleSelect = (route: AppRoute) => {
    onNavigate(route);
    onCloseMobile();
  };

  const navContent = (
    <>
      <div className="h-16 px-gutter-lg flex items-center justify-between gap-gutter-sm border-b border-primary-container shrink-0">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-gutter-sm text-left focus-visible:outline-2 focus-visible:outline-on-primary rounded"
        >
          <div className="w-8 h-8 rounded bg-secondary text-on-secondary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {t("engineering")}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-title-lg text-on-primary tracking-tight whitespace-nowrap">
              {t("CQMS")}
            </span>
            <span className="font-label text-label-sm text-on-primary-container whitespace-nowrap">
              {t("Enterprise Quality")}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label={t("Close navigation menu")}
          className="lg:hidden p-1.5 rounded text-on-primary-container hover:bg-primary-container hover:text-on-primary"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            {t("close")}
          </span>
        </button>
      </div>

      <nav className="flex-1 px-3 py-gutter-md flex flex-col gap-1 overflow-y-auto">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          aria-current={activeRoute === 'dashboard' ? 'page' : undefined}
          className={`w-full flex items-center gap-gutter-sm px-3 py-2.5 rounded font-label text-label-lg transition-colors duration-120 text-left ${
            activeRoute === 'dashboard'
              ? 'bg-primary-container text-on-primary'
              : 'text-on-primary-container hover:bg-primary-container/60 hover:text-on-primary'
          }`}
        >
          <span
            className={`material-symbols-outlined text-[20px] ${
              activeRoute === 'dashboard' ? 'text-secondary' : ''
            }`}
            aria-hidden="true"
          >
            {t("dashboard")}
          </span>
          <span className="whitespace-nowrap">{t("Dashboard")}</span>
        </button>

        <button
          type="button"
          onClick={() => handleSelect('projects')}
          aria-current={activeRoute === 'projects' ? 'page' : undefined}
          className={`w-full flex items-center gap-gutter-sm px-3 py-2.5 rounded font-label text-label-lg transition-colors duration-120 text-left ${
            activeRoute === 'projects'
              ? 'bg-primary-container text-on-primary'
              : 'text-on-primary-container hover:bg-primary-container/60 hover:text-on-primary'
          }`}
        >
          <span
            className={`material-symbols-outlined text-[20px] ${
              activeRoute === 'projects' ? 'text-secondary' : ''
            }`}
            aria-hidden="true"
          >
            {t("apartment")}
          </span>
          <span className="whitespace-nowrap">{t("Projects & Sites")}</span>
        </button>

        <button
          type="button"
          onClick={() => handleSelect('issues')}
          aria-current={activeRoute === 'issues' ? 'page' : undefined}
          className={`w-full flex items-center justify-between gap-gutter-sm px-3 py-2.5 rounded font-label text-label-lg transition-colors duration-120 text-left ${
            activeRoute === 'issues'
              ? 'bg-primary-container text-on-primary'
              : 'text-on-primary-container hover:bg-primary-container/60 hover:text-on-primary'
          }`}
        >
          <span className="flex items-center gap-gutter-sm min-w-0">
            <span
              className={`material-symbols-outlined text-[20px] ${
                activeRoute === 'issues' ? 'text-secondary' : ''
              }`}
              aria-hidden="true"
            >
              {t("report_problem")}
            </span>
            <span className="whitespace-nowrap truncate">{t("Issues / Incidents")}</span>
          </span>
          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-primary text-on-primary-container font-mono text-mono-sm tabular-nums shrink-0">
            {issueCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleSelect('ncr')}
          aria-current={isRouteGroup(activeRoute, 'ncr') ? 'page' : undefined}
          className={`w-full flex items-center justify-between gap-gutter-sm px-3 py-2.5 rounded font-label text-label-lg transition-colors duration-120 text-left ${
            isRouteGroup(activeRoute, 'ncr')
              ? 'bg-primary-container text-on-primary'
              : 'text-on-primary-container hover:bg-primary-container/60 hover:text-on-primary'
          }`}
        >
          <span className="flex items-center gap-gutter-sm min-w-0">
            <span
              className={`material-symbols-outlined text-[20px] ${
                isRouteGroup(activeRoute, 'ncr') ? 'text-secondary' : ''
              }`}
              aria-hidden="true"
            >
              {t("assignment_late")}
            </span>
            <span className="whitespace-nowrap truncate">{t("NCR Management")}</span>
          </span>
          <span className="inline-flex items-center justify-center min-w-6 h-6 px-1.5 rounded-full bg-secondary text-on-secondary font-mono text-mono-sm tabular-nums shrink-0">
            {ncrCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleSelect('evidence')}
          aria-current={isRouteGroup(activeRoute, 'evidence') ? 'page' : undefined}
          className={`w-full flex items-center justify-between gap-gutter-sm px-3 py-2.5 rounded font-label text-label-lg transition-colors duration-120 text-left ${
            isRouteGroup(activeRoute, 'evidence')
              ? 'bg-primary-container text-on-primary'
              : 'text-on-primary-container hover:bg-primary-container/60 hover:text-on-primary'
          }`}
        >
          <span className="flex items-center gap-gutter-sm min-w-0">
            <span
              className={`material-symbols-outlined text-[20px] ${
                isRouteGroup(activeRoute, 'evidence') ? 'text-secondary' : ''
              }`}
              aria-hidden="true"
            >
              {t("photo_library")}
            </span>
            <span className="whitespace-nowrap">{t("Evidence")}</span>
          </span>
          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-primary text-on-primary-container font-mono text-mono-sm tabular-nums shrink-0">
            {evidenceCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleSelect('ai-ppe')}
          aria-current={isRouteGroup(activeRoute, 'ai-ppe') ? 'page' : undefined}
          className={`w-full flex items-center justify-between gap-gutter-sm px-3 py-2.5 rounded font-label text-label-lg transition-colors duration-120 text-left ${
            isRouteGroup(activeRoute, 'ai-ppe')
              ? 'bg-primary-container text-on-primary'
              : 'text-on-primary-container hover:bg-primary-container/60 hover:text-on-primary'
          }`}
        >
          <span className="flex items-center gap-gutter-sm min-w-0">
            <span
              className={`material-symbols-outlined text-[20px] ${
                isRouteGroup(activeRoute, 'ai-ppe') ? 'text-secondary' : ''
              }`}
              aria-hidden="true"
            >
              {isRouteGroup(activeRoute, 'ai-ppe') ? t('visibility') : t('videocam')}
            </span>
            <span className="whitespace-nowrap">{t("AI Vision PPE")}</span>
          </span>
          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-primary text-on-primary-container font-mono text-mono-sm shrink-0">
            {t("Image")}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleSelect('reports')}
          aria-current={activeRoute === 'reports' ? 'page' : undefined}
          className={`w-full flex items-center gap-gutter-sm px-3 py-2.5 rounded font-label text-label-lg transition-colors duration-120 text-left ${
            activeRoute === 'reports'
              ? 'bg-primary-container text-on-primary'
              : 'text-on-primary-container hover:bg-primary-container/60 hover:text-on-primary'
          }`}
        >
          <span
            className={`material-symbols-outlined text-[20px] ${
              activeRoute === 'reports' ? 'text-secondary' : ''
            }`}
            aria-hidden="true"
          >
            {t("bar_chart")}
          </span>
          <span className="whitespace-nowrap">{t("Reports")}</span>
        </button>

        <div className="my-gutter-sm border-t border-primary-container" />

        <button
          type="button"
          onClick={() => handleSelect('users')}
          aria-current={activeRoute === 'users' ? 'page' : undefined}
          className={`w-full flex items-center gap-gutter-sm px-3 py-2.5 rounded font-label text-label-lg transition-colors duration-120 text-left ${
            activeRoute === 'users'
              ? 'bg-primary-container text-on-primary'
              : 'text-on-primary-container hover:bg-primary-container/60 hover:text-on-primary'
          }`}
        >
          <span
            className={`material-symbols-outlined text-[20px] ${
              activeRoute === 'users' ? 'text-secondary' : ''
            }`}
            aria-hidden="true"
          >
            {t("group")}
          </span>
          <span className="whitespace-nowrap">{t("User Management")}</span>
        </button>

        <button
          type="button"
          onClick={() => handleSelect('settings')}
          aria-current={activeRoute === 'settings' ? 'page' : undefined}
          className={`w-full flex items-center gap-gutter-sm px-3 py-2.5 rounded font-label text-label-lg transition-colors duration-120 text-left ${
            activeRoute === 'settings'
              ? 'bg-primary-container text-on-primary'
              : 'text-on-primary-container hover:bg-primary-container/60 hover:text-on-primary'
          }`}
        >
          <span
            className={`material-symbols-outlined text-[20px] ${
              activeRoute === 'settings' ? 'text-secondary' : ''
            }`}
            aria-hidden="true"
          >
            {t("settings")}
          </span>
          <span className="whitespace-nowrap">{t("Settings")}</span>
        </button>
      </nav>
    </>
  );

  return (
    <>
      <aside
        id="app-sidebar"
        aria-label={t("Primary Navigation")}
        className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 min-h-screen bg-primary text-on-primary border-r border-primary-container"
      >
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-scrim/50"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside
            aria-label={t("Mobile Navigation")}
            className="relative z-50 w-64 max-w-[80vw] min-h-screen bg-primary text-on-primary flex flex-col border-r border-primary-container shadow-xl"
          >
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
