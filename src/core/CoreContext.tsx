import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { migrateRole, resolveUserIdByName } from '@/features/quality/roleUi';
import {
  CHECKLIST_TEMPLATES,
  INITIAL_ISSUES,
  INITIAL_NCRS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PPE_EVENTS,
  INITIAL_PROJECTS,
  INITIAL_SETTINGS,
  INITIAL_SITES,
  INITIAL_USERS,
} from '@/features/quality/data/seedData';
import {
  EVIDENCE_IMAGES,
  INITIAL_EVIDENCE,
  INITIAL_PPE_DETECTIONS,
} from '@/features/operations/data/sampleData';
import {
  AssistantMessage,
  CqmsUser,
  EvidenceItem as OpsEvidenceItem,
  IssueDraft,
  PpeDetection as OpsPpeDetection,
  QualityRecord,
} from '@/types/operations';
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

/**
 * Nguồn dữ liệu DUY NHẤT của toàn hệ thống (mọi workspace đọc/ghi qua đây).
 * - Một React context + một localStorage key.
 * - Users dùng chung: phân công công trường lưu tại sites.members (tab Thành viên
 *   bên Ban quản lý); scopes bên Operations được suy ra từ đó.
 */
export interface CoreState {
  isAuthenticated: boolean;
  currentUserEmail: string;
  // Vai trò đang đóng trong workspace Operations (demo chuyển vai).
  opsActiveUserId: string;
  projects: Project[];
  sites: Site[];
  issues: Issue[];
  ncrs: Ncr[];
  ppeEvents: PpeDetectionEvent[];
  users: UserAccount[];
  notifications: NotificationItem[];
  checklists: ChecklistTemplate[];
  settings: WorkspaceSettings;
  // Dữ liệu review PPE human-in-the-loop (workspace Operations).
  ppeDetections: OpsPpeDetection[];
  evidence: OpsEvidenceItem[];
  issueDraft: IssueDraft;
  assistantMessages: AssistantMessage[];
}

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'warning';
}

interface CoreContextValue {
  state: CoreState;
  currentUser: UserAccount;
  toast: ToastMessage | null;
  dismissToast: () => void;
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  login: (email: string) => boolean;
  logout: () => void;
  createProject: (input: Omit<Project, 'id'>) => Project;
  updateProject: (id: string, patch: Partial<Project>) => void;
  archiveProject: (id: string) => void;
  createSite: (input: Omit<Site, 'id' | 'areas'>) => Site;
  updateSite: (id: string, patch: Partial<Site>) => void;
  deleteSite: (id: string) => void;
  addSiteMember: (siteId: string, member: { userId: string; name: string; role: UserAccount['role']; assignedDate: string }) => void;
  removeSiteMember: (siteId: string, memberId: string) => void;
  updateUser: (userId: string, patch: Partial<Pick<UserAccount, 'name' | 'email' | 'role' | 'status'>>) => void;
  setUserSiteMemberships: (userId: string, siteIds: string[]) => void;
  createIssue: (input: Omit<Issue, 'id' | 'code' | 'history' | 'createdDisplay'>) => Issue;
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
  // Workspace Operations
  opsSetActiveUser: (userId: string) => void;
  opsSaveUser: (payload: Omit<CqmsUser, 'id' | 'initials' | 'createdDate'> & { id?: string }) => void;
  opsCreateRecord: (draft: IssueDraft, kind?: 'ISSUE' | 'NCR', customCode?: string) => QualityRecord | null;
  opsUpdateNcrStatus: (code: string, nextStatus: 'Closed' | 'In Progress', notes: string) => void;
  opsConfirmPpeDetection: (id: string) => QualityRecord | null;
  opsRejectPpeDetection: (id: string) => void;
  opsMarkPpeNeedsReview: (id: string) => void;
  opsSetIssueDraft: React.Dispatch<React.SetStateAction<IssueDraft>>;
  opsAppendAssistantMessages: (msgs: AssistantMessage[]) => void;
}

const STORAGE_KEY = 'cqms_core_v1';
// Bản lưu cũ của workspace Quality trước khi gộp — dùng làm dữ liệu khởi tạo.
const LEGACY_QUALITY_KEY = 'cqms_workspace_v1';

