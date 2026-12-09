/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { canViewScreen } from '@/features/quality/roleUi';
import { QualityProvider, useQuality } from '@/features/quality/state/QualityContext';
import { QualityAiVisionPpe } from '@/features/ppe/components/QualityAiVisionPpe';
import { QualityCreateIssue } from '@/features/issues/components/QualityCreateIssue';
import { QualityDashboard } from '@/features/dashboard/components/QualityDashboard';
import { RoleWorkspace } from '@/features/dashboard/components/RoleWorkspace';
import { QualityIssueDetails } from '@/features/issues/components/QualityIssueDetails';
import { QualityIssuesList } from '@/features/issues/components/QualityIssuesList';
import { QualityLogin } from '@/features/auth/components/QualityLogin';
import { QualityNcrDetail } from '@/features/ncr/components/QualityNcrDetail';
import { QualityNcrManagement } from '@/features/ncr/components/QualityNcrManagement';
import { QualityProjectDetails } from '@/features/projects/components/QualityProjectDetails';
import { QualityProjectList } from '@/features/projects/components/QualityProjectList';
import { QualityReports } from '@/features/reports/components/QualityReports';
import { QualityReviewNcr } from '@/features/ncr/components/QualityReviewNcr';
import { QualitySettings } from '@/features/settings/components/QualitySettings';
import { QualitySiteDetails } from '@/features/sites/components/QualitySiteDetails';
import { QualitySiteManagement } from '@/features/sites/components/QualitySiteManagement';
import { QualityUserManagement } from '@/features/users/components/QualityUserManagement';

function QualityRouter() {
  const { state, route, currentUser } = useQuality();

  if (!state.isAuthenticated || route.screen === 'login') {
    return <QualityLogin />;
  }

  if (!canViewScreen(currentUser.role, route.screen)) return <RoleWorkspace />;

  switch (route.screen) {
    case 'dashboard':
      return <RoleWorkspace />;
    case 'work-queue':
      return <RoleWorkspace queue />;
    case 'projects':
      return <QualityProjectList />;
    case 'project-details':
      return <QualityProjectDetails />;
    case 'sites':
      return <QualitySiteManagement />;
    case 'site-details':
      return <QualitySiteDetails />;
    case 'issues':
      return <QualityIssuesList />;
    case 'create-issue':
      return <QualityCreateIssue />;
    case 'issue-details':
      return <QualityIssueDetails />;
    case 'ncr':
      return <QualityNcrManagement />;
    case 'ncr-detail':
      return <QualityNcrDetail />;
    case 'review-ncr':
      return <QualityReviewNcr />;
    case 'ai-ppe':
      return <QualityAiVisionPpe />;
    case 'reports':
      return <QualityReports />;
    case 'users':
      return <QualityUserManagement />;
    case 'settings':
      return <QualitySettings />;
    default:
      return <QualityDashboard />;
  }
}

export default function QualityPage() {
  return (
    <QualityProvider>
      <QualityRouter />
    </QualityProvider>
  );
}
