import type { AppRoute, TeamMember } from '@/types/inspection';

import { LanguageSelect, useLanguage } from '@/features/quality/i18n';
export interface BreadcrumbItem {
  label: string;
  route?: AppRoute;
}

interface TopHeaderProps {
  breadcrumbs: BreadcrumbItem[];
  onNavigate: (route: AppRoute) => void;
  onOpenMobileMenu: () => void;
  currentUser: TeamMember;
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
}

export function InspectionHeader({
  breadcrumbs,
  onNavigate,
  onOpenMobileMenu,
  currentUser,
  searchQuery,
  onSearchChange,
  searchPlaceholder = 'Search file or issue...',
}: TopHeaderProps) {
  const { t } = useLanguage();
  return (
    <header className="sticky top-0 z-20 h-16 bg-surface-container-lowest border-b border-outline-variant px-gutter-md lg:px-gutter-lg flex items-center justify-between gap-gutter-md">
      <div className="flex items-center gap-gutter-sm min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label={t("Open navigation menu")}
          className="lg:hidden p-1.5 -ml-1.5 rounded text-on-surface hover:bg-surface"
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            {t("menu")}
          </span>
        </button>

        <nav aria-label={t("Breadcrumb")} className="flex items-center gap-1.5 text-on-surface-variant min-w-0">
          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <span key={`${crumb.label}-${idx}`} className="flex items-center gap-1.5 min-w-0">
                {idx > 0 && (
                  <span
                    className="material-symbols-outlined text-[16px] text-outline shrink-0"
                    aria-hidden="true"
                  >
                    {t("chevron_right")}
                  </span>
                )}
                {isLast || !crumb.route ? (
                  <span className="font-label text-label-lg text-on-surface truncate">
                    {t(crumb.label)}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigate(crumb.route!)}
                    className="font-body text-body-sm hover:text-primary whitespace-nowrap shrink-0"
                  >
                    {t(crumb.label)}
                  </button>
                )}
              </span>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center gap-gutter-sm shrink-0">
        {onSearchChange && (
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded bg-surface border border-outline-variant text-on-surface-variant focus-within:border-primary">
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              {t("search")}
            </span>
            <input
              type="search"
              value={searchQuery ?? ''}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="bg-transparent border-0 p-0 text-body-sm text-on-surface focus:ring-0 focus:outline-none w-44"
            />
          </div>
        )}
        <LanguageSelect />
        <button
          type="button"
          onClick={() => onNavigate('users')}
          title={`${currentUser.name} · ${t(currentUser.role)}`}
          className="flex items-center gap-gutter-sm rounded-full hover:opacity-90 focus-visible:outline-2 focus-visible:outline-primary"
        >
          <span className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-label text-label-md">
            {currentUser.initials}
          </span>
          <span className="hidden md:inline font-label text-label-md text-on-surface whitespace-nowrap">
            {currentUser.name}
          </span>
        </button>
      </div>
    </header>
  );
}
