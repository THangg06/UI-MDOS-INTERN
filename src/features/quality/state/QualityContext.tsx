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
  scopeWorkspace,
} from '@/features/quality/roleUi';
import { useCore, type CoreState, type ToastMessage } from '@/core/CoreContext';
import {
  ChecklistTemplate,
  Issue,
  Ncr,
  Project,
  ScreenRoute,
  Site,
  UserAccount,
  WorkspaceSettings,
} from '@/types/quality';

/**
 * Adapter UI của workspace Quality: giữ state giao diện (route, công trường đang chọn),
 * còn toàn bộ dữ liệu + nghiệp vụ đọc/ghi qua CoreContext (một nguồn duy nhất).
 */
interface CqmsContextValue {
  // Dữ liệu trong phạm vi phân công của user (scopeWorkspace lọc từ CoreState).
  state: CoreState;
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
  deleteSite: (id: string) => void;
  addSiteMember: (siteId: string, member: { userId: string; name: string; role: UserAccount['role']; assignedDate: string }) => void;
  removeSiteMember: (siteId: string, memberId: string) => void;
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
}

const QualityContext = createContext<CqmsContextValue | null>(null);

export function QualityProvider({ children }: { children: React.ReactNode }) {
  const core = useCore();
  const { state: coreState, currentUser } = core;

  const userScope = scopeWorkspace(coreState, currentUser);

  const [route, setRoute] = useState<ScreenRoute>(() => {
    if (!coreState.isAuthenticated) return { screen: 'login' };
    return { screen: defaultScreenFor(currentUser?.role ?? 'Director') };
  });

  // Công trường đang chọn: giữ khi chuyển màn. QA/QC mặc định "Tất cả";
  // Chỉ huy trưởng / Cán bộ kỹ thuật mặc định công trường đầu tiên được phân công.
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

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
    const matched = coreState.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!matched || matched.status !== 'Active' || !core.login(email)) {
      return false;
    }
    setRoute({ screen: defaultScreenFor(matched.role) });
    // Luôn chọn 1 công trường sau khi đăng nhập (mặc định: đầu tiên trong danh sách được phân công).
    // Ưu tiên công trường user được gán qua tab Thành viên; fallback theo assignedProject.
    const memberSite = coreState.sites.find((s) => (s.members ?? []).some((m) => m.userId === matched.id));
    const assignedCode = matched.assignedProject.match(/PRJ-[A-Z]+-\d+/)?.[0];
    const firstAssigned =
      (memberSite && coreState.projects.find((p) => p.id === memberSite.projectId)?.id) ??
      coreState.projects.find((p) => p.code === assignedCode)?.id ??
      coreState.projects[0]?.id ??
      null;
    setSelectedProjectId(firstAssigned);
    return true;
  };

  const logout = () => {
    core.logout();
    setRoute({ screen: 'login' });
  };

  // Chặn ghi nhận tại site ngoài phạm vi được phân công (trước khi gọi core).
  const createIssue: CqmsContextValue['createIssue'] = (input) => {
    if (!canRecordFinding(currentUser.role)) return core.showToast('Your role cannot perform this action', 'warning') as never;
    if (
      !userScope.projects.some((p) => p.id === input.projectId) ||
      !userScope.sites.some((s) => s.id === input.siteId)
    ) {
      return core.showToast('Your role cannot perform this action', 'warning') as never;
    }
    return core.createIssue(input);
  };

  const createNcr: CqmsContextValue['createNcr'] = (input) => {
    if (
      !userScope.projects.some((p) => p.id === input.projectId) ||
      !userScope.sites.some((s) => s.id === input.siteId)
    ) {
      return core.showToast('Your role cannot perform this action', 'warning') as never;
    }
    return core.createNcr(input);
  };

  const inScopeIssue = (issueId: string) => userScope.issues.some((i) => i.id === issueId);
  const inScopeNcr = (ncrId: string) => userScope.ncrs.some((n) => n.id === ncrId);

  const assignIssue: CqmsContextValue['assignIssue'] = (issueId, assignee) => {
    if (!canAssignWork(currentUser.role) || !inScopeIssue(issueId) || !assignee.trim()) {
      return core.showToast('Your role cannot perform this action', 'warning');
    }
    core.assignIssue(issueId, assignee);
  };

  const escalateIssueToNcr: CqmsContextValue['escalateIssueToNcr'] = (issueId, dueDate, assignedTo) => {
    if (!canReviewNcr(currentUser.role) || !inScopeIssue(issueId)) {
      return core.showToast('Your role cannot perform this action', 'warning'), null;
    }
    return core.escalateIssueToNcr(issueId, dueDate, assignedTo);
  };

  const reviewNcrDecision: CqmsContextValue['reviewNcrDecision'] = (ncrId, decision, notes, assignee) => {
    const target = coreState.ncrs.find((n) => n.id === ncrId);
    if (
      !target ||
      !inScopeNcr(ncrId) ||
      !canReviewNcrRecord(currentUser.role, target.status)
    ) {
      return core.showToast('Your role cannot perform this action', 'warning');
    }
    core.reviewNcrDecision(ncrId, decision, notes, assignee);
  };

  const assignNcr: CqmsContextValue['assignNcr'] = (ncrId, assignee, dueDate) => {
    const target = coreState.ncrs.find((n) => n.id === ncrId);
    if (
      !target ||
      !inScopeNcr(ncrId) ||
      !canAssignNcr(currentUser.role, target.status) ||
      !assignee.trim() ||
      !dueDate
    ) {
      return core.showToast('Your role cannot perform this action', 'warning');
    }
    core.assignNcr(ncrId, assignee, dueDate);
  };

  const submitNcrResolution: CqmsContextValue['submitNcrResolution'] = (ncrId, correctiveAction, afterImageUrl, rootCause) => {
    const target = coreState.ncrs.find((n) => n.id === ncrId);
    if (
      !target ||
      !inScopeNcr(ncrId) ||
      !canSubmitNcrResolution(currentUser.role, target, currentUser.name) ||
      !correctiveAction.trim() ||
      !rootCause?.trim() ||
      (!afterImageUrl && target.evidenceAfter.length === 0)
    ) {
      return core.showToast('Your role cannot perform this action', 'warning');
    }
    core.submitNcrResolution(ncrId, correctiveAction, afterImageUrl, rootCause);
  };

  const verifyNcr: CqmsContextValue['verifyNcr'] = (ncrId, approved, notes) => {
    const target = coreState.ncrs.find((n) => n.id === ncrId);
    if (
      !target ||
      !inScopeNcr(ncrId) ||
      !canVerifyNcr(currentUser.role, target.status) ||
      !target.evidenceAfter.length ||
      !target.rootCause?.trim() ||
      (!approved && !notes.trim())
    ) {
      return core.showToast('Your role cannot perform this action', 'warning');
    }
    core.verifyNcr(ncrId, approved, notes);
  };

  const acknowledgePpeAlert: CqmsContextValue['acknowledgePpeAlert'] = (alertId) => {
    if (
      !canReviewNcr(currentUser.role) ||
      !userScope.ppeEvents.some((event) => event.id === alertId) ||
      !coreState.ppeEvents.some((event) => event.id === alertId && event.status === 'Active Alert')
    ) {
      return core.showToast('Your role cannot perform this action', 'warning');
    }
    core.acknowledgePpeAlert(alertId);
  };

  const convertPpeAlertToIssue: CqmsContextValue['convertPpeAlertToIssue'] = (alertId) => {
    const alert = coreState.ppeEvents.find((e) => e.id === alertId);
    if (
      !canReviewNcr(currentUser.role) ||
      !alert ||
      !userScope.ppeEvents.some((event) => event.id === alertId) ||
      alert.status === 'Escalated to Issue' ||
      alert.violationType === 'Compliant Check'
    ) {
      return core.showToast('Your role cannot perform this action', 'warning'), null;
    }
    return core.convertPpeAlertToIssue(alertId);
  };

  const createSite: CqmsContextValue['createSite'] = (input) => {
    if (currentUser.role !== 'Director') return core.showToast('Your role cannot perform this action', 'warning') as never;
    return core.createSite(input);
  };

  const updateSite: CqmsContextValue['updateSite'] = (id, patch) => {
    if (currentUser.role !== 'Director') return core.showToast('Your role cannot perform this action', 'warning');
    core.updateSite(id, patch);
  };

  const createProject: CqmsContextValue['createProject'] = (input) => {
    if (isReadOnlyRole(currentUser.role)) return core.showToast('Your role cannot perform this action', 'warning') as never;
    return core.createProject(input);
  };

  const updateProject: CqmsContextValue['updateProject'] = (id, patch) => {
    if (isReadOnlyRole(currentUser.role)) return core.showToast('Your role cannot perform this action', 'warning');
    core.updateProject(id, patch);
  };

  const archiveProject: CqmsContextValue['archiveProject'] = (id) => {
    if (isReadOnlyRole(currentUser.role)) return core.showToast('Your role cannot perform this action', 'warning');
    core.archiveProject(id);
  };

  const addUser: CqmsContextValue['addUser'] = (user) => {
    if (isReadOnlyRole(currentUser.role)) return core.showToast('Your role cannot perform this action', 'warning');
    core.addUser(user);
  };

  const toggleUserStatus: CqmsContextValue['toggleUserStatus'] = (userId) => {
    if (isReadOnlyRole(currentUser.role)) return core.showToast('Your role cannot perform this action', 'warning');
    core.toggleUserStatus(userId);
  };

  const updateSettings: CqmsContextValue['updateSettings'] = (patch) => {
    if (isReadOnlyRole(currentUser.role)) return core.showToast('Your role cannot perform this action', 'warning');
    core.updateSettings(patch);
  };

  return (
    <QualityContext.Provider
      value={{
        state: userScope,
        currentUser,
        route,
        selectedProjectId,
        selectProject: setSelectedProjectId,
        toast: core.toast,
        dismissToast: core.dismissToast,
        showToast: core.showToast,
        navigate,
        login,
        logout,
        createProject,
        updateProject,
        archiveProject,
        createSite,
        updateSite,
        deleteSite: core.deleteSite,
        addSiteMember: core.addSiteMember,
        removeSiteMember: core.removeSiteMember,
        createIssue,
        createChecklist: core.createChecklist,
        updateChecklist: core.updateChecklist,
        deleteChecklist: core.deleteChecklist,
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
        markNotificationRead: core.markNotificationRead,
        markAllNotificationsRead: core.markAllNotificationsRead,
        resetDemoData: core.resetDemoData,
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