export const DEFAULT_OPS_DRAFT: IssueDraft = {
  projectId: 'prj-vn-01',
  siteId: 'site-hcm-01',
  title: '',
  issueType: 'Construction Quality',
  severity: '',
  location: '',
  description: '',
  attachedImageName: 'floor2-window-plaster.jpg',
  attachedImageUrl: EVIDENCE_IMAGES.wallPlaster,
};

const INITIAL_ASSISTANT_MESSAGES: AssistantMessage[] = [
  {
    id: 'msg-u1',
    sender: 'user',
    text: 'What issues are overdue?',
  },
  {
    id: 'msg-a1',
    sender: 'assistant',
    sourceType: 'system_records',
    scopeCountLabel: '1 record in permitted scope',
    text: 'There is 1 overdue NCR assigned within your authorized scope for PRJ-VN-01:',
    matchedRecords: [
      {
        code: 'NCR-2026-039 · Critical',
        title: 'Anchor bolt torque deviation on Truss T4',
        severity: 'Critical',
        dueDate: 'Due Dec 01',
        isOverdue: true,
      },
    ],
  },
  {
    id: 'msg-u2',
    sender: 'user',
    text: 'Find the relevant construction quality procedure.',
  },
  {
    id: 'msg-a2',
    sender: 'assistant',
    sourceType: 'reference_document',
    text: 'For Pier B-12 concrete cover verification, minimum cover before formwork closure must be 45mm measured at 600mm spacer intervals.',
    citation: {
      code: 'QCP-STR-04 (Rev 4)',
      title: 'Concrete Cover & Rebar Inspection',
      section: 'Section 3.2',
      guidance:
        'For Pier B-12 concrete cover verification, minimum cover before formwork closure must be 45mm measured at 600mm spacer intervals.',
    },
  },
];

// Người đóng vai mặc định bên Operations: QA/QC kiêm nhiệm 2 công trường.
const DEFAULT_OPS_ACTIVE_USER = 'usr-3';

function buildInitialCoreState(): CoreState {
  return {
    isAuthenticated: true,
    currentUserEmail: 'elena.vance@cqms.vn',
    opsActiveUserId: DEFAULT_OPS_ACTIVE_USER,
    projects: INITIAL_PROJECTS,
    sites: INITIAL_SITES,
    issues: INITIAL_ISSUES,
    ncrs: INITIAL_NCRS,
    ppeEvents: INITIAL_PPE_EVENTS,
    users: INITIAL_USERS,
    notifications: INITIAL_NOTIFICATIONS,
    checklists: CHECKLIST_TEMPLATES,
    settings: INITIAL_SETTINGS,
    ppeDetections: INITIAL_PPE_DETECTIONS,
    evidence: INITIAL_EVIDENCE,
    issueDraft: DEFAULT_OPS_DRAFT,
    assistantMessages: INITIAL_ASSISTANT_MESSAGES,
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

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function initialsFromName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'US';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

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
  // Trạng thái mới (3 loại đã chốt) giữ nguyên — chỉ đổi tên trạng thái cũ.
  if (status === 'Pending Start' || status === 'Under Construction' || status === 'Handed Over') {
    return status;
  }
  return SITE_STATUS_MAP[status] ?? 'Under Construction';
}

// Export để kiểm thử migration (không dùng trực tiếp trong UI).
export function loadInitialState(): CoreState {
  const base = buildInitialCoreState();
  try {
    const fromLegacy = !localStorage.getItem(STORAGE_KEY) && !!localStorage.getItem(LEGACY_QUALITY_KEY);
    const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_QUALITY_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<CoreState>;
    if (!parsed || !Array.isArray(parsed.projects) || !Array.isArray(parsed.issues)) return base;
    // Nâng cấp từ key cũ (trước khi gộp store): danh sách user và phân công thành viên
    // trong dữ liệu cũ thiếu/lệch so với seed → lấy nguyên phiên bản seed mới,
    // chỉ giữ lại user do người dùng tự tạo (email không có trong seed).
    const users = fromLegacy
      ? [
          ...base.users,
          ...(parsed.users ?? [])
            .filter((u) => !base.users.some((b) => b.email === u.email))
            .map(migrateRole),
        ]
      : (parsed.users ?? base.users).map(migrateRole);
    const missing = fromLegacy
      ? []
      : base.users.filter((u) => !users.some((x) => x.email === u.email));
    // Công trường mẫu: dữ liệu cũ lưu thiếu members → lấy nguyên từ seed khi nâng cấp;
    // dữ liệu mới (đã gộp store) giữ nguyên để tôn trọng phân công Ban quản lý đã chỉnh.
    const sites = (parsed.sites ?? base.sites).map((s) => {
      const seeded = base.sites.find((b) => b.id === s.id);
      return {
        ...s,
        members: fromLegacy && seeded ? seeded.members : s.members ?? seeded?.members ?? [],
        status: migrateSiteStatus(s.status),
      };
    });
    // NCR mẫu tạo trước khi có liên kết checklist → lấy nguyên phiên bản mới từ seed.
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
      checklists: parsed.checklists ?? base.checklists,
      // Dữ liệu riêng workspace Operations: giữ nếu có, ngược lại dùng seed.
      ppeDetections: parsed.ppeDetections ?? base.ppeDetections,
      evidence: parsed.evidence ?? base.evidence,
      issueDraft: parsed.issueDraft ?? base.issueDraft,
      assistantMessages: parsed.assistantMessages ?? base.assistantMessages,
      opsActiveUserId: parsed.opsActiveUserId ?? base.opsActiveUserId,
    };
  } catch {
    return base;
  }
}

