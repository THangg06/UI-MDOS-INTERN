import { Construction } from 'lucide-react';
import { QualityLayout } from '@/components/layout/QualityLayout';
import { useLanguage } from '@/features/quality/i18n';
import { ScreenName } from '@/types/quality';

interface PlaceholderScreenProps {
  activeNav: ScreenName;
  title: string;
}

// [GIỮ CHỖ] — tiêu đề + dòng "Tính năng đang phát triển".
export function PlaceholderScreen({ activeNav, title }: PlaceholderScreenProps) {
  const { t } = useLanguage();
  return (
    <QualityLayout activeNav={activeNav} breadcrumbs={[{ label: title }]}>
      <section className="flex-1 flex flex-col items-center justify-center gap-4 rounded-md border border-outline-variant bg-surface-container-lowest p-12 text-center min-h-[320px]">
        <Construction className="w-10 h-10 text-on-surface-variant" aria-hidden="true" />
        <h1 className="font-headline text-xl font-semibold text-on-surface">{t(title)}</h1>
        <p className="text-sm text-on-surface-variant">{t('Feature under development')}</p>
      </section>
    </QualityLayout>
  );
}
