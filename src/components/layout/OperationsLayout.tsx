import React, { useState } from 'react';
import { useOperations } from '@/features/operations/state/OperationsContext';
import { RouteId } from '@/types/operations';

import { LanguageSelect, useLanguage } from '@/features/quality/i18n';
interface NavItem {
  id: RouteId;
  label: string;
  icon: string;
  matchRoutes: RouteId[];
  badge?: number;
  badgeVariant?: 'neutral' | 'secondary';
}

interface BreadcrumbPart {
  label: string;
  route?: RouteId;
}

export function OperationsLayout({ children }: { children: React.ReactNode }) {
  const { t } = useLanguage();
  const {
    route,
    navigate,
    activeUser,
    editingUserId,
    users,
    totalIssueCount,
    openNcrCount,
    assistantOpen,
    setAssistantOpen,
  } = useOperations();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const primaryNav: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', matchRoutes: ['dashboard'] },
    { id: 'projects', label: 'Projects & Sites', icon: 'apartment', matchRoutes: ['projects'] },
    {
      id: 'issues',
      label: 'Issues / Incidents',
      icon: 'report_problem',
      matchRoutes: ['issues', 'create-issue', 'ai-form-assistant'],
      badge: totalIssueCount,
      badgeVariant: 'neutral',
    },
    {
      id: 'ncr',
      label: 'NCR Management',
      icon: 'assignment_late',
      matchRoutes: ['ncr'],
      badge: openNcrCount,
      badgeVariant: 'secondary',
    },
    { id: 'evidence', label: 'Evidence', icon: 'photo_library', matchRoutes: ['evidence'] },
    { id: 'ai-ppe', label: 'AI Vision PPE', icon: 'visibility', matchRoutes: ['ai-ppe'] },
    {
      id: 'workspace',
      label: 'Task Workspace',
      icon: 'auto_awesome_mosaic',
      matchRoutes: ['workspace'],
    },
    { id: 'reports', label: 'Reports', icon: 'bar_chart', matchRoutes: ['reports'] },
  ];

  const adminNav: NavItem[] = [
    {
      id: 'users',
      label: 'User Management',
      icon: 'group',
      matchRoutes: ['users', 'user-form', 'roles'],
    },
    { id: 'settings', label: 'Settings', icon: 'settings', matchRoutes: ['settings'] },
  ];

  const editingUser = editingUserId ? users.find((u) => u.id === editingUserId) : null;

  const getBreadcrumbs = (): BreadcrumbPart[] => {
    switch (route) {
      case 'dashboard':
        return [{ label: 'CQMS', route: 'dashboard' }, { label: 'Executive Dashboard' }];
      case 'projects':
        return [{ label: 'CQMS', route: 'dashboard' }, { label: 'Projects & Sites' }];
      case 'issues':
        return [{ label: 'CQMS', route: 'dashboard' }, { label: 'Issues & Incidents' }];
      case 'create-issue':
        return [
          { label: 'Issues & Incidents', route: 'issues' },
          { label: 'Create Issue' },
        ];
      case 'ai-form-assistant':
        return [
          { label: 'Issues & Incidents', route: 'issues' },
          { label: 'Create Issue', route: 'create-issue' },
          { label: 'AI Form Assistant' },
        ];
      case 'ncr':
        return [
          { label: 'NCR Management', route: 'ncr' },
          { label: 'Tower S10 · Active Context' },
        ];
      case 'evidence':
        return [{ label: 'CQMS', route: 'dashboard' }, { label: 'Evidence Gallery' }];
      case 'ai-ppe':
        return [
          { label: 'AI PPE Inspection', route: 'ai-ppe' },
          { label: 'Human Review & Incident' },
        ];
      case 'workspace':
        return [
          { label: 'CQMS', route: 'dashboard' },
          { label: 'Contextual Task Workspace' },
        ];
      case 'reports':
        return [
          { label: 'CQMS', route: 'dashboard' },
          { label: 'Reports & Analytics' },
        ];
      case 'users':
        return [
          { label: 'CQMS', route: 'dashboard' },
          { label: 'User Management' },
        ];
      case 'user-form':
        return [
          { label: 'User Management', route: 'users' },
          { label: editingUser ? `Edit User · ${editingUser.fullName}` : 'Create New User' },
        ];
      case 'roles':
        return [
          { label: 'User Management', route: 'users' },
          { label: 'Role Management' },
        ];
      case 'settings':
        return [{ label: 'CQMS', route: 'dashboard' }, { label: 'System & Access Settings' }];
      default:
        return [{ label: 'CQMS', route: 'dashboard' }];
    }
  };

  const handleNavClick = (id: RouteId) => {
    navigate(id);
    setMobileMenuOpen(false);
  };

  const renderNavItem = (item: NavItem) => {
    const active = item.matchRoutes.includes(route);
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleNavClick(item.id)}
        aria-current={active ? 'page' : undefined}
        className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded font-label text-[14px] leading-[20px] font-medium transition-colors duration-150 text-left ${
          active
            ? 'bg-primary-container text-on-primary'
            : 'text-on-primary-container hover:bg-primary-container/60 hover:text-on-primary'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          <span
            className={`material-symbols-outlined text-[20px] shrink-0 ${
              active ? 'text-secondary' : ''
            }`}
            aria-hidden="true"
          >
            {item.icon}
          </span>
          <span className="truncate whitespace-nowrap">{t(item.label)}</span>
        </span>
        {typeof item.badge === 'number' && (
          <span
            className={`inline-flex items-center justify-center font-mono text-[12px] leading-[16px] font-medium tabular-nums shrink-0 ${
              item.badgeVariant === 'secondary'
                ? 'min-w-6 h-6 px-1.5 rounded-full bg-secondary text-on-secondary'
                : 'px-2 py-0.5 rounded-full bg-primary text-on-primary-container'
            }`}
          >
            {item.badge}
          </span>
        )}
      </button>
    );
  };

  const breadcrumbs = getBreadcrumbs();

  return (
    <div className="min-h-screen flex bg-surface text-on-surface">
      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-on-surface/50"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside
            aria-label={t("Mobile Navigation")}
            className="relative z-50 w-64 max-w-[80vw] bg-primary text-on-primary flex flex-col min-h-screen border-r border-primary-container"
          >
            <div className="h-16 px-6 flex items-center justify-between border-b border-primary-container">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded bg-secondary text-on-secondary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {t("engineering")}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-headline text-[16px] font-semibold text-on-primary tracking-tight">
                    {t("CQMS")}
                  </span>
                  <span className="font-label text-[11px] text-on-primary-container">
                    {t("Enterprise Quality")}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label={t("Close navigation menu")}
                className="p-1.5 rounded text-on-primary-container hover:bg-primary-container"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  {t("close")}
                </span>
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 flex flex-col gap-1 overflow-y-auto">
              {primaryNav.map(renderNavItem)}
              <div className="my-2 border-t border-primary-container" />
              {adminNav.map(renderNavItem)}
            </nav>
          </aside>
        </div>
      )}

      {/* Persistent Left OperationsPage Shell Sidebar */}
      <aside
        id="app-sidebar"
        aria-label={t("Primary Navigation")}
        className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 min-h-screen bg-primary text-on-primary border-r border-primary-container"
      >
        <div className="h-16 px-6 flex items-center gap-2 border-b border-primary-container">
          <button
            type="button"
            onClick={() => handleNavClick('dashboard')}
            className="flex items-center gap-2 text-left focus:outline-none"
          >
            <div className="w-8 h-8 rounded bg-secondary text-on-secondary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {t("engineering")}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-[16px] leading-[24px] font-semibold text-on-primary tracking-tight">
                {t("CQMS")}
              </span>
              <span className="font-label text-[11px] leading-[16px] font-medium text-on-primary-container">
                {t("Enterprise Quality")}
              </span>
            </div>
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
          {primaryNav.map(renderNavItem)}
          <div className="my-2 border-t border-primary-container" />
          {adminNav.map(renderNavItem)}
        </nav>
      </aside>

      {/* Main Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 h-16 bg-surface-container-lowest border-b border-outline-variant px-4 lg:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={t("Open navigation menu")}
              className="lg:hidden p-1.5 rounded border border-outline-variant text-on-surface hover:bg-surface"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {t("menu")}
              </span>
            </button>

            <nav aria-label={t("Breadcrumb")} className="flex items-center gap-1.5 text-on-surface-variant min-w-0">
              {breadcrumbs.map((part, idx) => {
                const isLast = idx === breadcrumbs.length - 1;
                return (
                  <React.Fragment key={`${part.label}-${idx}`}>
                    {idx > 0 && (
                      <span
                        className="material-symbols-outlined text-[16px] text-outline shrink-0"
                        aria-hidden="true"
                      >
                        {t("chevron_right")}
                      </span>
                    )}
                    {part.route && !isLast ? (
                      <button
                        type="button"
                        onClick={() => navigate(part.route!)}
                        className="font-body text-[13px] leading-[18px] hover:text-primary whitespace-nowrap shrink-0"
                      >
                        {t(part.label)}
                      </button>
                    ) : (
                      <span
                        className={`truncate ${
                          isLast
                            ? 'font-label text-[14px] leading-[20px] font-medium text-on-surface'
                            : 'font-body text-[13px] leading-[18px]'
                        }`}
                      >
                        {t(part.label)}
                      </span>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {route === 'workspace' && (
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary-90/50 text-primary font-label text-[11px] font-medium whitespace-nowrap">
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  {t("verified_user")}
                </span>
                {t("Approved Components Only")}
              </span>
            )}

            {route === 'ncr' && (
              <button
                type="button"
                aria-pressed={assistantOpen}
                onClick={() => setAssistantOpen(!assistantOpen)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded font-label text-[11px] font-medium whitespace-nowrap transition-colors ${
                  assistantOpen
                    ? 'bg-primary text-on-primary'
                    : 'border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  {t("auto_awesome")}
                </span>
                <span>{assistantOpen ? t('Assistant Open') : t('Open Assistant')}</span>
              </button>
            )}

            <LanguageSelect />

            <button
              type="button"
              onClick={() => navigate('settings')}
              title={t("Switch active user or view access scope")}
              className="flex items-center gap-2 rounded-full pr-1 hover:bg-surface transition-colors"
            >
              <span className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-label text-[12px] font-semibold">
                {activeUser.initials}
              </span>
              <span className="hidden md:inline font-label text-[12px] font-semibold text-on-surface whitespace-nowrap">
                {activeUser.fullName}
              </span>
            </button>
          </div>
        </header>

        {/* Page Body */}
        {children}
      </div>
    </div>
  );
}