const CoreContext = createContext<CoreContextValue | null>(null);

export function CoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<CoreState>(loadInitialState);
  const [toast, setToast] = useState<ToastMessage | null>(null);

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

  const showToast = (text: string, tone: ToastMessage['tone'] = 'success') => {
    setToast({ id: String(Date.now()), text, tone });
  };
  const dismissToast = () => setToast(null);
  const denied = () => showToast('Your role cannot perform this action', 'warning');

  const currentUser =
    state.users.find((u) => u.email.toLowerCase() === state.currentUserEmail.toLowerCase()) ||
    state.users[0];

  const login = (email: string): boolean => {
    const matched = state.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!matched || matched.status !== 'Active') {
      return false;
    }
    setState((prev) => ({ ...prev, isAuthenticated: true, currentUserEmail: matched.email }));
    showToast(`Signed in as ${matched.name}`, 'info');
    return true;
  };

  const logout = () => {
    setState((prev) => ({ ...prev, isAuthenticated: false }));
  };

  const createProject = (input: Omit<Project, 'id'>): Project => {
    if (currentUser.role === 'Director') return denied() as never;
    const created: Project = { ...input, id: `prj-${Date.now()}` };
    setState((prev) => ({ ...prev, projects: [created, ...prev.projects] }));
    showToast(`Project ${created.code} created`, 'success');
    return created;
  };

  const updateProject = (id: string, patch: Partial<Project>) => {
    if (currentUser.role === 'Director') return denied() as never;
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
    showToast('Project details updated', 'success');
  };

  const archiveProject = (id: string) => {
    if (currentUser.role === 'Director') return denied() as never;
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === id ? { ...p, status: 'Archived' } : p)),
    }));
    showToast('Project archived', 'warning');
  };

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

  // Xóa công trình — chỉ cho phép với công trường ở trạng thái Chờ khởi công.
  const deleteSite = (id: string) => {
    if (currentUser.role !== 'Director') return denied() as never;
    const site = state.sites.find((s) => s.id === id);
    if (!site) return denied() as never;
    // Sai trạng thái: báo đúng lý do, không phải lỗi vai trò.
    if (site.status !== 'Pending Start') {
      showToast('Only sites pending start can be deleted', 'warning');
      return;
    }
    setState((prev) => ({
      ...prev,
      sites: prev.sites.filter((s) => s.id !== id),
    }));
    showToast(`Site ${site.code} deleted`, 'warning');
  };

  const addSiteMember: CoreContextValue['addSiteMember'] = (siteId, member) => {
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

  const removeSiteMember: CoreContextValue['removeSiteMember'] = (siteId, memberId) => {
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

  // Đồng bộ phân công của một user theo danh sách site mục tiêu (dùng bởi OperationsUserForm).
  const setUserSiteMemberships = (userId: string, siteIds: string[]) => {
    setState((prev) => {
      const user = prev.users.find((u) => u.id === userId);
      if (!user) return prev;
      return {
        ...prev,
        sites: prev.sites.map((s) => {
          const has = (s.members ?? []).some((m) => m.userId === userId);
          const should = siteIds.includes(s.id);
          if (has && !should) {
            return { ...s, members: (s.members ?? []).filter((m) => m.userId !== userId) };
          }
          if (!has && should) {
            return {
              ...s,
              members: [
                ...(s.members ?? []),
                {
                  id: `mem-${Date.now()}-${s.id}`,
                  userId,
                  name: user.name,
                  role: user.role,
                  assignedDate: todayIso(),
                },
              ],
            };
          }
          return s;
        }),
      };
    });
  };

  const updateUser = (
    userId: string,
    patch: Partial<Pick<UserAccount, 'name' | 'email' | 'role' | 'status'>>
  ) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, ...patch } : u)),
    }));
  };

  const createChecklist: CoreContextValue['createChecklist'] = (input) => {
    const created: ChecklistTemplate = { ...input, id: `ckl-${Date.now()}` };
    setState((prev) => ({ ...prev, checklists: [created, ...prev.checklists] }));
    showToast(`Checklist ${created.code} created`, 'success');
    return created;
  };

  const updateChecklist: CoreContextValue['updateChecklist'] = (id, patch) => {
    setState((prev) => ({
      ...prev,
      checklists: prev.checklists.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
    showToast('Checklist updated', 'success');
  };

  const deleteChecklist: CoreContextValue['deleteChecklist'] = (id) => {
    setState((prev) => ({ ...prev, checklists: prev.checklists.filter((c) => c.id !== id) }));
    showToast('Checklist deleted', 'info');
  };

  const createIssue = (input: Omit<Issue, 'id' | 'code' | 'history' | 'createdDisplay'>): Issue => {
    if (!(currentUser.role === 'Technical Officer' || currentUser.role === 'QA/QC Engineer')) {
      return denied() as never;
    }
    const project = state.projects.find((p) => p.id === input.projectId);
    const site = state.sites.find((s) => s.id === input.siteId);
    if (!project || !site || site.projectId !== project.id) {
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

  const assignIssue = (issueId: string, assignee: string) => {
    if (currentUser.role !== 'Site Manager') return denied();
    if (!assignee.trim()) return denied();
    setState((prev) => ({
      ...prev,
      issues: prev.issues.map((iss) =>
        iss.id === issueId
          ? {
              ...iss,
              assignedTo: assignee,
              assignedToId: resolveUserIdByName(prev.users, assignee) ?? iss.assignedToId,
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
    if (currentUser.role !== 'QA/QC Engineer') return denied(), null;
    const issue = state.issues.find((i) => i.id === issueId);
    if (!issue || issue.relatedNcrId) return denied(), null;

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
      createdAt: issue.createdAt,
      createdDisplay: formatLongDate(issue.createdAt),
      updatedDisplay: formatShortDate(todayIso()),
      assignedTo: assignedTo || 'Unassigned',
      assignedToId: isAssigned ? resolveUserIdByName(state.users, assignedTo) : undefined,
      assignedBy: currentUser.name,
      assignedDate: formatLongDate(todayIso()),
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
                ? resolveUserIdByName(prev.users, assignedTo) ?? i.assignedToId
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

  const createNcr: CoreContextValue['createNcr'] = (input) => {
    if (currentUser.role !== 'QA/QC Engineer') return denied() as never;
    const project = state.projects.find((p) => p.id === input.projectId);
    const site = state.sites.find((s) => s.id === input.siteId);
    if (
      !project ||
      !site ||
      site.projectId !== project.id ||
      !input.title.trim() ||
      !input.dueDate
    ) return denied() as never;
    const nextNcrNum = 42 + state.ncrs.length;
    const code = `NCR-2026-${String(nextNcrNum).padStart(3, '0')}`;
    const today = todayIso();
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
      createdAt: today,
      createdDisplay: formatLongDate(today),
      updatedDisplay: formatShortDate(today),
      assignedTo: input.assignedTo || 'Unassigned',
      assignedToId: resolveUserIdByName(state.users, input.assignedTo || ''),
      assignedBy: currentUser.name,
      assignedDate: isAssigned ? formatLongDate(today) : '—',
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

  const reviewNcrDecision: CoreContextValue['reviewNcrDecision'] = (
    ncrId,
    decision,
    notes,
    assignee
  ) => {
    if (currentUser.role !== 'QA/QC Engineer') return denied();
    const target = state.ncrs.find((n) => n.id === ncrId);
    if (!target || target.status !== 'Pending Review') {
      return denied();
    }
    setState((prev) => ({
      ...prev,
      ncrs: prev.ncrs.map((n) => {
        if (n.id !== ncrId) return n;
        let nextStatus: WorkflowStatus = n.status;
        let resultText = n.verificationResult;
        let nextAssignee = n.assignedTo;

        if (decision === 'Confirm and Proceed') {
          nextStatus = assignee && assignee !== 'Unassigned' ? 'Assigned' : 'In Progress';
          nextAssignee = assignee && assignee !== 'Unassigned' ? assignee : 'Nguyễn Văn Minh';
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
          assignedToId: resolveUserIdByName(prev.users, nextAssignee) ?? n.assignedToId,
          assignedBy: currentUser.name,
          assignedDate: formatLongDate(todayIso()),
          updatedDisplay: formatShortDate(todayIso()),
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
      currentUser.role !== 'Site Manager' ||
      !['Assigned', 'In Progress', 'Reopened'].includes(target.status) ||
      !assignee.trim() ||
      !dueDate
    ) return denied();
    setState((prev) => ({
      ...prev,
      ncrs: prev.ncrs.map((n) =>
        n.id === ncrId
          ? {
              ...n,
              assignedTo: assignee,
              assignedToId: resolveUserIdByName(prev.users, assignee) ?? n.assignedToId,
              assignedBy: currentUser.name,
              assignedDate: formatLongDate(todayIso()),
              dueDate,
              dueDisplay: formatShortDate(dueDate),
              updatedDisplay: formatShortDate(todayIso()),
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
    const allowed =
      (currentUser.role === 'Site Manager' || currentUser.role === 'Technical Officer') &&
      (!target || ['Assigned', 'In Progress', 'Reopened'].includes(target.status)) &&
      (currentUser.role !== 'Technical Officer' || target?.assignedTo === currentUser.name);
    if (
      !target ||
      !allowed ||
      !correctiveAction.trim() ||
      !rootCause?.trim() ||
      (!afterImageUrl && target.evidenceAfter.length === 0)
    ) return denied();
    const today = todayIso();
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
                caption: `Corrective Evidence (${formatLongDate(today)})`,
                uploadedAt: formatLongDate(today),
                kind: 'after' as const,
              },
            ]
          : n.evidenceAfter;
        return {
          ...n,
          status: 'Resolved',
          correctiveAction,
          rootCause: rootCause || n.rootCause,
          resolutionDate: formatLongDate(today),
          resolvedBy: currentUser.name,
          updatedDisplay: formatShortDate(today),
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
      currentUser.role !== 'QA/QC Engineer' ||
      target.status !== 'Resolved' ||
      !target.evidenceAfter.length ||
      !target.rootCause?.trim() ||
      (!approved && !notes.trim())
    ) return denied();
    const today = todayIso();
    setState((prev) => ({
      ...prev,
      ncrs: prev.ncrs.map((n) => {
        if (n.id !== ncrId) return n;
        const nextStatus: WorkflowStatus = approved ? 'Verified / Closed' : 'Reopened';
        return {
          ...n,
          status: nextStatus,
          updatedDisplay: formatShortDate(today),
          verificationReviewer: currentUser.name,
          verificationResult: approved ? 'Approved & Closed' : 'Reopened — Failed Verification',
          verificationDate: formatLongDate(today),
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
    if (currentUser.role !== 'QA/QC Engineer') return denied();
    const alert = state.ppeEvents.find((e) => e.id === alertId);
    if (!alert || alert.status !== 'Active Alert') return denied();
    setState((prev) => ({
      ...prev,
      ppeEvents: prev.ppeEvents.map((ev) =>
        ev.id === alertId ? { ...ev, status: 'Acknowledged' } : ev
      ),
    }));
    showToast('PPE alert acknowledged', 'info');
  };

  const convertPpeAlertToIssue = (alertId: string): Issue | null => {
    if (currentUser.role !== 'QA/QC Engineer') return denied(), null;
    const alert = state.ppeEvents.find((e) => e.id === alertId);
    if (
      !alert ||
      alert.status === 'Escalated to Issue' ||
      alert.violationType === 'Compliant Check'
    ) return denied(), null;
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
      assignedTo: 'Phạm Quốc Huy',
      status: 'Assigned',
      createdAt: todayIso(),
      evidence: [
        {
          id: `ev-ppe-${Date.now()}`,
          filename: `${alert.cameraCode.toLowerCase()}_capture.jpg`,
          url: alert.snapshotUrl,
          caption: `AI Vision capture (${alert.confidence.toFixed(1)}% confidence)`,
          uploadedAt: formatLongDate(todayIso()),
          kind: 'inspection',
        },
      ],
    });
    if (!created || !created.id) return null;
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

  const addUser: CoreContextValue['addUser'] = (user) => {
    const newUser: UserAccount = {
      ...user,
      id: `usr-${Date.now()}`,
      initials: initialsFromName(user.name),
      lastActive: 'Invited just now',
    };
    setState((prev) => ({ ...prev, users: [newUser, ...prev.users] }));
    showToast(`Added user ${user.name}`, 'success');
  };

  const toggleUserStatus = (userId: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId ? { ...u, status: u.status === 'Active' ? 'Inactive' : 'Active' } : u
      ),
    }));
    showToast('User access updated', 'info');
  };

  const updateSettings = (patch: Partial<WorkspaceSettings>) => {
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
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(LEGACY_QUALITY_KEY);
    setState((prev) => ({ ...buildInitialCoreState(), currentUserEmail: prev.currentUserEmail }));
    showToast('Sample portfolio data restored', 'info');
  };

  // ===== Workspace Operations =====

  const opsSetActiveUser = (userId: string) => {
    setState((prev) => ({ ...prev, opsActiveUserId: userId }));
  };

  // Lưu user từ form Operations: cập nhật hồ sơ + đồng bộ phân công công trường
  // (nguồn duy nhất của scopes là sites.members).
  const opsSaveUser: CoreContextValue['opsSaveUser'] = (payload) => {
    const targetSiteIds =
      payload.role === 'Director'
        ? state.sites.map((s) => s.id)
        : payload.scopes.flatMap((s) => s.siteIds);
    if (payload.id) {
      updateUser(payload.id, {
        name: payload.fullName,
        email: payload.email,
        role: payload.role,
        status: payload.status === 'Active' ? 'Active' : 'Inactive',
      });
      setUserSiteMemberships(payload.id, targetSiteIds);
      showToast(`Updated access for ${payload.fullName}`, 'success');
    } else {
      const newUser: UserAccount = {
        id: `usr-${Date.now()}`,
        name: payload.fullName,
        email: payload.email,
        role: payload.role,
        status: payload.status === 'Active' ? 'Active' : 'Inactive',
        assignedProject: '',
        initials: initialsFromName(payload.fullName),
        lastActive: 'Invited just now',
      };
      setState((prev) => ({ ...prev, users: [newUser, ...prev.users] }));
      setUserSiteMemberships(newUser.id, targetSiteIds);
      showToast(`Added user ${payload.fullName}`, 'success');
    }
  };

  const opsUpdateNcrStatus: CoreContextValue['opsUpdateNcrStatus'] = (code, nextStatus, notes) => {
    setState((prev) => ({
      ...prev,
      ncrs: prev.ncrs.map((n) =>
        n.code === code
          ? nextStatus === 'Closed'
            ? {
                ...n,
                status: 'Verified / Closed',
                reviewerNotes: notes,
                verificationResult: 'Approved & Closed',
                verificationReviewer: currentUser.name,
                verificationDate: formatLongDate(todayIso()),
                isOverdue: false,
                updatedDisplay: formatShortDate(todayIso()),
              }
            : {
                ...n,
                status: 'In Progress',
                reviewerNotes: notes,
                verificationResult: 'In Remediation',
                updatedDisplay: formatShortDate(todayIso()),
              }
          : n
      ),
    }));
  };

  const opsSetIssueDraft: React.Dispatch<React.SetStateAction<IssueDraft>> = (updater) => {
    setState((prev) => ({
      ...prev,
      issueDraft: typeof updater === 'function' ? updater(prev.issueDraft) : updater,
    }));
  };

  const opsAppendAssistantMessages = (msgs: AssistantMessage[]) => {
    setState((prev) => ({
      ...prev,
      assistantMessages: [...prev.assistantMessages, ...msgs],
    }));
  };

  const opsRejectPpeDetection = (id: string) => {
    setState((prev) => ({
      ...prev,
      ppeDetections: prev.ppeDetections.map((d) =>
        d.id === id
          ? {
              ...d,
              reviewStatus: 'rejected',
              reviewedBy: `${currentUser.name} (${currentUser.role})`,
            }
          : d
      ),
    }));
  };

  const opsMarkPpeNeedsReview = (id: string) => {
    setState((prev) => ({
      ...prev,
      ppeDetections: prev.ppeDetections.map((d) =>
        d.id === id ? { ...d, reviewStatus: 'needs_review' } : d
      ),
    }));
  };

  const opsConfirmPpeDetection = (id: string): QualityRecord | null => {
    const det = state.ppeDetections.find((d) => d.id === id);
    if (!det || det.reviewStatus === 'confirmed') return null;
    const site =
      state.sites.find(
        (s) => s.projectId === det.projectId && s.name.toLowerCase().includes(det.siteName.toLowerCase())
      ) ?? state.sites.find((s) => s.projectId === det.projectId);
    const issue = createIssue({
      title: det.proposedTitle,
      type: 'Safety',
      category: 'PPE & Site Access',
      severity: det.proposedSeverity,
      projectId: det.projectId,
      siteId: site?.id ?? '',
      areaName: det.siteName,
      floorName: 'Ground Access',
      workItemName: 'PPE Gate Compliance',
      locationNote: det.location,
      description: `Human-confirmed AI Vision PPE detection (${det.detectionLabel}) at ${det.location}. Evidence: ${det.imageFileName}.`,
      reportedBy: currentUser.name,
      assignedTo: 'Unassigned',
      status: 'Assigned',
      createdAt: todayIso(),
      evidence: [
        {
          id: `ev-ppe-${Date.now()}`,
          filename: det.imageFileName,
          url: det.imageUrl,
          caption: `AI Vision capture (${det.modelConfidence}% confidence)`,
          uploadedAt: formatLongDate(todayIso()),
          kind: 'inspection',
        },
      ],
    });
    if (!issue || !issue.id) return null;
    setState((prev) => ({
      ...prev,
      ppeDetections: prev.ppeDetections.map((d) =>
        d.id === id
          ? {
              ...d,
              reviewStatus: 'confirmed',
              reviewedBy: `${currentUser.name} (${currentUser.role})`,
              createdIssueCode: issue.code,
            }
          : d
      ),
    }));
    return issueRecordToQualityRecord(issue, state);
  };

  const opsCreateRecord: CoreContextValue['opsCreateRecord'] = (draft, kind = 'ISSUE') => {
    const dueDate = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
    const category: Issue['category'] =
      draft.issueType === 'Safety / PPE'
        ? 'PPE & Site Access'
        : draft.issueType === 'MEP / Installation'
          ? 'MEP & Electrical'
          : 'Structural Concrete';
    if (kind === 'NCR') {
      const ncr = createNcr({
        title: draft.title.trim() || 'Untitled Site Issue',
        projectId: draft.projectId,
        siteId: draft.siteId,
        category,
        severity: (draft.severity || 'Major') as Issue['severity'],
        locationSummary: draft.location.trim() || 'Site General Area',
        description: draft.description.trim() || 'Logged from CQMS workspace.',
        assignedTo: 'Unassigned',
        dueDate,
      });
      return ncr && ncr.id ? ncrRecordToQualityRecord(ncr, state) : null;
    }
    const issue = createIssue({
      title: draft.title.trim() || 'Untitled Site Issue',
      type:
        draft.issueType === 'Safety / PPE'
          ? 'Safety'
          : draft.issueType === 'MEP / Installation'
            ? 'MEP'
            : 'Quality',
      category,
      severity: (draft.severity || 'Major') as Issue['severity'],
      projectId: draft.projectId,
      siteId: draft.siteId,
      areaName: draft.location.trim() || 'Site General Area',
      floorName: '—',
      workItemName: 'Field Report',
      locationNote: draft.location.trim() || 'Site General Area',
      description: draft.description.trim() || 'Logged from CQMS workspace.',
      reportedBy: currentUser.name,
      assignedTo: 'Unassigned',
      status: 'Pending Review',
      createdAt: todayIso(),
      evidence: draft.attachedImageUrl
        ? [
            {
              id: `ev-${Date.now()}`,
              filename: draft.attachedImageName || 'site-photo.jpg',
              url: draft.attachedImageUrl,
              caption: 'Attached evidence photo',
              uploadedAt: formatLongDate(todayIso()),
              kind: 'inspection',
            },
          ]
        : [],
    });
    return issue && issue.id ? issueRecordToQualityRecord(issue, state) : null;
  };

  return (
    <CoreContext.Provider
      value={{
        state,
        currentUser,
        toast,
        dismissToast,
        showToast,
        login,
        logout,
        createProject,
        updateProject,
        archiveProject,
        createSite,
        updateSite,
        deleteSite,
        addSiteMember,
        removeSiteMember,
        updateUser,
        setUserSiteMemberships,
        createIssue,
        createChecklist,
        updateChecklist,
        deleteChecklist,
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
        opsSetActiveUser,
        opsSaveUser,
        opsCreateRecord,
        opsUpdateNcrStatus,
        opsConfirmPpeDetection,
        opsRejectPpeDetection,
        opsMarkPpeNeedsReview,
        opsSetIssueDraft,
        opsAppendAssistantMessages,
      }}
    >
      {children}
    </CoreContext.Provider>
  );
}

// ===== Bộ map sang view model QualityRecord của workspace Operations =====
// Các bản ghi hiển thịOperations được SUY RA từ issues/ncrs của store chung.
export function issueRecordToQualityRecord(issue: Issue, state: CoreState): QualityRecord {
  const project = state.projects.find((p) => p.id === issue.projectId);
  const site = state.sites.find((s) => s.id === issue.siteId);
  const closed = issue.status === 'Verified / Closed' || issue.status === 'Rejected / False Positive';
  return {
    id: issue.id,
    code: issue.code,
    kind: 'ISSUE',
    title: issue.title,
    description: issue.description,
    projectId: issue.projectId,
    projectCode: project?.code ?? '—',
    projectName: (project?.name ?? '—').split(' — ')[0],
    siteId: issue.siteId,
    siteCode: site?.code ?? '—',
    siteName: site?.name ?? '—',
    location: issue.locationNote || [issue.areaName, issue.floorName, issue.workItemName].filter(Boolean).join(' · '),
    category: issue.category,
    severity: issue.severity,
    assignedTo: issue.assignedTo,
    status: toOpsStatus(issue.status),
    createdDate: issue.createdDisplay,
    dueDate: issue.dueDate ? formatLongDate(issue.dueDate) : '—',
    isOverdue:
      !closed && !!issue.dueDate && issue.dueDate < todayIso(),
    originalPhotoUrl: issue.evidence[0]?.url,
  };
}

export function ncrRecordToQualityRecord(ncr: Ncr, state: CoreState): QualityRecord {
  const project = state.projects.find((p) => p.id === ncr.projectId);
  const site = state.sites.find((s) => s.id === ncr.siteId);
  return {
    id: ncr.id,
    code: ncr.code,
    kind: 'NCR',
    title: ncr.title,
    description: ncr.description,
    projectId: ncr.projectId,
    projectCode: project?.code ?? '—',
    projectName: (project?.name ?? '—').split(' — ')[0],
    siteId: ncr.siteId,
    siteCode: site?.code ?? '—',
    siteName: site?.name ?? '—',
    location: ncr.locationSummary,
    category: ncr.category,
    severity: ncr.severity,
    assignedTo: ncr.assignedTo,
    status: toOpsStatus(ncr.status),
    createdDate: ncr.createdDisplay,
    dueDate: ncr.dueDisplay || formatLongDate(ncr.dueDate),
    isOverdue: ncr.isOverdue,
    originalPhotoUrl: ncr.evidenceBefore[0]?.url,
    correctivePhotoUrl: ncr.evidenceAfter[0]?.url,
    correctiveSummary: ncr.correctiveAction,
    verificationNotes: ncr.reviewerNotes,
  };
}

function toOpsStatus(status: WorkflowStatus): QualityRecord['status'] {
  switch (status) {
    case 'Verified / Closed':
    case 'Rejected / False Positive':
      return 'Closed';
    case 'Draft':
      return 'Pending Review';
    case 'Reopened':
      return 'In Progress';
    default:
      return status;
  }
}

export function useCore(): CoreContextValue {
  const ctx = useContext(CoreContext);
  if (!ctx) throw new Error('useCore must be used within CoreProvider');
  return ctx;
}
