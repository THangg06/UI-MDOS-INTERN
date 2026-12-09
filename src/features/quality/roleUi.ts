import type { Issue, Ncr, NotificationItem, Project, ScreenName, Site, UserAccount } from '@/types/quality';

type Role = UserAccount['role'];

// ponytail: frontend demo policy only; production authorization belongs in API handlers.
export const ROLE_UI = {
  'Director': {
    title: 'Portfolio Overview',
    description: 'Oversee construction quality, audit readiness and cross-project performance.',
    menu: ['dashboard', 'work-queue', 'projects', 'issues', 'ncr', 'ai-ppe', 'reports'],
    issueLabel: 'Issues / Incidents', ncrLabel: 'NCR Management',
    steps: ['Review portfolio risks', 'Follow overdue and critical NCRs', 'Read reports; no edit rights'],
  },
  'Site Manager': {
    title: 'Site Coordination',
    description: 'Coordinate field teams, assign corrective work and track site handovers.',
    menu: ['dashboard', 'work-queue', 'projects', 'issues', 'ncr', 'reports'],
    issueLabel: 'Site Issues', ncrLabel: 'Corrective Actions',
    steps: ['Triage site issues', 'Assign corrective work', 'Track completion evidence'],
  },
  'QA/QC Engineer': {
    title: 'Quality Inspection Desk',
    description: 'Record quality defects, review non-conformances and verify repair evidence.',
    menu: ['dashboard', 'work-queue', 'projects', 'issues', 'ncr', 'ai-ppe', 'reports'],
    issueLabel: 'Inspection Findings', ncrLabel: 'Review & Verification',
    steps: ['Record inspection findings', 'Review NCR validity', 'Verify corrective evidence'],
  },
  'Technical Officer': {
    title: 'My Field Tasks',
    description: 'Log findings from the field, complete assigned repairs and submit evidence.',
    menu: ['dashboard', 'work-queue', 'issues', 'ncr'],
    issueLabel: 'My Findings', ncrLabel: 'Assigned Repairs',
    steps: ['Record finding with photos', 'Complete assigned repair', 'Submit root cause and evidence'],
  },
} satisfies Record<Role, {
  title: string; description: string; menu: ScreenName[];
  issueLabel: string; ncrLabel: string; steps: string[];
}>;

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
  const parent: Partial<Record<ScreenName, ScreenName>> = {
    'project-details': 'projects', sites: 'projects', 'site-details': 'projects',
    'issue-details': 'issues', 'ncr-detail': 'ncr',
  };
  if (screen === 'review-ncr') return canReviewNcr(role);
  if (screen === 'create-issue') return canRecordFinding(role);
  return (ROLE_UI[role].menu as readonly ScreenName[]).includes(parent[screen] ?? screen);
}

export function scopeWorkspace<T extends {
  projects: Project[]; sites: Site[]; issues: Issue[]; ncrs: Ncr[];
  ppeEvents: { id: string; projectId: string; siteId: string; cameraCode?: string; cameraLocation?: string; violationType?: string }[];
  notifications: NotificationItem[];
}>(state: T, user: UserAccount): T {
  if (user.role === 'Director') return state;
  const projectCode = user.assignedProject.match(/PRJ-[A-Z]+-\d+/)?.[0];
  const projects = state.projects.filter((p) => p.code === projectCode);
  const projectIds = new Set(projects.map((p) => p.id));
  const sites = state.sites.filter((s) => projectIds.has(s.projectId));
  const inProject = (item: { projectId: string }) => projectIds.has(item.projectId);
  const issues = state.issues.filter((i) => inProject(i) && (
    user.role === 'Technical Officer' ? i.assignedTo === user.name || i.reportedBy === user.name : true
  ));
  const ncrs = state.ncrs.filter((n) => inProject(n) && (user.role === 'Technical Officer' ? n.assignedTo === user.name : true));
  const ppeEvents = state.ppeEvents.filter(inProject);
  const issueIds = new Set(issues.map((i) => i.id));
  const ncrIds = new Set(ncrs.map((n) => n.id));
  const siteIds = new Set(sites.map((s) => s.id));
  const scopedNotifications = state.notifications.filter((notification) => {
    const target = notification.targetScreen;
    if (target.screen === 'issue-details') return !!target.issueId && issueIds.has(target.issueId);
    if (target.screen === 'ncr-detail' || target.screen === 'review-ncr') {
      return !!target.ncrId && ncrIds.has(target.ncrId);
    }
    if (target.screen === 'project-details') return !!target.projectId && projectIds.has(target.projectId);
    if (target.screen === 'site-details') return !!target.siteId && siteIds.has(target.siteId);
    if (target.screen === 'ai-ppe') {
      const text = `${notification.title} ${notification.detail}`.toLowerCase();
      return ppeEvents.some((event) =>
        [event.cameraCode, event.cameraLocation, event.violationType]
          .filter(Boolean)
          .some((value) => text.includes(value!.toLowerCase()))
      );
    }
    return false;
  });
  return {
    ...state,
    projects,
    sites,
    issues,
    ncrs,
    ppeEvents,
    notifications: scopedNotifications,
  };
}

// Maps roles saved in old localStorage to the four current roles.
const LEGACY_ROLE: Record<string, string> = {
  'QA/QC Director': 'Director', Management: 'Director', Administrator: 'Director',
  'Safety Officer': 'Technical Officer', 'Contractor Lead': 'Technical Officer', 'Technical Staff': 'Technical Officer',
  'Site Commander': 'Site Manager',
};
export const migrateRole = <T extends { role: string }>(u: T): T => ({ ...u, role: LEGACY_ROLE[u.role] ?? u.role });
