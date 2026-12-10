import React, { createContext, useContext, useMemo, useState } from 'react';
import { useCore, issueRecordToQualityRecord, ncrRecordToQualityRecord } from '@/core/CoreContext';
import {
  AssistantMessage,
  CqmsUser,
  EvidenceItem,
  IssueDraft,
  PpeDetection,
  Project,
  ProjectScope,
  QualityRecord,
  RouteId,
} from '@/types/operations';
import { Project as CoreProject, Site as CoreSite, UserAccount } from '@/types/quality';

/**
 * Adapter UI của workspace Operations: mọi dữ liệu lấy từ CoreContext (một nguồn duy nhất).
 * - Users = danh sách user chung; scopes SUY RA từ phân công công trường (sites.members).
 * - Records = issues + ncrs của store chung được map sang view model QualityRecord.
 */
interface CqmsContextValue {
  route: RouteId;
  navigate: (route: RouteId, options?: { editingUserId?: string | null; openAssistant?: boolean }) => void;
  activeUser: CqmsUser;
  setActiveUserId: (userId: string) => void;
  editingUserId: string | null;
  assistantOpen: boolean;
  setAssistantOpen: (open: boolean) => void;
  users: CqmsUser[];
  saveUser: (user: Omit<CqmsUser, 'id' | 'initials' | 'createdDate'> & { id?: string }) => void;
  projects: Project[];
  // Danh sách dự án/công trường trong phạm vi phân công của user đang đóng vai (để chọn khi tạo hồ sơ).
  scopedProjects: Project[];
  records: QualityRecord[];
  createRecord: (
    draft: IssueDraft,
    kind?: 'ISSUE' | 'NCR',
    customCode?: string
  ) => QualityRecord | null;
  updateNcrStatus: (code: string, nextStatus: 'Closed' | 'In Progress', notes: string) => void;
  ppeDetections: PpeDetection[];
  confirmPpeDetection: (id: string) => QualityRecord | null;
  rejectPpeDetection: (id: string) => void;
  markPpeNeedsReview: (id: string) => void;
  evidence: EvidenceItem[];
  issueDraft: IssueDraft;
  setIssueDraft: React.Dispatch<React.SetStateAction<IssueDraft>>;
  assistantMessages: AssistantMessage[];
  appendAssistantMessages: (msgs: AssistantMessage[]) => void;
  resetDemoData: () => void;
  totalIssueCount: number;
  openNcrCount: number;
}

const OperationsContext = createContext<CqmsContextValue | null>(null);

// ===== Map user chung → view model CqmsUser =====

// Scopes suy ra từ phân công công trường (sites.members) — nguồn duy nhất.
function deriveScopes(user: UserAccount, sites: CoreSite[]): ProjectScope[] {
  const byProject = new Map<string, string[]>();
  for (const site of sites) {
    if ((site.members ?? []).some((m) => m.userId === user.id)) {
      const list = byProject.get(site.projectId) ?? [];
      list.push(site.id);
      byProject.set(site.projectId, list);
    }
  }
  return [...byProject.entries()].map(([projectId, siteIds]) => ({ projectId, siteIds }));
}

function toOpsProject(project: CoreProject, sites: CoreSite[]): Project {
  return {
    id: project.id,
    code: project.code,
    name: project.name,
    location: project.location,
    lead: project.qaLead,
    status:
      project.status === 'In Progress'
        ? 'Active'
        : project.status === 'Draft' || project.status === 'Pending Review'
          ? 'Planned'
          : 'Handover',
    sites: sites.map((s) => ({
      id: s.id,
      code: s.code,
      name: s.name,
      zoneCount: s.areas.length,
      activeWorkers: (s.members ?? []).length,
    })),
  };
}

