/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { OperationsLayout } from '@/components/layout/OperationsLayout';
import { OperationsProvider, useOperations } from '@/features/operations/state/OperationsContext';
import { OperationsAiFormAssistant } from '@/features/assistant/components/OperationsAiFormAssistant';
import { OperationsHumanReviewPpe } from '@/features/ppe/components/OperationsHumanReviewPpe';
import { OperationsIssues } from '@/features/issues/components/OperationsIssues';
import { OperationsNcrManagement } from '@/features/ncr/components/OperationsNcrManagement';
import { OperationsReports } from '@/features/reports/components/OperationsReports';
import { OperationsRoleManagement } from '@/features/users/components/OperationsRoleManagement';
import {
  OperationsDashboard,
  OperationsEvidenceGallery,
  OperationsProjectsSites,
  OperationsSettings,
} from '@/features/operations/components/OperationsViews';
import { OperationsTaskWorkspace } from '@/features/workspace/components/OperationsTaskWorkspace';
import { OperationsUserForm } from '@/features/users/components/OperationsUserForm';
import { OperationsUserManagement } from '@/features/users/components/OperationsUserManagement';

function OperationsRouter() {
  const { route } = useOperations();

  switch (route) {
    case 'dashboard':
      return <OperationsDashboard />;
    case 'projects':
      return <OperationsProjectsSites />;
    case 'issues':
    case 'create-issue':
      return <OperationsIssues />;
    case 'ai-form-assistant':
      return <OperationsAiFormAssistant />;
    case 'ncr':
      return <OperationsNcrManagement />;
    case 'evidence':
      return <OperationsEvidenceGallery />;
    case 'ai-ppe':
      return <OperationsHumanReviewPpe />;
    case 'workspace':
      return <OperationsTaskWorkspace />;
    case 'reports':
      return <OperationsReports />;
    case 'users':
      return <OperationsUserManagement />;
    case 'user-form':
      return <OperationsUserForm />;
    case 'roles':
      return <OperationsRoleManagement />;
    case 'settings':
      return <OperationsSettings />;
    default:
      return <OperationsReports />;
  }
}

export default function OperationsPage() {
  return (
    <OperationsProvider>
      <OperationsLayout>
        <OperationsRouter />
      </OperationsLayout>
    </OperationsProvider>
  );
}
