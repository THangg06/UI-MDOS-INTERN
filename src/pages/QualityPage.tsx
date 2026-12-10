/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { defaultScreenFor } from '@/features/quality/roleUi';
import { QualityProvider, useQuality } from '@/features/quality/state/QualityContext';
import { PlaceholderScreen } from '@/components/ui/PlaceholderScreen';
import { QualityMyAccount } from '@/features/account/components/QualityMyAccount';
import { QualityChecklistManagement } from '@/features/checklists/components/QualityChecklistManagement';
import { QualityCreateIssue } from '@/features/issues/components/QualityCreateIssue';
import { QualityIssueDetails } from '@/features/issues/components/QualityIssueDetails';
import { QualityIssuesList } from '@/features/issues/components/QualityIssuesList';
import { QualityLogin } from '@/features/auth/components/QualityLogin';
import { QualityNcrDetail } from '@/features/ncr/components/QualityNcrDetail';
import { QualityNcrManagement } from '@/features/ncr/components/QualityNcrManagement';
import { QualityReviewNcr } from '@/features/ncr/components/QualityReviewNcr';
import { QualitySiteDetails } from '@/features/sites/components/QualitySiteDetails';
import { QualitySiteManagement } from '@/features/sites/components/QualitySiteManagement';

function QualityRouter() {
  const { state, route } = useQuality();

  if (!state.isAuthenticated || route.screen === 'login') {
    return <QualityLogin />;
  }

  switch (route.screen) {
    // Ban quản lý
    case 'overview':
      return <PlaceholderScreen activeNav="overview" title="Overview" />;
    case 'users-admin':
      return <PlaceholderScreen activeNav="users-admin" title="User Management" />;
    case 'ncr-admin':
      return <PlaceholderScreen activeNav="ncr-admin" title="NCR Management" />;
    case 'sites':
      return <QualitySiteManagement />;
    case 'site-details':
      return <QualitySiteDetails />;
    // QA/QC — một màn danh sách NCR duy nhất, hiển thị theo công trường đang chọn.
    case 'ncr':
      return <QualityNcrManagement />;
    case 'checklists':
      return <QualityChecklistManagement />;
    case 'review-ncr':
      return <QualityReviewNcr />;
    case 'issues':
      return <QualityIssuesList />;
    case 'issue-details':
      return <QualityIssueDetails />;
    case 'ncr-detail':
      return <QualityNcrDetail />;
    // Chỉ huy trưởng
    case 'ncr-site':
      return <PlaceholderScreen activeNav="ncr-site" title="NCR Management" />;
    // Cán bộ kỹ thuật
    case 'create-issue':
      return <QualityCreateIssue />;
    case 'ppe-check':
      return <PlaceholderScreen activeNav="ppe-check" title="PPE Check" />;
    case 'my-records':
      return <QualityIssuesList activeNav="my-records" />;
    case 'my-tasks':
      return <PlaceholderScreen activeNav="my-tasks" title="My Tasks" />;
    // Chung
    case 'account':
      return <QualityMyAccount />;
    default:
      return <RoleDefaultScreen />;
  }
}

function RoleDefaultScreen() {
  const { currentUser } = useQuality();
  const home = defaultScreenFor(currentUser.role);
  switch (home) {
    case 'ncr':
      return <QualityNcrManagement />;
    case 'create-issue':
      return <QualityCreateIssue />;
    default:
      return <PlaceholderScreen activeNav={home} title="Overview" />;
  }
}

export default function QualityPage() {
  return (
    <QualityProvider>
      <QualityRouter />
    </QualityProvider>
  );
}
