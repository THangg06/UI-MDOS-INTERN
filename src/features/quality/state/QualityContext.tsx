import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  canAssignNcr,
  canAssignWork,
  canRecordFinding,
  canReviewNcr,
  canReviewNcrRecord,
  canSubmitNcrResolution,
  canVerifyNcr,
  defaultScreenFor,
  isReadOnlyRole,
  migrateRole,
  resolveUserIdByName,
  scopeWorkspace,
} from '@/features/quality/roleUi';
import {
  INITIAL_ISSUES,
  CHECKLIST_TEMPLATES,
  INITIAL_NCRS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PPE_EVENTS,
  INITIAL_PROJECTS,
  INITIAL_SETTINGS,
  INITIAL_SITES,
  INITIAL_USERS,
} from '@/features/quality/data/seedData';
import {
  ChecklistTemplate,
  Issue,
  Ncr,
  NotificationItem,
  PpeDetectionEvent,
  Project,
  ScreenRoute,
  Site,
  SiteStatus,
  UserAccount,
  WorkflowStatus,
  WorkspaceSettings,
} from '@/types/quality';

interface CqmsPersistedState {
  isAuthenticated: boolean;
  currentUserEmail: string;
  projects: Project[];
  sites: Site[];
  issues: Issue[];
  ncrs: Ncr[];
  ppeEvents: PpeDetectionEvent[];
  users: UserAccount[];
  notifications: NotificationItem[];
  checklists: ChecklistTemplate[];
  settings: WorkspaceSettings;
}

interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'warning';
}

interface CqmsContextValue {
  state: CqmsPersistedState;
  currentUser: UserAccount;
  route: ScreenRoute;
  // Công trường (dự án) đang chọn; null = "Tất cả công trường" (chỉ QA/QC).
  selectedProjectId: string | null;
  selectProject: (projectId: string | null) => void;
  toast: ToastMessage | null;
  dismissToast: () => void;
  showToast: (text: string, tone?: 'success' | 'info' | 'warning') => void;
  navigate: (next: ScreenRoute) => void;
  login: (email: string) => boolean;
  logout: () => void;
  createProject: (input: Omit<Project, 'id'>) => Project;
  updateProject: (id: string, patch: Partial<Project>) => void;
  archiveProject: (id: string) => void;
  createSite: (input: Omit<Site, 'id' | 'areas'>) => Site;
  updateSite: (id: string, patch: Partial<Site>) => void;
  // Ban quản lý phân công thành viên vào công trường (thêm/xóa).
  addSiteMember: (siteId: string, member: { userId: string; name: string; role: UserAccount['role']; assignedDate: string }) => void;
  removeSiteMember: (siteId: string, memberId: string) => void;
  createIssue: (input: Omit<Issue, 'id' | 'code' | 'history' | 'createdDisplay'>) => Issue;
  // Quản lý bộ checklist (CRUD).
  createChecklist: (input: Omit<ChecklistTemplate, 'id'>) => ChecklistTemplate;
  updateChecklist: (id: string, patch: Partial<ChecklistTemplate>) => void;
  deleteChecklist: (id: string) => void;
  assignIssue: (issueId: string, assignee: string) => void;
  escalateIssueToNcr: (issueId: string, dueDate: string, assignedTo: string) => Ncr | null;
  createNcr: (input: {
    title: string;
    projectId: string;
    siteId: string;
    category: Issue['category'];
    severity: Issue['severity'];
    locationSummary: string;
    description: string;
    assignedTo: string;
    dueDate: string;
    evidenceBefore?: Issue['evidence'];
    checklistId?: string;
    failedItemIds?: string[];
  }) => Ncr;
  reviewNcrDecision: (
    ncrId: string,
    decision: 'Confirm and Proceed' | 'Request Additional Information' | 'Reject / False Positive',
    notes: string,
    assignee?: string
  ) => void;
  assignNcr: (ncrId: string, assignee: string, dueDate: string) => void;
  submitNcrResolution: (
    ncrId: string,
    correctiveAction: string,
    afterImageUrl?: string,
    rootCause?: string
  ) => void;
  verifyNcr: (ncrId: string, approved: boolean, notes: string) => void;
  acknowledgePpeAlert: (alertId: string) => void;
  convertPpeAlertToIssue: (alertId: string) => Issue | null;
  addUser: (user: Omit<UserAccount, 'id' | 'initials' | 'lastActive'>) => void;
  toggleUserStatus: (userId: string) => void;
  updateSettings: (patch: Partial<WorkspaceSettings>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  resetDemoData: () => void;
}

const STORAGE_KEY = 'cqms_workspace_v1';

function buildInitialPersistedState(): CqmsPersistedState {
  return {
    isAuthenticated: true,
    currentUserEmail: 'elena.vance@cqms.vn',
    projects: INITIAL_PROJECTS,
    sites: INITIAL_SITES,
    issues: INITIAL_ISSUES,
    ncrs: INITIAL_NCRS,
    ppeEvents: INITIAL_PPE_EVENTS,
    users: INITIAL_USERS,
    notifications: INITIAL_NOTIFICATIONS,
    checklists: CHECKLIST_TEMPLATES,
    settings: INITIAL_SETTINGS,
  };
}

function formatShortDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const m = parseInt(parts[1], 10) - 1;
  return `${months[m] ?? 'Dec'} ${parts[2]}`;
}

function formatLongDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const m = parseInt(parts[1], 10) - 1;
  return `${months[m] ?? 'Dec'} ${parts[2]}, ${parts[0]}`;
}

function nowTimestamp(): string {
  const now = new Date();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${months[now.getMonth()]} ${String(now.getDate()).padStart(2, '0')}, ${hh}:${mm}`;
}

const QualityContext = createContext<CqmsContextValue | null>(null);

// Trạng thái công trường chỉ còn 3 loại đã chốt — chuyển trạng thái cũ trong localStorage sang.
const SITE_STATUS_MAP: Record<string, SiteStatus> = {
  Draft: 'Pending Start',
  'Pending Review': 'Pending Start',
  'In Progress': 'Under Construction',
  Assigned: 'Under Construction',
  Reopened: 'Under Construction',
  Resolved: 'Handed Over',
  'Verified / Closed': 'Handed Over',
  'Rejected / False Positive': 'Handed Over',
};

function migrateSiteStatus(status: string): SiteStatus {
  return SITE_STATUS_MAP[status] ?? 'Under Construction';
}

export function QualityProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<CqmsPersistedState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<CqmsPersistedState>;
        if (parsed && Array.isArray(parsed.projects) && Array.isArray(parsed.issues)) {
          const base = buildInitialPersistedState();
          const users = (parsed.users ?? base.users).map(migrateRole);
          const missing = base.users.filter((u) => !users.some((x) => x.email === u.email));
          // Công trường lưu từ phiên bản cũ chưa có danh sách thành viên → điền từ dữ liệu mẫu.
          const sites = (parsed.sites ?? base.sites).map((s) => {
            const seeded = base.sites.find((b) => b.id === s.id);
            return {
              ...s,
              members: s.members ?? seeded?.members ?? [],
              status: migrateSiteStatus(s.status),
            };
          });
          // NCR mẫu tạo trước khi có liên kết checklist → lấy nguyên phiên bản mới từ seed
          // (cập nhật tiêu đề/mô tả/checklistId); NCR người dùng tự tạo giữ nguyên.
          const ncrs = (parsed.ncrs ?? base.ncrs).map((n) => {
            const seeded = base.ncrs.find((b) => b.id === n.id);
            return n.checklistId || !seeded ? n : { ...seeded };
          });
          return {
            ...base,
            ...parsed,
            users: [...users, ...missing],
            sites,
            ncrs,
            // Bộ checklist lưu từ phiên bản cũ chưa có → điền từ dữ liệu mẫu.
            checklists: parsed.checklists ?? base.checklists,
          };
        }
      }
    } catch {
      // Fallback cleanly to initial seed data
    }
    return buildInitialPersistedState();
  });

  const [route, setRoute] = useState<ScreenRoute>(() => {
    if (!state.isAuthenticated) return { screen: 'login' };
    const restored = state.users.find((u) => u.email === state.currentUserEmail);
    return { screen: defaultScreenFor(restored?.role ?? 'Director') };
  });

  const [toast, setToast] = useState<ToastMessage | null>(null);

  // Công trường đang chọn: giữ khi chuyển màn. QA/QC mặc định "Tất cả";
  // Chỉ huy trưởng / Cán bộ kỹ thuật mặc định công trường đầu tiên được phân công.
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (text: string, tone: 'success' | 'info' | 'warning' = 'success') => {
    setToast({ id: String(Date.now()), text, tone });
  };

  const dismissToast = () => setToast(null);

  const currentUser =
    state.users.find((u) => u.email.toLowerCase() === state.currentUserEmail.toLowerCase()) ||
    state.users[0];
  const userScope = scopeWorkspace(state, currentUser);

  // Mọi vai trò (trừ Ban quản lý xem tất cả) luôn có 1 công trường đang chọn.
  useEffect(() => {
    if (currentUser.role !== 'Director' && selectedProjectId === null && userScope.projects.length > 0) {
      setSelectedProjectId(userScope.projects[0].id);
    }
  }, [currentUser.role, selectedProjectId, userScope.projects]);

  const navigate = (next: ScreenRoute) => {
    // Prototype: tạm gỡ chặn phân quyền điều hướng — mọi màn đều mở được khi đã đăng nhập.
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const login = (email: string): boolean => {
    const matched = state.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!matched || matched.status !== 'Active') {
      return false;
    }
    setState((prev) => ({ ...prev, isAuthenticated: true, currentUserEmail: matched.email }));
    setRoute({ screen: defaultScreenFor(matched.role) });
    // Luôn chọn 1 công trường sau khi đăng nhập (mặc định: đầu tiên trong danh sách được phân công).
    // Ưu tiên công trường user được gán qua tab Thành viên; fallback theo assignedProject.
    const memberSite = state.sites.find((s) => (s.members ?? []).some((m) => m.userId === matched.id));
    const assignedCode = matched.assignedProject.match(/PRJ-[A-Z]+-\d+/)?.[0];
    const firstAssigned =
      (memberSite && state.projects.find((p) => p.id === memberSite.projectId)?.id) ??
      state.projects.find((p) => p.code === assignedCode)?.id ??
      state.projects[0]?.id ??
      null;
    setSelectedProjectId(firstAssigned);
    showToast(`Signed in as ${matched.name}`, 'info');
    return true;
  };

  const logout = () => {
    setState((prev) => ({ ...prev, isAuthenticated: false }));
    setRoute({ screen: 'login' });
  };

  const createProject = (input: Omit<Project, 'id'>): Project => {
    if (isReadOnlyRole(currentUser.role)) return denied() as never;
    const created: Project = { ...input, id: `prj-${Date.now()}` };
    setState((prev) => ({ ...prev, projects: [created, ...prev.projects] }));
    showToast(`Project ${created.code} created`, 'success');
    return created;
  };

  const updateProject = (id: string, patch: Partial<Project>) => {
    if (isReadOnlyRole(currentUser.role)) return denied() as never;
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
    showToast('Project details updated', 'success');
  };

  const archiveProject = (id: string) => {
    if (isReadOnlyRole(currentUser.role)) return denied() as never;
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === id ? { ...p, status: 'Archived' } : p)),
    }));
    showToast('Project archived', 'warning');
  };

  // Quản lý công trường là việc riêng của Ban quản lý (role duy nhất có menu 'sites').
  const createSite = (input: Omit<Site, 'id' | 'areas'>): Site => {
    if (currentUser.role !== 'Director') return denied() as never;
    const created: Site = {
      ...input,
      id: `site-${Date.now()}`,
      members: [],
      areas: [
        {
          id: `area-${Date.now()}`,
          name: 'Zone A — Primary Structure',
          floors: [
            {
              id: `floor-${Date.now()}`,
              name: 'Ground Level',
              workItems: [
                { id: `wi-${Date.now()}-1`, name: 'Foundation & Concrete', issueCount: 0 },
                { id: `wi-${Date.now()}-2`, name: 'Safety & Perimeter', issueCount: 0 },
              ],
            },
          ],
        },
      ],
    };
    setState((prev) => ({ ...prev, sites: [created, ...prev.sites] }));
    showToast(`Site ${created.code} added`, 'success');
    return created;
  };

  const updateSite = (id: string, patch: Partial<Site>) => {
    if (currentUser.role !== 'Director') return denied() as never;
    setState((prev) => ({
      ...prev,
      sites: prev.sites.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
    showToast('Site details updated', 'success');
  };

  const addSiteMember: CqmsContextValue['addSiteMember'] = (siteId, member) => {
    if (currentUser.role !== 'Director') return denied();
    const site = state.sites.find((s) => s.id === siteId);
    if (!site || !member.userId.trim() || !member.name.trim()) return denied();
    // Cho phép nhiều người cùng vai trò; chỉ chặn trùng đúng người.
    if ((site.members ?? []).some((m) => m.userId === member.userId)) {
      showToast('This user is already assigned to the site', 'warning');
      return;
    }
    setState((prev) => ({
      ...prev,
      sites: prev.sites.map((s) =>
        s.id === siteId
          ? {
              ...s,
              members: [
                ...(s.members ?? []),
                { ...member, id: `mem-${Date.now()}` },
              ],
            }
          : s
      ),
    }));
    showToast(`Assigned ${member.name} to ${site.code}`, 'success');
  };

  const removeSiteMember: CqmsContextValue['removeSiteMember'] = (siteId, memberId) => {
    if (currentUser.role !== 'Director') return denied();
    setState((prev) => ({
      ...prev,
      sites: prev.sites.map((s) =>
        s.id === siteId
          ? { ...s, members: (s.members ?? []).filter((m) => m.id !== memberId) }
          : s
      ),
    }));
    showToast('Member removed from site', 'info');
  };

  const createChecklist: CqmsContextValue['createChecklist'] = (input) => {
    const created: ChecklistTemplate = { ...input, id: `ckl-${Date.now()}` };
    setState((prev) => ({ ...prev, checklists: [created, ...prev.checklists] }));
    showToast(`Checklist ${created.code} created`, 'success');
    return created;
  };

  const updateChecklist: CqmsContextValue['updateChecklist'] = (id, patch) => {
    setState((prev) => ({
      ...prev,
      checklists: prev.checklists.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
    showToast('Checklist updated', 'success');
  };

  const deleteChecklist: CqmsContextValue['deleteChecklist'] = (id) => {
    setState((prev) => ({ ...prev, checklists: prev.checklists.filter((c) => c.id !== id) }));
    showToast('Checklist deleted', 'info');
  };

  const createIssue = (input: Omit<Issue, 'id' | 'code' | 'history' | 'createdDisplay'>): Issue => {
    if (!canRecordFinding(currentUser.role)) return denied() as never;
    const project = state.projects.find((p) => p.id === input.projectId);
    const site = state.sites.find((s) => s.id === input.siteId);
    if (
      !userScope.projects.some((p) => p.id === input.projectId) ||
      !userScope.sites.some((s) => s.id === input.siteId) ||
      !project ||
      !site ||
      site.projectId !== project.id
    ) {
      return denied() as never;
    }
    const nextNum = 125 + state.issues.length;
    const code = `ISS-2026-${nextNum}`;
    const created: Issue = {
      ...input,
      id: `iss-${Date.now()}`,
      code,
      reportedById: resolveUserIdByName(state.users, input.reportedBy),
      createdDisplay: formatShortDate(input.createdAt),
      history: [
        {
          id: `hist-${Date.now()}`,
          title: input.status === 'Draft' ? 'Saved as Draft' : 'Submitted for Review',
          detail: `${input.status === 'Draft' ? 'Draft saved' : 'Submitted'} by ${input.reportedBy} with ${input.evidence.length} photo(s)`,
          timestamp: nowTimestamp(),
          actor: input.reportedBy,
        },
      ],
    };
    setState((prev) => ({ ...prev, issues: [created, ...prev.issues] }));
    showToast(
      input.status === 'Draft' ? `${code} saved as draft` : `${code} submitted for QA/QC review`,
      'success'
    );
    return created;
  };

  const denied = () => showToast('Your role cannot perform this action', 'warning');

  const assignIssue = (issueId: string, assignee: string) => {
    if (!canAssignWork(currentUser.role)) return denied();
    if (!userScope.issues.some((issue) => issue.id === issueId) || !assignee.trim()) return denied();
    setState((prev) => ({
      ...prev,
      issues: prev.issues.map((iss) =>
        iss.id === issueId
          ? {
              ...iss,
              assignedTo: assignee,
              assignedToId: resolveUserIdByName(state.users, assignee) ?? iss.assignedToId,
              status: iss.status === 'Pending Review' || iss.status === 'Draft' ? 'Assigned' : iss.status,
              history: [
                {
                  id: `hist-${Date.now()}`,
                  title: `Assigned to ${assignee}`,
                  detail: `Assigned by ${currentUser.name}`,
                  timestamp: nowTimestamp(),
                  actor: currentUser.name,
                },
                ...iss.history,
              ],
            }
          : iss
      ),
    }));
    showToast(`Issue assigned to ${assignee}`, 'success');
  };

  const escalateIssueToNcr = (issueId: string, dueDate: string, assignedTo: string): Ncr | null => {
    if (!canReviewNcr(currentUser.role)) return denied(), null;
    const issue = state.issues.find((i) => i.id === issueId);
    if (!issue || !userScope.issues.some((i) => i.id === issueId) || issue.relatedNcrId) return denied(), null;

    const nextNcrNum = 42 + state.ncrs.length;
    const ncrCode = `NCR-2026-${String(nextNcrNum).padStart(3, '0')}`;
    const isAssigned = assignedTo && assignedTo !== 'Unassigned';
    const nextStatus: WorkflowStatus = isAssigned ? 'Assigned' : 'Pending Review';

    const newNcr: Ncr = {
      id: `ncr-${Date.now()}`,
      code: ncrCode,
      title: issue.title,
      sourceIssueId: issue.id,
      sourceIssueCode: issue.code,
      projectId: issue.projectId,
      siteId: issue.siteId,
      category: issue.category,
      severity: issue.severity,
      locationSummary: `${issue.areaName} · ${issue.floorName} · ${issue.workItemName}`,
      description: issue.description,
      reporter: issue.reportedBy,
      assignedToId: isAssigned ? resolveUserIdByName(state.users, assignedTo) : undefined,
      createdAt: issue.createdAt,
      createdDisplay: formatLongDate(issue.createdAt),
      updatedDisplay: formatShortDate(new Date().toISOString().slice(0, 10)),
      assignedTo: assignedTo || 'Unassigned',
      assignedBy: currentUser.name,
      assignedDate: formatLongDate(new Date().toISOString().slice(0, 10)),
      dueDate,
      dueDisplay: formatShortDate(dueDate),
      isOverdue: false,
      status: nextStatus,
      verificationReviewer: currentUser.name,
      verificationResult: isAssigned ? 'Pending Remediation' : 'Awaiting Triage',
      evidenceBefore: issue.evidence.map((e) => ({ ...e, kind: 'before' as const })),
      evidenceAfter: [],
      history: [
        {
          id: `nh-${Date.now()}`,
          title: 'Confirmed as NCR',
          detail: `${currentUser.name} escalated ${issue.code} to ${ncrCode}`,
          timestamp: nowTimestamp(),
          actor: currentUser.name,
        },
      ],
    };

    setState((prev) => ({
      ...prev,
      ncrs: [newNcr, ...prev.ncrs],
      issues: prev.issues.map((i) =>
        i.id === issue.id
          ? {
              ...i,
              relatedNcrId: newNcr.id,
              status: isAssigned ? 'In Progress' : i.status,
              assignedTo: isAssigned ? assignedTo : i.assignedTo,
              assignedToId: isAssigned
                ? resolveUserIdByName(state.users, assignedTo) ?? i.assignedToId
                : i.assignedToId,
              history: [
                {
                  id: `hist-${Date.now()}`,
                  title: `Escalated to ${ncrCode}`,
                  detail: `Formal NCR created by ${currentUser.name}`,
                  timestamp: nowTimestamp(),
                  actor: currentUser.name,
                },
                ...i.history,
              ],
            }
          : i
      ),
    }));
    showToast(`Escalated ${issue.code} to ${ncrCode}`, 'success');
    return newNcr;
  };

  const createNcr: CqmsContextValue['createNcr'] = (input) => {
    if (!canReviewNcr(currentUser.role)) return denied() as never;
    const project = state.projects.find((p) => p.id === input.projectId);
    const site = state.sites.find((s) => s.id === input.siteId);
    if (
      !userScope.projects.some((p) => p.id === input.projectId) ||
      !userScope.sites.some((s) => s.id === input.siteId) ||
      !project ||
      !site ||
      site.projectId !== project.id ||
      !input.title.trim() ||
      !input.dueDate
    ) return denied() as never;
    const nextNcrNum = 42 + state.ncrs.length;
    const code = `NCR-2026-${String(nextNcrNum).padStart(3, '0')}`;
    const todayIso = new Date().toISOString().slice(0, 10);
    const isAssigned = input.assignedTo && input.assignedTo !== 'Unassigned';
    const ncr: Ncr = {
      id: `ncr-${Date.now()}`,
      code,
      title: input.title,
      projectId: input.projectId,
      siteId: input.siteId,
      category: input.category,
      severity: input.severity,
      locationSummary: input.locationSummary,
      description: input.description,
      reporter: currentUser.name,
      createdAt: todayIso,
      createdDisplay: formatLongDate(todayIso),
      updatedDisplay: formatShortDate(todayIso),
      assignedTo: input.assignedTo || 'Unassigned',
      assignedToId: resolveUserIdByName(state.users, input.assignedTo || ''),
      assignedBy: currentUser.name,
      assignedDate: isAssigned ? formatLongDate(todayIso) : '—',
      dueDate: input.dueDate,
      dueDisplay: formatShortDate(input.dueDate),
      isOverdue: false,
      status: isAssigned ? 'Assigned' : 'Pending Review',
      verificationReviewer: currentUser.name,
      verificationResult: isAssigned ? 'Pending Remediation' : 'Awaiting Triage',
      evidenceBefore: input.evidenceBefore ?? [],
      evidenceAfter: [],
      checklistId: input.checklistId,
      failedItemIds: input.failedItemIds,
      history: [
        {
          id: `nh-${Date.now()}`,
          title: 'NCR Logged',
          detail: `Created by ${currentUser.name}`,
          timestamp: nowTimestamp(),
          actor: currentUser.name,
        },
      ],
    };
    setState((prev) => ({ ...prev, ncrs: [ncr, ...prev.ncrs] }));
    showToast(`${code} created`, 'success');
    return ncr;
  };

  const reviewNcrDecision: CqmsContextValue['reviewNcrDecision'] = (
    ncrId,
    decision,
    notes,
    assignee
  ) => {
    if (!canReviewNcr(currentUser.role)) return denied();
    const target = state.ncrs.find((n) => n.id === ncrId);
    if (!target || !userScope.ncrs.some((n) => n.id === ncrId) || !canReviewNcrRecord(currentUser.role, target.status)) {
      return denied();
    }
    const todayIso = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      ncrs: prev.ncrs.map((n) => {
        if (n.id !== ncrId) return n;
        let nextStatus: WorkflowStatus = n.status;
        let resultText = n.verificationResult;
        let nextAssignee = n.assignedTo;

        if (decision === 'Confirm and Proceed') {
          nextStatus = assignee && assignee !== 'Unassigned' ? 'Assigned' : 'In Progress';
          nextAssignee = assignee && assignee !== 'Unassigned' ? assignee : 'Nguyen Van Minh';
          resultText = 'Confirmed — In Remediation';
        } else if (decision === 'Request Additional Information') {
          nextStatus = 'Draft';
          resultText = 'Returned for Evidence';
        } else {
          nextStatus = 'Rejected / False Positive';
          resultText = 'Rejected / False Positive';
        }

        return {
          ...n,
          status: nextStatus,
          assignedTo: nextAssignee,
          assignedToId: resolveUserIdByName(state.users, nextAssignee) ?? n.assignedToId,
          assignedBy: currentUser.name,
          assignedDate: formatLongDate(todayIso),
          updatedDisplay: formatShortDate(todayIso),
          reviewerNotes: notes || n.reviewerNotes,
          verificationResult: resultText,
          history: [
            {
              id: `nh-${Date.now()}`,
              title: decision,
              detail: notes ? `${currentUser.name}: ${notes}` : `Reviewed by ${currentUser.name}`,
              timestamp: nowTimestamp(),
              actor: currentUser.name,
            },
            ...n.history,
          ],
        };
      }),
    }));
    showToast(`NCR decision recorded: ${decision}`, 'info');
  };

  const assignNcr = (ncrId: string, assignee: string, dueDate: string) => {
    const target = state.ncrs.find((n) => n.id === ncrId);
    if (
      !target ||
      !userScope.ncrs.some((n) => n.id === ncrId) ||
      !canAssignNcr(currentUser.role, target.status) ||
      !assignee.trim() ||
      !dueDate
    ) return denied();
    const todayIso = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      ncrs: prev.ncrs.map((n) =>
        n.id === ncrId
          ? {
              ...n,
              assignedTo: assignee,
              assignedToId: resolveUserIdByName(state.users, assignee) ?? n.assignedToId,
              assignedBy: currentUser.name,
              assignedDate: formatLongDate(todayIso),
              dueDate,
              dueDisplay: formatShortDate(dueDate),
              updatedDisplay: formatShortDate(todayIso),
              status: 'In Progress',
              verificationResult: 'In Remediation',
              history: [
                {
                  id: `nh-${Date.now()}`,
                  title: 'Assigned to Owner',
                  detail: `${currentUser.name} assigned to ${assignee} (Due ${formatShortDate(dueDate)})`,
                  timestamp: nowTimestamp(),
                  actor: currentUser.name,
                },
                ...n.history,
              ],
            }
          : n
      ),
    }));
    showToast(`NCR assigned to ${assignee}`, 'success');
  };

  const submitNcrResolution = (
    ncrId: string,
    correctiveAction: string,
    afterImageUrl?: string,
    rootCause?: string
  ) => {
    const target = state.ncrs.find((n) => n.id === ncrId);
    if (
      !target ||
      !userScope.ncrs.some((n) => n.id === ncrId) ||
      !canSubmitNcrResolution(currentUser.role, target, currentUser.name) ||
      !correctiveAction.trim() ||
      !rootCause?.trim() ||
      (!afterImageUrl && target.evidenceAfter.length === 0)
    ) return denied();
    const todayIso = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      ncrs: prev.ncrs.map((n) => {
        if (n.id !== ncrId) return n;
        const newAfter = afterImageUrl
          ? [
              ...n.evidenceAfter,
              {
                id: `ev-after-${Date.now()}`,
                filename: `corrective_${n.code.toLowerCase()}.jpg`,
                url: afterImageUrl,
                caption: `Corrective Evidence (${formatLongDate(todayIso)})`,
                uploadedAt: formatLongDate(todayIso),
                kind: 'after' as const,
              },
            ]
          : n.evidenceAfter;
        return {
          ...n,
          status: 'Resolved',
          correctiveAction,
          rootCause: rootCause || n.rootCause,
          resolutionDate: formatLongDate(todayIso),
          resolvedBy: currentUser.name,
          updatedDisplay: formatShortDate(todayIso),
          verificationResult: 'Pending Sign-off',
          evidenceAfter: newAfter,
          history: [
            {
              id: `nh-${Date.now()}`,
              title: 'Resolution Submitted',
              detail: `${currentUser.name} submitted corrective action for QA/QC verification`,
              timestamp: nowTimestamp(),
              actor: currentUser.name,
            },
            ...n.history,
          ],
        };
      }),
    }));
    showToast('Corrective resolution submitted for QA/QC sign-off', 'success');
  };

  const verifyNcr = (ncrId: string, approved: boolean, notes: string) => {
    const target = state.ncrs.find((n) => n.id === ncrId);
    if (
      !target ||
      !userScope.ncrs.some((n) => n.id === ncrId) ||
      !canVerifyNcr(currentUser.role, target.status) ||
      !target.evidenceAfter.length ||
      !target.rootCause?.trim() ||
      (!approved && !notes.trim())
    ) return denied();
    const todayIso = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      ncrs: prev.ncrs.map((n) => {
        if (n.id !== ncrId) return n;
        const nextStatus: WorkflowStatus = approved ? 'Verified / Closed' : 'Reopened';
        return {
          ...n,
          status: nextStatus,
          updatedDisplay: formatShortDate(todayIso),
          verificationReviewer: currentUser.name,
          verificationResult: approved ? 'Approved & Closed' : 'Reopened — Failed Verification',
          verificationDate: formatLongDate(todayIso),
          reviewerNotes: notes || n.reviewerNotes,
          history: [
            {
              id: `nh-${Date.now()}`,
              title: approved ? 'Verified & Closed' : 'NCR Reopened',
              detail: notes
                ? `${currentUser.name}: ${notes}`
                : `${currentUser.name} marked as ${nextStatus}`,
              timestamp: nowTimestamp(),
              actor: currentUser.name,
            },
            ...n.history,
          ],
        };
      }),
    }));
    showToast(approved ? 'NCR verified and closed' : 'NCR reopened for rework', approved ? 'success' : 'warning');
  };

  const acknowledgePpeAlert = (alertId: string) => {
    if (
      !canReviewNcr(currentUser.role) ||
      !userScope.ppeEvents.some((event) => event.id === alertId) ||
      !state.ppeEvents.some((event) => event.id === alertId && event.status === 'Active Alert')
    ) return denied();
    setState((prev) => ({
      ...prev,
      ppeEvents: prev.ppeEvents.map((ev) =>
        ev.id === alertId ? { ...ev, status: 'Acknowledged' } : ev
      ),
    }));
    showToast('PPE alert acknowledged', 'info');
  };

  const convertPpeAlertToIssue = (alertId: string): Issue | null => {
    if (!canReviewNcr(currentUser.role)) return denied(), null;
    const alert = state.ppeEvents.find((e) => e.id === alertId);
    if (
      !alert ||
      !userScope.ppeEvents.some((event) => event.id === alertId) ||
      alert.status === 'Escalated to Issue' ||
      alert.violationType === 'Compliant Check'
    ) return denied(), null;
    const todayIso = new Date().toISOString().slice(0, 10);
    const created = createIssue({
      title: `${alert.violationType} at ${alert.cameraCode}`,
      type: 'Safety',
      category: 'PPE & Site Access',
      severity: alert.severity,
      projectId: alert.projectId,
      siteId: alert.siteId,
      areaName: alert.cameraLocation,
      floorName: 'Ground Access',
      workItemName: 'PPE Gate Compliance',
      locationNote: `${alert.cameraCode} · AI Confidence ${alert.confidence.toFixed(1)}%`,
      description: `Automated AI Vision PPE detection flagged ${alert.violationType.toLowerCase()} at ${alert.cameraLocation}.`,
      reportedBy: 'AI Vision PPE',
      assignedTo: 'Pham Quoc Huy',
      status: 'Assigned',
      createdAt: todayIso,
      evidence: [
        {
          id: `ev-ppe-${Date.now()}`,
          filename: `${alert.cameraCode.toLowerCase()}_capture.jpg`,
          url: alert.snapshotUrl,
          caption: `AI Vision capture (${alert.confidence.toFixed(1)}% confidence)`,
          uploadedAt: formatLongDate(todayIso),
          kind: 'inspection',
        },
      ],
    });
    setState((prev) => ({
      ...prev,
      ppeEvents: prev.ppeEvents.map((ev) =>
        ev.id === alertId
          ? { ...ev, status: 'Escalated to Issue', linkedIssueId: created.id }
          : ev
      ),
    }));
    return created;
  };

  const addUser: CqmsContextValue['addUser'] = (user) => {
    if (isReadOnlyRole(currentUser.role)) return denied();
    const initials = user.name
      .split(' ')
      .filter(Boolean)
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    const newUser: UserAccount = {
      ...user,
      id: `usr-${Date.now()}`,
      initials: initials || 'US',
      lastActive: 'Invited just now',
    };
    setState((prev) => ({ ...prev, users: [newUser, ...prev.users] }));
    showToast(`Added user ${user.name}`, 'success');
  };

  const toggleUserStatus = (userId: string) => {
    if (isReadOnlyRole(currentUser.role)) return denied();
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId ? { ...u, status: u.status === 'Active' ? 'Inactive' : 'Active' } : u
      ),
    }));
    showToast('User access updated', 'info');
  };

  const updateSettings = (patch: Partial<WorkspaceSettings>) => {
    if (isReadOnlyRole(currentUser.role)) return denied();
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
    showToast('Workspace settings saved', 'success');
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, unread: false } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, unread: false })),
    }));
  };

  const resetDemoData = () => {
    const fresh = { ...buildInitialPersistedState(), currentUserEmail: state.currentUserEmail };
    setState(fresh);
    setRoute({ screen: defaultScreenFor(currentUser.role) });
    showToast('Sample portfolio data restored', 'info');
  };

  return (
    <QualityContext.Provider
      value={{
        state: userScope,
        currentUser,
        route,
        selectedProjectId,
        selectProject: setSelectedProjectId,
        toast,
        dismissToast,
        showToast,
        navigate,
        login,
        logout,
        createProject,
        updateProject,
        archiveProject,
        createSite,
        updateSite,
        addSiteMember,
        removeSiteMember,
        createChecklist,
        updateChecklist,
        deleteChecklist,
        createIssue,
        assignIssue,
        escalateIssueToNcr,
        createNcr,
        reviewNcrDecision,
        assignNcr,
        submitNcrResolution,
        verifyNcr,
        acknowledgePpeAlert,
        convertPpeAlertToIssue,
        addUser,
        toggleUserStatus,
        updateSettings,
        markNotificationRead,
        markAllNotificationsRead,
        resetDemoData,
      }}
    >
      {children}
    </QualityContext.Provider>
  );
}

export function useQuality(): CqmsContextValue {
  const ctx = useContext(QualityContext);
  if (!ctx) throw new Error('useQuality must be used inside QualityProvider');
  return ctx;
}
