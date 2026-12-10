import React, { useState } from 'react';
import {
  Bell,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ClipboardList,
  FilePlus2,
  FileText,
  HardHat,
  LayoutDashboard,
  ListChecks,
  LogOut,
  MapPin,
  Menu,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import { useQuality } from '@/features/quality/state/QualityContext';
import { ScreenName } from '@/types/quality';
import { LanguageSelect, useLanguage } from '@/features/quality/i18n';
import { RECORD_MENU_CHILDREN } from '@/features/quality/roleUi';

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

interface NavItem {
  key: ScreenName;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  count?: number;
  redBadge?: boolean;
  children?: NavItem[];
}

// Menu con "Ghi nhận lỗi" của Cán bộ kỹ thuật.
const RECORD_GROUP_KEY = 'record-group';

export function QualityLayout({
  activeNav,
  breadcrumbs,
  contextBadge,
  contextIcon = 'location',
  children,
}: AppShellProps) {
  const { state, currentUser, navigate, logout, toast, dismissToast, selectedProjectId, selectProject } =
    useQuality();
  const { t } = useLanguage();

  const isFieldRole = currentUser.role === 'Technical Officer';
  const canPickSite = currentUser.role === 'QA/QC Engineer' || currentUser.role === 'Site Manager';

  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [recordsOpen, setRecordsOpen] = useState(true);

  const selectedProject =
    state.projects.find((p) => p.id === selectedProjectId) || null;

  const buildMenu = (): NavItem[] => {
    switch (currentUser.role) {
      case 'Director':
        return [
          { key: 'overview', label: 'Overview', icon: LayoutDashboard },
          { key: 'sites', label: 'Site Management', icon: Building2 },
          { key: 'users-admin', label: 'User Management', icon: Users },
          { key: 'ncr-admin', label: 'NCR Management', icon: ClipboardList },
        ];
      case 'QA/QC Engineer':
        return [
          { key: 'ncr', label: 'NCR Management', icon: ClipboardList },
          { key: 'checklists', label: 'Checklist Management', icon: ListChecks },
        ];
      case 'Site Manager':
        return [
          { key: 'overview', label: 'Overview', icon: LayoutDashboard },
          { key: 'ncr-site', label: 'NCR Management', icon: ClipboardList },
        ];
      case 'Technical Officer':
        return [
          {
            key: RECORD_GROUP_KEY as ScreenName,
            label: 'Quality Records',
            icon: FilePlus2,
            children: [
              { key: 'create-issue', label: 'New Record', icon: FilePlus2 },
              { key: 'ppe-check', label: 'PPE Check', icon: HardHat },
              { key: 'my-records', label: 'My Records', icon: FileText },
            ],
          },
          { key: 'my-tasks', label: 'My Tasks', icon: ClipboardList },
        ];
    }
  };

  const menu = buildMenu();

  const isNavActive = (key: ScreenName) => {
    if (key === 'sites') return activeNav === 'sites' || activeNav === 'site-details';
    if (key === 'ncr')
      return (
        activeNav === 'ncr' ||
        activeNav === 'ncr-detail' ||
        activeNav === 'review-ncr' ||
        activeNav === 'issue-details'
      );
    if (RECORD_MENU_CHILDREN.includes(key)) return activeNav === key;
    return activeNav === key;
  };

  const go = (screen: ScreenName, closeOnPick: boolean) => {
    navigate({ screen });
    if (closeOnPick) setMobileMenuOpen(false);
  };

  const renderNavItem = (item: NavItem, closeOnPick: boolean): React.ReactNode => {
    const Icon = item.icon;
    if (item.children) {
      const groupActive = item.children.some((c) => c.key === activeNav);
      const open = recordsOpen || groupActive;
      return (
        <div key={item.key}>
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setRecordsOpen((v) => !v)}
            className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded text-sm font-medium transition-colors duration-120 whitespace-nowrap ${
              groupActive && collapsed ? 'bg-primary-container text-on-primary' : 'text-on-primary-container hover:bg-primary-container/60 hover:text-on-primary'
            }`}
            title={collapsed ? t(item.label) : undefined}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Icon className={`w-[18px] h-[18px] shrink-0 ${groupActive ? 'text-secondary' : ''}`} aria-hidden="true" />
              {!collapsed && <span className="truncate">{t(item.label)}</span>}
            </span>
            {!collapsed && (
              <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open ? '' : '-rotate-90'}`} aria-hidden="true" />
            )}
          </button>
          {open && !collapsed && (
            <div className="mt-1 ml-4 pl-3 border-l border-primary-container flex flex-col gap-0.5">
              {item.children.map((child) => {
                const ChildIcon = child.icon;
                const active = isNavActive(child.key);
                return (
                  <button
                    key={child.key}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => go(child.key, closeOnPick)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded text-[13px] font-medium transition-colors duration-120 whitespace-nowrap ${
                      active
                        ? 'bg-primary-container text-on-primary'
                        : 'text-on-primary-container hover:bg-primary-container/60 hover:text-on-primary'
                    }`}
                  >
                    <ChildIcon className={`w-4 h-4 shrink-0 ${active ? 'text-secondary' : ''}`} aria-hidden="true" />
                    <span className="truncate">{t(child.label)}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      );
    }
    const active = isNavActive(item.key);
    return (
      <button
        key={item.key}
        type="button"
        aria-current={active ? 'page' : undefined}
        onClick={() => go(item.key, closeOnPick)}
        title={collapsed ? t(item.label) : undefined}
        className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded text-sm font-medium transition-colors duration-120 whitespace-nowrap ${
          active
            ? 'bg-primary-container text-on-primary'
            : 'text-on-primary-container hover:bg-primary-container/60 hover:text-on-primary'
        }`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <Icon className={`w-[18px] h-[18px] shrink-0 ${active ? 'text-secondary' : ''}`} aria-hidden="true" />
          {!collapsed && <span className="truncate">{t(item.label)}</span>}
        </span>
        {!collapsed && typeof item.count === 'number' && item.count > 0 && (
          <span
            className={`inline-flex items-center justify-center min-w-6 h-5 px-1.5 rounded-full text-xs font-mono tabular-nums ${
              item.redBadge ? 'bg-error text-on-error' : 'bg-primary text-on-primary-container'
            }`}
          >
            {item.count}
          </span>
        )}
      </button>
    );
  };

  const renderMenuBody = (closeOnPick: boolean) => (
    <>
      {menu.map((item) => renderNavItem(item, closeOnPick))}
      {/* Đẩy cụm "Tài khoản của tôi" + "Đăng xuất" xuống cuối menu */}
      <div className="flex-1 min-h-4" />
      <div className="my-2 border-t border-primary-container" />
      <button
        type="button"
        aria-current={activeNav === 'account' ? 'page' : undefined}
        onClick={() => go('account', closeOnPick)}
        className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded text-sm font-medium transition-colors duration-120 whitespace-nowrap ${
          activeNav === 'account'
            ? 'bg-primary-container text-on-primary'
            : 'text-on-primary-container hover:bg-primary-container/60 hover:text-on-primary'
        }`}
        title={collapsed ? t('My Account') : undefined}
      >
        <UserCircle className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
        {!collapsed && <span className="truncate">{t('My Account')}</span>}
      </button>
      <button
        type="button"
        onClick={() => {
          setMobileMenuOpen(false);
          logout();
        }}
        className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded text-sm font-medium text-on-primary-container hover:bg-primary-container/60 hover:text-on-primary transition-colors duration-120 whitespace-nowrap"
        title={collapsed ? t('Sign Out') : undefined}
      >
        <LogOut className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
        {!collapsed && <span className="truncate">{t('Sign Out')}</span>}
      </button>
    </>
  );

  const renderSiteSelector = (compact = false) => {
    if (!canPickSite) return null;
    const value = selectedProjectId ?? '';
    return (
      <label className={`relative inline-flex items-center ${compact ? '' : 'hidden sm:flex'}`}>
        <MapPin className="w-4 h-4 text-outline absolute left-2.5 pointer-events-none" aria-hidden="true" />
        <span className="sr-only">{t('Selected site')}</span>
        <select
          value={value}
          onChange={(e) => selectProject(e.target.value || null)}
          className="appearance-none max-w-[180px] truncate rounded border border-outline-variant bg-surface pl-8 pr-9 py-1.5 text-[13px] font-medium text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        >
          {state.projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </label>
    );
  };

  const renderNotificationBell = () => (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={() => setNotifOpen((v) => !v)}
        aria-label={t('Notifications')}
        className="relative inline-flex items-center justify-center w-9 h-9 rounded text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-colors"
      >
        <Bell className="w-5 h-5" aria-hidden="true" />
      </button>
      {notifOpen && (
        <div className="absolute right-0 mt-1.5 w-64 bg-surface-container-lowest border border-outline-variant rounded-md shadow-lg z-40">
          <div className="px-4 py-3 text-[13px] text-on-surface-variant text-center">{t('No notifications')}</div>
        </div>
      )}
    </div>
  );

  const renderUserProfile = () => (
    <div className="flex items-center gap-2 shrink-0 min-w-0">
      <span className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center text-xs font-semibold shrink-0">
        {currentUser.initials}
      </span>
      <span className="hidden md:flex flex-col items-start text-left min-w-0">
        <span className="text-xs font-semibold text-on-surface whitespace-nowrap">{currentUser.name}</span>
        <span className="text-xs text-on-surface-variant whitespace-nowrap">{t(currentUser.role)}</span>
      </span>
    </div>
  );

  /* ---------------------------------- Cán bộ kỹ thuật: mobile-first shell ---------------------------------- */
  if (isFieldRole) {
    return (
      <div className="min-h-screen flex flex-col bg-surface">
        <header className="sticky top-0 z-20 h-14 bg-surface-container-lowest border-b border-outline-variant px-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label={t('Open navigation menu')}
            className="inline-flex items-center justify-center w-9 h-9 rounded text-on-surface hover:bg-surface-container-low shrink-0"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
          <span className="flex-1 min-w-0 text-center text-sm font-semibold text-on-surface truncate">
            {selectedProject?.name || t('No site assigned')}
          </span>
          {renderNotificationBell()}
        </header>

        <main className="flex-1 w-full max-w-[560px] mx-auto p-4 flex flex-col gap-5">{children}</main>

        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex">
            <div className="fixed inset-0 bg-scrim/50" onClick={() => setMobileMenuOpen(false)} aria-hidden="true" />
            <aside
              aria-label={t('Mobile Navigation')}
              className="relative z-10 w-72 max-w-[85vw] h-full bg-primary text-on-primary flex flex-col border-r border-primary-container"
            >
              <header className="h-14 px-4 flex items-center justify-between border-b border-primary-container">
                <span className="font-headline text-base font-semibold text-on-primary">{t('CQMS')}</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label={t('Close navigation menu')}
                  className="inline-flex items-center justify-center w-8 h-8 rounded text-on-primary-container hover:bg-primary-container"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </header>
              <div className="px-4 py-3 border-b border-primary-container flex flex-col gap-1">
                <span className="text-xs font-semibold text-on-primary">{currentUser.name}</span>
                <span className="text-xs text-on-primary-container">{t(currentUser.role)}</span>
                <div className="mt-2 flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-on-primary-container">{t('Selected site')}</span>
                  <select
                    value={selectedProjectId ?? ''}
                    onChange={(e) => selectProject(e.target.value || null)}
                    className="w-full rounded border border-primary-container bg-primary text-on-primary px-2.5 py-1.5 text-[13px] font-medium focus:outline-none"
                  >
                    {state.projects.map((p) => (
                      <option key={p.id} value={p.id} className="text-on-surface">
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mt-2">
                  <LanguageSelect />
                </div>
              </div>
              <nav className="p-3 flex-1 overflow-y-auto flex flex-col gap-1">{renderMenuBody(true)}</nav>
            </aside>
          </div>
        )}

        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 left-5 sm:left-auto z-50 max-w-sm bg-inverse-surface text-inverse-on-surface border border-primary-container rounded-md shadow-lg px-4 py-3 flex items-center gap-3"
          >
            <Check className="w-4 h-4 text-success-container shrink-0" aria-hidden="true" />
            <span className="text-[13px] font-medium flex-1">{t(toast.text)}</span>
            <button
              type="button"
              onClick={dismissToast}
              aria-label={t('Dismiss message')}
              className="text-inverse-on-surface/80 hover:text-inverse-on-surface"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    );
  }

  /* ------------------------- Ban quản lý / QA-QC / Chỉ huy trưởng: sidebar shell ------------------------- */
  return (
    <div className="min-h-screen flex bg-surface">
      {/* Sidebar (desktop) — thu gọn được còn icon */}
      <aside
        aria-label={t('Primary Navigation')}
        className={`hidden lg:flex lg:flex-col lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-primary text-on-primary border-r border-primary-container transition-[width] duration-150 ${
          collapsed ? 'lg:w-16' : 'lg:w-64'
        }`}
      >
        <div className={`h-16 flex items-center border-b border-primary-container ${collapsed ? 'justify-center px-2' : 'px-4 gap-2.5'}`}>
          <div className="w-8 h-8 rounded bg-secondary text-on-secondary flex items-center justify-center shrink-0">
            <HardHat className="w-5 h-5" aria-hidden="true" />
          </div>
          {!collapsed && (
            <div className="flex flex-col min-w-0">
              <span className="font-headline text-base font-semibold text-on-primary tracking-tight whitespace-nowrap">{t('CQMS')}</span>
              <span className="text-[11px] font-medium text-on-primary-container whitespace-nowrap">{t('Enterprise Quality')}</span>
            </div>
          )}
        </div>

        <nav className={`flex-1 py-4 flex flex-col gap-1 overflow-y-auto ${collapsed ? 'px-2' : 'px-3'}`}>
          {renderMenuBody(false)}
        </nav>

        <div className={`p-2 border-t border-primary-container flex ${collapsed ? 'justify-center' : 'justify-end'}`}>
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? t('Expand navigation') : t('Collapse navigation')}
            className="inline-flex items-center justify-center w-8 h-8 rounded text-on-primary-container hover:bg-primary-container transition-colors"
          >
            {collapsed ? <ChevronsRight className="w-4 h-4" aria-hidden="true" /> : <ChevronsLeft className="w-4 h-4" aria-hidden="true" />}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-20 h-16 bg-surface-container-lowest border-b border-outline-variant px-4 lg:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={t('Open navigation menu')}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded text-on-surface hover:bg-surface-container-low shrink-0"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <nav aria-label={t('Breadcrumb')} className="hidden sm:flex items-center gap-1.5 text-on-surface-variant min-w-0">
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

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <LanguageSelect />
            {/* Ô chọn công trường: QA/QC & Chỉ huy trưởng, ngay bên trái 🔔 */}
            {renderSiteSelector()}
            <div className="h-6 w-px bg-outline-variant hidden sm:block" />
            {renderNotificationBell()}
            {renderUserProfile()}
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 max-w-[1440px] w-full mx-auto flex flex-col gap-6">{children}</main>
      </div>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-scrim/50" onClick={() => setMobileMenuOpen(false)} aria-hidden="true" />
          <aside
            aria-label={t('Mobile Navigation')}
            className="relative z-10 w-72 max-w-[85vw] h-full bg-primary text-on-primary flex flex-col border-r border-primary-container"
          >
            <header className="h-16 px-6 flex items-center justify-between border-b border-primary-container">
              <span className="font-headline text-base font-semibold text-on-primary">{t('CQMS Navigation')}</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label={t('Close navigation menu')}
                className="inline-flex items-center justify-center w-8 h-8 rounded text-on-primary-container hover:bg-primary-container"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </header>
            {canPickSite && (
              <div className="px-4 py-3 border-b border-primary-container">
                <span className="text-[11px] font-medium text-on-primary-container">{t('Selected site')}</span>
                <select
                  value={selectedProjectId ?? ''}
                  onChange={(e) => selectProject(e.target.value || null)}
                  className="mt-1 w-full rounded border border-primary-container bg-primary text-on-primary px-2.5 py-1.5 text-[13px] font-medium focus:outline-none"
                >
                  {state.projects.map((p) => (
                    <option key={p.id} value={p.id} className="text-on-surface">
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <nav className="p-3 flex-1 overflow-y-auto flex flex-col gap-1">{renderMenuBody(true)}</nav>
          </aside>
        </div>
      )}

      {/* Toast */}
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
            aria-label={t('Dismiss message')}
            className="text-inverse-on-surface/80 hover:text-inverse-on-surface"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
