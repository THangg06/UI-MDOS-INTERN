import { LanguageProvider } from '@/features/quality/i18n';
import { CoreProvider } from '@/core/CoreContext';
import { AppRoutes } from '@/routes';

export default function App() {
  return (
    <LanguageProvider>
      {/* Một nguồn dữ liệu duy nhất cho mọi workspace */}
      <CoreProvider>
        <AppRoutes />
      </CoreProvider>
    </LanguageProvider>
  );
}