export function OperationsProvider({ children }: { children: React.ReactNode }) {
  const core = useCore();
  const { state } = core;

  const [route, setRoute] = useState<RouteId>('reports');
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [assistantOpen, setAssistantOpen] = useState(true);

  const navigate = (
    nextRoute: RouteId,
    options?: { editingUserId?: string | null; openAssistant?: boolean }
  ) => {
    setRoute(nextRoute);
    if (options && 'editingUserId' in options) setEditingUserId(options.editingUserId ?? null);
    if (options && typeof options.openAssistant === 'boolean') setAssistantOpen(options.openAssistant);
  };

  const setActiveUserId = (userId: string) => core.opsSetActiveUser(userId);

  // ===== Users: suy ra từ danh sách user chung =====
  const users = useMemo<CqmsUser[]>(
    () =>
      state.users.map((u) => ({
        id: u.id,
        fullName: u.name,
        initials: u.initials,
        email: u.email,
        role: u.role,
        status: u.status,
        createdDate: u.lastActive,
        allProjectsReadOnly: u.role === 'Director',
        scopes:
          u.role === 'Director'
            ? state.projects.map((p) => ({
                projectId: p.id,
                siteIds: state.sites.filter((s) => s.projectId === p.id).map((s) => s.id),
              }))
            : deriveScopes(u, state.sites),
      })),
    [state.users, state.projects, state.sites]
  );

  const activeUser = useMemo(
    () => users.find((u) => u.id === state.opsActiveUserId) || users[0],
    [users, state.opsActiveUserId]
  );

  // ===== Projects: suy ra từ dự án/công trường chung (trong phạm vi phân công) =====
  const scopedProjects = useMemo<Project[]>(
    () =>
      state.projects
        .filter((p) => activeUser.allProjectsReadOnly || activeUser.scopes.some((s) => s.projectId === p.id))
        .map((p) =>
          toOpsProject(
            p,
            activeUser.allProjectsReadOnly
              ? state.sites.filter((s) => s.projectId === p.id)
              : state.sites.filter(
                  (s) =>
                    s.projectId === p.id &&
                    activeUser.scopes.some((sc) => sc.projectId === p.id && sc.siteIds.includes(s.id))
                )
          )
        ),
    [state.projects, state.sites, activeUser]
  );

  const projects = useMemo<Project[]>(
    () => state.projects.map((p) => toOpsProject(p, state.sites.filter((s) => s.projectId === p.id))),
    [state.projects, state.sites]
  );

  // ===== Records: suy ra từ issues + ncrs chung, lọc theo phân công =====
  const records = useMemo<QualityRecord[]>(() => {
    const all: QualityRecord[] = [
      ...state.ncrs.map((n) => ncrRecordToQualityRecord(n, state)),
      ...state.issues.map((i) => issueRecordToQualityRecord(i, state)),
    ];
    if (activeUser.allProjectsReadOnly) return all;
    const allowedProjects = new Set(activeUser.scopes.map((s) => s.projectId));
    const allowedSites = new Set(activeUser.scopes.flatMap((s) => s.siteIds));
    return all.filter((r) => allowedProjects.has(r.projectId) && allowedSites.has(r.siteId));
  }, [state, activeUser]);

  const ppeDetections = useMemo<PpeDetection[]>(() => {
    if (activeUser.allProjectsReadOnly) return state.ppeDetections;
    const allowedProjects = new Set(activeUser.scopes.map((s) => s.projectId));
    const allowedSiteNames = new Set(
      scopedProjects.flatMap((p) => p.sites.map((s) => s.name))
    );
    const matchesSite = (siteName: string) =>
      [...allowedSiteNames].some(
        (n) => n === siteName || n.toLowerCase().includes(siteName.toLowerCase())
      );
    return state.ppeDetections.filter(
      (d) => allowedProjects.has(d.projectId) && matchesSite(d.siteName)
    );
  }, [state.ppeDetections, activeUser, scopedProjects]);

  const totalIssueCount = records.filter((r) => r.kind === 'ISSUE').length;
  const openNcrCount = records.filter((r) => r.kind === 'NCR' && r.status !== 'Closed').length;

  return (
    <OperationsContext.Provider
      value={{
        route,
        navigate,
        activeUser,
        setActiveUserId,
        editingUserId,
        assistantOpen,
        setAssistantOpen,
        users,
        saveUser: core.opsSaveUser,
        projects,
        scopedProjects,
        records,
        createRecord: core.opsCreateRecord,
        updateNcrStatus: core.opsUpdateNcrStatus,
        ppeDetections,
        confirmPpeDetection: core.opsConfirmPpeDetection,
        rejectPpeDetection: core.opsRejectPpeDetection,
        markPpeNeedsReview: core.opsMarkPpeNeedsReview,
        evidence: state.evidence,
        issueDraft: state.issueDraft,
        setIssueDraft: core.opsSetIssueDraft,
        assistantMessages: state.assistantMessages,
        appendAssistantMessages: core.opsAppendAssistantMessages,
        resetDemoData: core.resetDemoData,
        totalIssueCount,
        openNcrCount,
      }}
    >
      {children}
    </OperationsContext.Provider>
  );
}

export function useOperations(): CqmsContextValue {
  const ctx = useContext(OperationsContext);
  if (!ctx) throw new Error('useOperations must be used within OperationsProvider');
  return ctx;
}
