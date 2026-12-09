import { useEffect, useState, type ReactNode } from 'react';
import QualityPage from '@/pages/QualityPage';
import InspectionPage from '@/pages/InspectionPage';
import OperationsPage from '@/pages/OperationsPage';

// ponytail: hash routing keeps the three workspaces switchable without a router dependency; swap to react-router when screens are unified.
const WORKSPACES: Record<string, () => ReactNode> = {
  '/': () => <QualityPage />,
  '/inspection': () => (
    <div data-workspace="inspection">
      <InspectionPage />
    </div>
  ),
  '/operations': () => <OperationsPage />,
};

const currentPath = () => window.location.hash.replace(/^#/, '') || '/';

export function AppRoutes() {
  const [path, setPath] = useState(currentPath);
  useEffect(() => {
    const onChange = () => setPath(currentPath());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return <>{(WORKSPACES[path] ?? WORKSPACES['/'])()}</>;
}
