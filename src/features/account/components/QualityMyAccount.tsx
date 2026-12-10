import { Mail } from 'lucide-react';
import { QualityLayout } from '@/components/layout/QualityLayout';
import { useQuality } from '@/features/quality/state/QualityContext';
import { useLanguage } from '@/features/quality/i18n';

// "Tài khoản của tôi" — mọi vai trò đều xem được thông tin tài khoản của chính mình.
export function QualityMyAccount() {
  const { t } = useLanguage();
  const { currentUser } = useQuality();

  const rows: Array<{ label: string; value: string }> = [
    { label: 'Name', value: currentUser.name },
    { label: 'Email address', value: currentUser.email },
    { label: 'Role', value: t(currentUser.role) },
    { label: 'Assigned Project', value: currentUser.assignedProject },
    { label: 'Status', value: currentUser.status },
    { label: 'Last Active', value: currentUser.lastActive },
  ];

  return (
    <QualityLayout activeNav="account" breadcrumbs={[{ label: 'My Account' }]}>
      <section className="max-w-xl w-full bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm flex flex-col gap-6 p-6">
        <header className="flex items-center gap-4">
          <span className="w-14 h-14 rounded-full bg-primary text-on-primary flex items-center justify-center text-lg font-semibold shrink-0">
            {currentUser.initials}
          </span>
          <div className="flex flex-col gap-0.5 min-w-0">
            <h1 className="font-headline text-xl font-semibold text-on-surface truncate">{currentUser.name}</h1>
            <span className="text-[13px] text-on-surface-variant truncate">{t(currentUser.role)}</span>
          </div>
        </header>

        <dl className="flex flex-col divide-y divide-outline-variant border-t border-outline-variant">
          {rows.map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-4 py-3">
              <dt className="text-[13px] font-medium text-on-surface-variant shrink-0">{t(row.label)}</dt>
              <dd className="text-[13px] text-on-surface text-right break-words">
                {row.label === 'Status' ? (
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${
                      currentUser.status === 'Active'
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-error-container text-on-error-container'
                    }`}
                  >
                    {t(row.value)}
                  </span>
                ) : (
                  row.value
                )}
              </dd>
            </div>
          ))}
        </dl>

        <p className="flex items-center gap-2 text-xs text-on-surface-variant border-t border-outline-variant pt-4">
          <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t('Contact your administrator to change account details.')}</span>
        </p>
      </section>
    </QualityLayout>
  );
}
