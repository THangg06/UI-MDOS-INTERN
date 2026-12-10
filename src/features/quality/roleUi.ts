import type { Issue, Ncr, NotificationItem, Project, ScreenName, Site, UserAccount } from '@/types/quality';

type Role = UserAccount['role'];

// ponytail: frontend demo policy only; production authorization belongs in API handlers.
export const ROLE_UI = {
  'Director': {
    title: 'Ban quản lý',
    description: 'Tổng quan chất lượng và sẵn sàng audit trên toàn bộ các công trường.',
    menu: ['overview', 'sites', 'users-admin', 'ncr-admin'] as ScreenName[],
    // 'overview', 'users-admin', 'ncr-admin' are [GIỮ CHỖ] placeholder screens.
  },
  'QA/QC Engineer': {
    title: 'Kỹ sư QA/QC',
    description: 'Đối chiếu ghi nhận lỗi, quản lý NCR và bộ checklist.',
    menu: ['ncr', 'checklists'] as ScreenName[],
  },
  'Site Manager': {
    title: 'Chỉ huy trưởng',
    description: 'Tổng quan công trường và theo dõi NCR của chỉ huy.',
    menu: ['overview', 'ncr-site'] as ScreenName[],
    // 'overview' and 'ncr-site' are [GIỮ CHỖ] placeholder screens.
  },
  'Technical Officer': {
    title: 'Cán bộ kỹ thuật',
    description: 'Ghi nhận lỗi tại hiện trường và theo dõi việc cần khắc phục.',
    menu: ['create-issue', 'ppe-check', 'my-records', 'my-tasks'] as ScreenName[],
    // 'ppe-check' and 'my-tasks' are [GIỮ CHỖ] placeholder screens.
  },
} satisfies Record<Role, { title: string; description: string; menu: ScreenName[] }>;

// Menu con "Ghi nhận lỗi" của Cán bộ kỹ thuật (parent không phải màn hình thật).
export const RECORD_MENU_CHILDREN: ScreenName[] = ['create-issue', 'ppe-check', 'my-records'];

// Four business levels: Technical Officer (field), QA/QC Engineer (review/NCR/close),
// Site Manager (assign/follow-up), Director = management (Ban quản lý) (read-only overview).
export const canRecordFinding = (role: Role) => role === 'Technical Officer' || role === 'QA/QC Engineer';
export const canReviewNcr = (role: Role) => role === 'QA/QC Engineer';
export const canAssignWork = (role: Role) => role === 'Site Manager';
export const canResolveNcr = (role: Role) => role === 'Site Manager' || role === 'Technical Officer';
export const isReadOnlyRole = (role: Role) => role === 'Director';

export function canReviewNcrRecord(role: Role, status: Ncr['status']): boolean {
  return canReviewNcr(role) && status === 'Pending Review';
}

export function canAssignNcr(role: Role, status: Ncr['status']): boolean {
  return canAssignWork(role) && ['Assigned', 'In Progress', 'Reopened'].includes(status);
}

export function canSubmitNcrResolution(
  role: Role,
  ncr: Pick<Ncr, 'status' | 'assignedTo'>,
  userName: string
): boolean {
  if (!canResolveNcr(role) || !['Assigned', 'In Progress', 'Reopened'].includes(ncr.status)) {
    return false;
  }
  return role !== 'Technical Officer' || ncr.assignedTo === userName;
}

export function canVerifyNcr(role: Role, status: Ncr['status']): boolean {
  return canReviewNcr(role) && status === 'Resolved';
}

export function canViewScreen(role: Role, screen: ScreenName): boolean {
  if (screen === 'login') return true;
  // Mọi vai trò đều xem được thông tin tài khoản của chính mình.
  if (screen === 'account') return true;
  const menu = ROLE_UI[role].menu as readonly ScreenName[];
  if (screen === 'review-ncr') return canReviewNcr(role);
  if (screen === 'issue-details') {
    return menu.includes('issues') || menu.includes('my-records') || menu.includes('ncr');
  }
  if (screen === 'ncr-detail') return menu.includes('ncr') || menu.includes('ncr-site');
  // Other detail screens attach to the menu item that opens them.
  if (screen === 'site-details') return menu.includes('sites');
  return menu.includes(screen);
}

// Trang mặc định sau khi đăng nhập theo vai trò.
export function defaultScreenFor(role: Role): ScreenName {
  switch (role) {
    case 'Director':
    case 'Site Manager':
      return 'overview';
    case 'QA/QC Engineer':
      return 'ncr';
    case 'Technical Officer':
      return 'create-issue';
  }
}

