import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { migrateRole } from '@/features/quality/roleUi';
import {
  EVIDENCE_IMAGES,
  INITIAL_EVIDENCE,
  INITIAL_PPE_DETECTIONS,
  INITIAL_PROJECTS,
  INITIAL_USERS,
  INITIAL_RECORDS,
} from '@/features/operations/data/sampleData';
import {
  AssistantMessage,
  CqmsUser,
  EvidenceItem,
  IssueDraft,
  PpeDetection,
  Project,
  QualityRecord,
  RouteId,
} from '@/types/operations';

interface CqmsState {
  route: RouteId;
  activeUserId: string;
  editingUserId: string | null;
  assistantOpen: boolean;
  users: CqmsUser[];
  projects: Project[];
  records: QualityRecord[];
  ppeDetections: PpeDetection[];
  evidence: EvidenceItem[];
  issueDraft: IssueDraft;
  assistantMessages: AssistantMessage[];
}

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
  ) => QualityRecord;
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

const STORAGE_KEY = 'cqms_app_state_v1';

const DEFAULT_DRAFT: IssueDraft = {
  projectId: 'prj-1',
  siteId: 'site-1',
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

function getInitialState(): CqmsState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CqmsState>;
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.records)) {
        return {
          route: parsed.route || 'reports',
          activeUserId: parsed.activeUserId || 'usr-1',
          editingUserId: parsed.editingUserId ?? null,
          assistantOpen: parsed.assistantOpen ?? true,
          users: parsed.users.map(migrateRole),
          projects: parsed.projects || INITIAL_PROJECTS,
          records: parsed.records,
          ppeDetections: parsed.ppeDetections || INITIAL_PPE_DETECTIONS,
          evidence: parsed.evidence || INITIAL_EVIDENCE,
          issueDraft: parsed.issueDraft || DEFAULT_DRAFT,
          assistantMessages: parsed.assistantMessages || INITIAL_ASSISTANT_MESSAGES,
        };
      }
    }
  } catch {
    // Ignore storage read errors
  }

  return {
    route: 'reports',
    activeUserId: 'usr-1',
    editingUserId: null,
    assistantOpen: true,
    users: INITIAL_USERS,
    projects: INITIAL_PROJECTS,
    records: INITIAL_RECORDS,
    ppeDetections: INITIAL_PPE_DETECTIONS,
    evidence: INITIAL_EVIDENCE,
    issueDraft: DEFAULT_DRAFT,
    assistantMessages: INITIAL_ASSISTANT_MESSAGES,
  };
}

const OperationsContext = createContext<CqmsContextValue | null>(null);

function makeInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function OperationsProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<CqmsState>(getInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage write errors
    }
  }, [state]);

  const activeUser = useMemo(
    () => state.users.find((u) => u.id === state.activeUserId) || state.users[0],
    [state.users, state.activeUserId]
  );

  // Dữ liệu chỉ hiện trong phạm vi công trường được phân công (scopes của user đang đóng vai).
  // Ban quản lý (allProjectsReadOnly) xem tất cả, chỉ đọc.
  const scopedData = useMemo(() => {
    if (activeUser.allProjectsReadOnly) {
      return { records: state.records, ppeDetections: state.ppeDetections };
    }
    const allowedProjects = new Set(activeUser.scopes.map((s) => s.projectId));
    const allowedSites = new Set(activeUser.scopes.flatMap((s) => s.siteIds));
    const allowedSiteNames = new Set(
      state.projects
        .filter((p) => allowedProjects.has(p.id))
        .flatMap((p) => p.sites.filter((st) => allowedSites.has(st.id)).map((st) => st.name))
    );
    return {
      records: state.records.filter((r) => allowedProjects.has(r.projectId) && allowedSites.has(r.siteId)),
      ppeDetections: state.ppeDetections.filter(
        (d) => allowedProjects.has(d.projectId) && allowedSiteNames.has(d.siteName)
      ),
    };
  }, [activeUser, state.records, state.ppeDetections, state.projects]);

  const scopedProjects = useMemo(() => {
    if (activeUser.allProjectsReadOnly) return state.projects;
    const allowedProjects = new Set(activeUser.scopes.map((s) => s.projectId));
    const allowedSites = new Set(activeUser.scopes.flatMap((s) => s.siteIds));
    return state.projects
      .filter((p) => allowedProjects.has(p.id))
      .map((p) => ({ ...p, sites: p.sites.filter((st) => allowedSites.has(st.id)) }));
  }, [activeUser, state.projects]);

  const navigate = (
    route: RouteId,
    options?: { editingUserId?: string | null; openAssistant?: boolean }
  ) => {
    setState((prev) => ({
      ...prev,
      route,
      editingUserId: options && 'editingUserId' in options ? options.editingUserId ?? null : prev.editingUserId,
      assistantOpen:
        options && typeof options.openAssistant === 'boolean' ? options.openAssistant : prev.assistantOpen,
    }));
  };

  const setActiveUserId = (userId: string) => {
    setState((prev) => ({ ...prev, activeUserId: userId }));
  };

  const setAssistantOpen = (open: boolean) => {
    setState((prev) => ({ ...prev, assistantOpen: open }));
  };

  const saveUser = (
    payload: Omit<CqmsUser, 'id' | 'initials' | 'createdDate'> & { id?: string }
  ) => {
    setState((prev) => {
      if (payload.id) {
        const updatedUsers = prev.users.map((u) =>
          u.id === payload.id
            ? {
                ...u,
                fullName: payload.fullName,
                initials: makeInitials(payload.fullName),
                email: payload.email,
                role: payload.role,
                status: payload.status,
                allProjectsReadOnly: payload.allProjectsReadOnly,
                scopes: payload.scopes,
              }
            : u
        );
        return { ...prev, users: updatedUsers, route: 'users', editingUserId: null };
      }
      const newUser: CqmsUser = {
        id: `usr-${Date.now()}`,
        fullName: payload.fullName,
        initials: makeInitials(payload.fullName),
        email: payload.email,
        role: payload.role,
        status: payload.status,
        createdDate: 'Dec 07, 2026',
        allProjectsReadOnly: payload.allProjectsReadOnly,
        scopes: payload.scopes,
      };
      return {
        ...prev,
        users: [newUser, ...prev.users],
        route: 'users',
        editingUserId: null,
      };
    });
  };

  const createRecord = (
    draft: IssueDraft,
    kind: 'ISSUE' | 'NCR' = 'ISSUE',
    customCode?: string
  ): QualityRecord => {
    const project = state.projects.find((p) => p.id === draft.projectId) || state.projects[0];
    const site = project.sites.find((s) => s.id === draft.siteId) || project.sites[0];
    const nextNum = 149 + state.records.length;
    const code = customCode || (kind === 'NCR' ? `NCR-2026-0${43 + state.records.length}` : `ISS-2026-${nextNum}`);
    const categoryMap: Record<IssueDraft['issueType'], QualityRecord['category']> = {
      'Construction Quality': 'Wall & Plaster',
      'Safety / PPE': 'Safety / PPE',
      'MEP / Installation': 'MEP Installation',
    };
    const newRecord: QualityRecord = {
      id: `rec-${Date.now()}`,
      code,
      kind,
      title: draft.title.trim() || 'Untitled Site Issue',
      description: draft.description.trim() || 'Logged from CQMS workspace.',
      projectId: project.id,
      projectCode: project.code,
      projectName: project.name.split(' — ')[0],
      siteId: site.id,
      siteCode: site.code,
      siteName: site.name,
      location: draft.location.trim() || 'Site General Area',
      category: categoryMap[draft.issueType] || 'Wall & Plaster',
      severity: (draft.severity || 'Major') as QualityRecord['severity'],
      assignedTo: 'Nguyen Van Minh',
      status: 'Pending Review',
      createdDate: 'Dec 07, 2026',
      dueDate: 'Dec 14, 2026',
      isOverdue: false,
      originalPhotoUrl: draft.attachedImageUrl,
    };

    setState((prev) => ({
      ...prev,
      records: [newRecord, ...prev.records],
    }));

    return newRecord;
  };

  const updateNcrStatus = (code: string, nextStatus: 'Closed' | 'In Progress', notes: string) => {
    setState((prev) => ({
      ...prev,
      records: prev.records.map((r) =>
        r.code === code
          ? {
              ...r,
              status: nextStatus,
              verificationNotes: notes,
              isOverdue: nextStatus === 'Closed' ? false : r.isOverdue,
            }
          : r
      ),
    }));
  };

  const confirmPpeDetection = (id: string): QualityRecord | null => {
    const det = state.ppeDetections.find((d) => d.id === id);
    if (!det) return null;
    const cleanCode = det.draftIssueCode.replace(' (Draft)', '');
    const alreadyExists = state.records.some((r) => r.code === cleanCode);
    let created: QualityRecord | null = null;
    if (!alreadyExists) {
      const project = state.projects.find((p) => p.id === det.projectId) || state.projects[0];
      const site = project.sites.find((s) => s.name === det.siteName) || project.sites[0];
      created = {
        id: `rec-${Date.now()}`,
        code: cleanCode,
        kind: 'ISSUE',
        title: det.proposedTitle,
        description: `Human-confirmed AI Vision PPE detection (${det.detectionLabel}) at ${det.location}. Evidence: ${det.imageFileName}.`,
        projectId: project.id,
        projectCode: project.code,
        projectName: project.name.split(' — ')[0],
        siteId: site.id,
        siteCode: site.code,
        siteName: site.name,
        location: det.location,
        category: 'Safety / PPE',
        severity: det.proposedSeverity,
        assignedTo: 'Le Hoang Nam',
        status: 'Assigned',
        createdDate: 'Dec 07, 2026',
        dueDate: 'Dec 09, 2026',
        isOverdue: false,
        originalPhotoUrl: det.imageUrl,
      };
    }

    setState((prev) => ({
      ...prev,
      records: created ? [created, ...prev.records] : prev.records,
      ppeDetections: prev.ppeDetections.map((d) =>
        d.id === id
          ? {
              ...d,
              reviewStatus: 'confirmed',
              reviewedBy: `${activeUser.fullName} (${activeUser.role})`,
              createdIssueCode: cleanCode,
            }
          : d
      ),
    }));

    return created;
  };

  const rejectPpeDetection = (id: string) => {
    setState((prev) => ({
      ...prev,
      ppeDetections: prev.ppeDetections.map((d) =>
        d.id === id
          ? {
              ...d,
              reviewStatus: 'rejected',
              reviewedBy: `${activeUser.fullName} (${activeUser.role})`,
            }
          : d
      ),
    }));
  };

  const markPpeNeedsReview = (id: string) => {
    setState((prev) => ({
      ...prev,
      ppeDetections: prev.ppeDetections.map((d) =>
        d.id === id
          ? {
              ...d,
              reviewStatus: 'needs_review',
            }
          : d
      ),
    }));
  };

  const setIssueDraft: React.Dispatch<React.SetStateAction<IssueDraft>> = (updater) => {
    setState((prev) => ({
      ...prev,
      issueDraft: typeof updater === 'function' ? updater(prev.issueDraft) : updater,
    }));
  };

  const appendAssistantMessages = (msgs: AssistantMessage[]) => {
    setState((prev) => ({
      ...prev,
      assistantMessages: [...prev.assistantMessages, ...msgs],
    }));
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      route: state.route,
      activeUserId: 'usr-1',
      editingUserId: null,
      assistantOpen: true,
      users: INITIAL_USERS,
      projects: INITIAL_PROJECTS,
      records: INITIAL_RECORDS,
      ppeDetections: INITIAL_PPE_DETECTIONS,
      evidence: INITIAL_EVIDENCE,
      issueDraft: DEFAULT_DRAFT,
      assistantMessages: INITIAL_ASSISTANT_MESSAGES,
    });
  };

  // Keep baseline 148 issues + dynamic additions so sidebar count updates realistically.
  // Baseline tính trên dữ liệu trong phạm vi phân công để khớp danh sách đang hiển thị.
  const baselineRecords = activeUser.allProjectsReadOnly
    ? INITIAL_RECORDS
    : INITIAL_RECORDS.filter((r) =>
        activeUser.scopes.some((s) => s.projectId === r.projectId && s.siteIds.includes(r.siteId))
      );
  const addedCount = Math.max(0, scopedData.records.length - baselineRecords.length);
  const totalIssueCount = baselineRecords.length + addedCount;
  const openNcrCount =
    scopedData.records.filter((r) => r.kind === 'NCR' && r.status !== 'Closed').length;

  return (
    <OperationsContext.Provider
      value={{
        route: state.route,
        navigate,
        activeUser,
        setActiveUserId,
        editingUserId: state.editingUserId,
        assistantOpen: state.assistantOpen,
        setAssistantOpen,
        users: state.users,
        saveUser,
        projects: state.projects,
        scopedProjects,
        records: scopedData.records,
        createRecord,
        updateNcrStatus,
        ppeDetections: scopedData.ppeDetections,
        confirmPpeDetection,
        rejectPpeDetection,
        markPpeNeedsReview,
        evidence: state.evidence,
        issueDraft: state.issueDraft,
        setIssueDraft,
        assistantMessages: state.assistantMessages,
        appendAssistantMessages,
        resetDemoData,
        totalIssueCount,
        openNcrCount: Math.max(0, openNcrCount),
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
