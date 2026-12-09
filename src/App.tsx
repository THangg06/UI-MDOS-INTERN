import { LanguageProvider } from '@/features/quality/i18n';
import { AppRoutes } from '@/routes';

export default function App() {
  return <LanguageProvider><AppRoutes /></LanguageProvider>;
}