export function scopeWorkspace<T extends {
  projects: Project[]; sites: Site[]; issues: Issue[]; ncrs: Ncr[];
  ppeEvents: { id: string; projectId: string; siteId: string; cameraCode?: string; cameraLocation?: string; violationType?: string }[];
  notifications: NotificationItem[];
}>(state: T, user: UserAccount): T {
  if (user.role === 'Director') return state;
  // Ưu tiên phân công theo công trường: Ban quản lý gán qua tab Thành viên ở chi tiết công trường
  // (sites.members, khớp userId). Người kiêm nhiệm nhiều công trường thấy đủ các site được gán.
  const memberSiteIds = new Set(
    state.sites
      .filter((s) => (s.members ?? []).some((m) => m.userId === user.id))
      .map((s) => s.id)
  );
  let scopedSites: Site[];
  let itemInScope: (item: { projectId: string; siteId: string }) => boolean;
  if (memberSiteIds.size > 0) {
    scopedSites = state.sites.filter((s) => memberSiteIds.has(s.id));
    itemInScope = (item) => memberSiteIds.has(item.siteId);
  } else {
    // Chưa được gán công trường cụ thể → theo dự án liệt kê trong assignedProject
    // (chuỗi có thể liệt kê nhiều dự án, người dùng kiêm nhiệm nhiều công trường).
    const projectCodes = [...user.assignedProject.matchAll(/PRJ-[A-Z]+-\d+/g)].map((m) => m[0]);
    const projectIds = new Set(state.projects.filter((p) => projectCodes.includes(p.code)).map((p) => p.id));
    scopedSites = state.sites.filter((s) => projectIds.has(s.projectId));
    itemInScope = (item) => projectIds.has(item.projectId);
  }
  const projectIds = new Set(scopedSites.map((s) => s.projectId));
  const projects = state.projects.filter((p) => projectIds.has(p.id));
  // Ghép người xử lý/người báo theo userId (ưu tiên); fallback theo tên cho dữ liệu cũ.
  const mine = (item: { assignedToId?: string; assignedTo: string }) =>
    item.assignedToId === user.id || item.assignedTo === user.name;
  const reportedByMe = (item: { reportedById?: string; reportedBy: string }) =>
    item.reportedById === user.id || item.reportedBy === user.name;
  const issues = state.issues.filter((i) => itemInScope(i) && (
    user.role === 'Technical Officer' ? mine(i) || reportedByMe(i) : true
  ));
  const ncrs = state.ncrs.filter((n) => itemInScope(n) && (user.role === 'Technical Officer' ? mine(n) : true));
  const ppeEvents = state.ppeEvents.filter(itemInScope);
  const issueIds = new Set(issues.map((i) => i.id));
  const ncrIds = new Set(ncrs.map((n) => n.id));
  const siteIds = new Set(scopedSites.map((s) => s.id));
  const scopedNotifications = state.notifications.filter((notification) => {
    const target = notification.targetScreen;
    if (target.screen === 'issue-details') return !!target.issueId && issueIds.has(target.issueId);
    if (target.screen === 'ncr-detail' || target.screen === 'review-ncr') {
      return !!target.ncrId && ncrIds.has(target.ncrId);
    }
    if (target.screen === 'site-details') return !!target.siteId && siteIds.has(target.siteId);
    return false;
  });
  return {
    ...state,
    projects,
    sites: scopedSites,
    issues,
    ncrs,
    ppeEvents,
    notifications: scopedNotifications,
  };
}

// Ghép tên người xử lý về userId khi ghi nhận/giao việc; không khớp trả undefined (dữ liệu cũ).
export function resolveUserIdByName(users: UserAccount[], name: string): string | undefined {
  return users.find((u) => u.name === name)?.id;
}

// Maps roles saved in old localStorage to the four current roles.
const LEGACY_ROLE: Record<string, string> = {
  'QA/QC Director': 'Director', Management: 'Director', Administrator: 'Director',
  'Safety Officer': 'Technical Officer', 'Contractor Lead': 'Technical Officer', 'Technical Staff': 'Technical Officer',
  'Site Commander': 'Site Manager',
};
export const migrateRole = <T extends { role: string }>(u: T): T => ({ ...u, role: LEGACY_ROLE[u.role] ?? u.role });
