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
  defaultScreenFor,
  isReadOnlyRole,
  migrateRole,
  ROLE_UI,
} from '../src/features/quality/roleUi';
import { exportedForCheck } from '../src/features/quality/i18n';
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

// Business rules (không đổi)
assert(isReadOnlyRole('Director') && !canReviewNcr('Director') && !canAssignWork('Director'));
assert(canRecordFinding('Technical Officer') && canResolveNcr('Technical Officer') && !canReviewNcr('Technical Officer') && !canAssignWork('Technical Officer'));
assert(canReviewNcr('QA/QC Engineer') && canRecordFinding('QA/QC Engineer') && !canAssignWork('QA/QC Engineer') && !canResolveNcr('QA/QC Engineer'));
assert(canAssignWork('Site Manager') && !canReviewNcr('Site Manager') && !canRecordFinding('Site Manager'));
const assignedNcr = { status: 'In Progress', assignedTo: 'Tran Minh Tuan' } as const;
assert(canSubmitNcrResolution('Technical Officer', assignedNcr, 'Tran Minh Tuan'));
assert(!canSubmitNcrResolution('Technical Officer', assignedNcr, 'Pham Quoc Huy'));
assert(canAssignNcr('Site Manager', 'In Progress') && !canAssignNcr('Site Manager', 'Pending Review'));
assert(canReviewNcrRecord('QA/QC Engineer', 'Pending Review') && !canReviewNcrRecord('QA/QC Engineer', 'In Progress'));
assert(canVerifyNcr('QA/QC Engineer', 'Resolved') && !canVerifyNcr('QA/QC Engineer', 'In Progress'));

// Menu theo vai trò mới
assert(Object.keys(ROLE_UI).sort().join() === 'Director,QA/QC Engineer,Site Manager,Technical Officer', 'exactly four roles');
// Ban quản lý: Tổng quan, Quản lý công trường, Quản lý người dùng, Quản lý NCR (placeholder)
assert(
  ROLE_UI['Director'].menu.join() === 'overview,sites,users-admin,ncr-admin' &&
    canViewScreen('Director', 'site-details') &&
    !canViewScreen('Director', 'ncr') &&
    !canViewScreen('Director', 'create-issue')
);
// QA/QC: Quản lý NCR + Quản lý bộ checklist; review-ncr chỉ QA/QC
assert(
  ROLE_UI['QA/QC Engineer'].menu.join() === 'ncr,checklists' &&
    canViewScreen('QA/QC Engineer', 'review-ncr') &&
    canViewScreen('QA/QC Engineer', 'issue-details') &&
    !canViewScreen('QA/QC Engineer', 'sites') &&
    !canViewScreen('Technical Officer', 'review-ncr') &&
    !canViewScreen('Site Manager', 'checklists')
);
// Chỉ huy trưởng: Tổng quan + Quản lý NCR (placeholder)
assert(
  ROLE_UI['Site Manager'].menu.join() === 'overview,ncr-site' &&
    !canViewScreen('Site Manager', 'ncr') &&
    !canViewScreen('Site Manager', 'create-issue')
);
// Cán bộ kỹ thuật: Ghi nhận mới / Kiểm tra PPE / Ghi nhận của tôi + Việc cần khắc phục
assert(
  ROLE_UI['Technical Officer'].menu.join() === 'create-issue,ppe-check,my-records,my-tasks' &&
    canViewScreen('Technical Officer', 'issue-details') &&
    !canViewScreen('Technical Officer', 'ncr') &&
    !canViewScreen('Technical Officer', 'sites')
);
// Trang mặc định sau đăng nhập
assert(defaultScreenFor('Director') === 'overview');
assert(defaultScreenFor('Site Manager') === 'overview');
assert(defaultScreenFor('QA/QC Engineer') === 'ncr');
assert(defaultScreenFor('Technical Officer') === 'create-issue');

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

for (const k of ['QA/QC Engineer', 'Site Manager', 'Technical Officer', 'Sign In', 'NCR Management']) assert(exportedForCheck.VI[k], k);
assert(migrateRole({ role: 'Safety Officer' }).role === 'Technical Officer' && migrateRole({ role: 'QA/QC Director' }).role === 'Director');
console.log('role + i18n checks ok');
