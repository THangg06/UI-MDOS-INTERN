// Run: npx tsx scripts/check-roles.ts
import assert from 'node:assert/strict';
import {
  canAssignNcr,
  canAssignWork,
  canRecordFinding,
  canResolveNcr,
  canReviewNcr,
  canReviewNcrRecord,
  canSubmitNcrResolution,
  canVerifyNcr,
  canViewScreen,
  isReadOnlyRole,
} from '../src/features/quality/roleUi';
import { exportedForCheck } from '../src/features/quality/i18n';
import { overdueDays } from '../src/features/dashboard/components/RoleWorkspace';
import { scopeWorkspace } from '../src/features/quality/roleUi';
import {
  INITIAL_ISSUES,
  INITIAL_NCRS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PPE_EVENTS,
  INITIAL_PROJECTS,
  INITIAL_SITES,
  INITIAL_USERS,
} from '../src/features/quality/data/seedData';

assert(isReadOnlyRole('Director') && !canReviewNcr('Director') && !canAssignWork('Director'));
assert(!canViewScreen('Director', 'create-issue') && !canViewScreen('Director', 'users'));
assert(canRecordFinding('Technical Officer') && canResolveNcr('Technical Officer') && !canReviewNcr('Technical Officer') && !canAssignWork('Technical Officer'));
assert(canReviewNcr('QA/QC Engineer') && canRecordFinding('QA/QC Engineer') && !canAssignWork('QA/QC Engineer') && !canResolveNcr('QA/QC Engineer'));
assert(canAssignWork('Site Manager') && !canReviewNcr('Site Manager') && !canRecordFinding('Site Manager'));
assert(!canViewScreen('Technical Officer', 'review-ncr') && canViewScreen('QA/QC Engineer', 'review-ncr'));
const assignedNcr = { status: 'In Progress', assignedTo: 'Tran Minh Tuan' } as const;
assert(canSubmitNcrResolution('Technical Officer', assignedNcr, 'Tran Minh Tuan'));
assert(!canSubmitNcrResolution('Technical Officer', assignedNcr, 'Pham Quoc Huy'));
assert(canSubmitNcrResolution('Site Manager', assignedNcr, 'Nguyen Van Minh'));
assert(canAssignNcr('Site Manager', 'In Progress') && !canAssignNcr('Site Manager', 'Pending Review'));
assert(canReviewNcrRecord('QA/QC Engineer', 'Pending Review') && !canReviewNcrRecord('QA/QC Engineer', 'In Progress'));
assert(canVerifyNcr('QA/QC Engineer', 'Resolved') && !canVerifyNcr('QA/QC Engineer', 'In Progress'));
const fieldUser = INITIAL_USERS.find((user) => user.role === 'Technical Officer' && user.email === 'tuan.field@cqms.vn');
assert(fieldUser);
const scopedFieldWorkspace = scopeWorkspace({
  projects: INITIAL_PROJECTS,
  sites: INITIAL_SITES,
  issues: INITIAL_ISSUES,
  ncrs: INITIAL_NCRS,
  ppeEvents: INITIAL_PPE_EVENTS,
  notifications: INITIAL_NOTIFICATIONS,
}, fieldUser);
assert(scopedFieldWorkspace.projects.every((project) => project.code === 'PRJ-VN-01'));
assert(!scopedFieldWorkspace.issues.some((issue) => issue.code === 'ISS-2026-118'));
assert(!scopedFieldWorkspace.notifications.some((item) => item.title.includes('ISS-2026-118')));
for (const k of ['QA/QC Engineer', 'Site Manager', 'Technical Officer', 'Sign In', 'Overdue NCRs']) assert(exportedForCheck.VI[k], k);
assert.equal(overdueDays('2026-12-01', 'Assigned', new Date(2026, 11, 8)), 7);
assert.equal(overdueDays('2026-12-01', 'Verified / Closed', new Date(2026, 11, 8)), 0);
console.log('role + i18n checks ok');
import { ROLE_UI, migrateRole } from '../src/features/quality/roleUi';
assert(Object.keys(ROLE_UI).sort().join() === 'Director,QA/QC Engineer,Site Manager,Technical Officer', 'exactly four roles');
assert(migrateRole({ role: 'Safety Officer' }).role === 'Technical Officer' && migrateRole({ role: 'QA/QC Director' }).role === 'Director');
