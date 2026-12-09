import { useEffect, useMemo, useState } from 'react';
import { InspectionSidebar } from '@/components/layout/InspectionSidebar';
import { InspectionHeader, type BreadcrumbItem } from '@/components/layout/InspectionHeader';
import { EvidenceGallery } from '@/features/evidence/components/EvidenceGallery';
import { EvidencePreview } from '@/features/evidence/components/EvidencePreview';
import { UploadEvidence } from '@/features/evidence/components/UploadEvidence';
import { AssignNcr } from '@/features/ncr/components/AssignNcr';
import { NcrManagement } from '@/features/ncr/components/NcrManagement';
import { ResolveNcr } from '@/features/ncr/components/ResolveNcr';
import { VerifyNcr } from '@/features/ncr/components/VerifyNcr';
import { PpeDetectionVisualization } from '@/features/ppe/components/PpeDetectionVisualization';
import { PpeInspectionWorkspace } from '@/features/ppe/components/PpeInspectionWorkspace';
import { PpePersonReview } from '@/features/ppe/components/PpePersonReview';
import { InspectionDashboard } from '@/features/dashboard/components/InspectionDashboard';
import {
  IssuesView,
  ProjectsSitesView,
  ReportsView,
  SettingsView,
  UsersView,
} from '@/features/inspection/components/InspectionViews';
import {
  INITIAL_EVIDENCE,
  INITIAL_ISSUES,
  INITIAL_NCRS,
  INITIAL_PPE_INSPECTION,
  PROJECT_SITES,
  TEAM_MEMBERS,
} from '@/features/inspection/data/sampleData';
import type {
  AppRoute,
  EvidenceItem,
  IssueRecord,
  NcrRecord,
  PpeInspectionRecord,
} from '@/types/inspection';

const STORAGE_KEY = 'cqms_workspace_state_v1';

interface PersistedState {
  evidence: EvidenceItem[];
  ncrs: NcrRecord[];
  issues: IssueRecord[];
  ppeInspection: PpeInspectionRecord;
  currentUserId: string;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed.evidence && parsed.ncrs && parsed.issues && parsed.ppeInspection) {
        return {
          evidence: parsed.evidence,
          ncrs: parsed.ncrs,
          issues: parsed.issues,
          ppeInspection: parsed.ppeInspection,
          currentUserId: parsed.currentUserId || 'tm-elena',
        };
      }
    }
  } catch {
    // Ignore malformed storage
  }
  return {
    evidence: INITIAL_EVIDENCE,
    ncrs: INITIAL_NCRS,
    issues: INITIAL_ISSUES,
    ppeInspection: INITIAL_PPE_INSPECTION,
    currentUserId: 'tm-elena',
  };
}

export function InspectionPage() {
  const initial = useMemo(() => loadInitialState(), []);

  const [route, setRoute] = useState<AppRoute>('ai-ppe');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [evidence, setEvidence] = useState<EvidenceItem[]>(initial.evidence);
  const [ncrs, setNcrs] = useState<NcrRecord[]>(initial.ncrs);
  const [issues, setIssues] = useState<IssueRecord[]>(initial.issues);
  const [ppeInspection, setPpeInspection] = useState<PpeInspectionRecord>(initial.ppeInspection);
  const [currentUserId, setCurrentUserId] = useState<string>(initial.currentUserId);

  const [selectedEvidenceId, setSelectedEvidenceId] = useState<string>(initial.evidence[0]?.id || 'ev-1');
  const [selectedNcrId, setSelectedNcrId] = useState<string>('NCR-2026-041');
  const [evidenceRefFilter, setEvidenceRefFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [ncrBanner, setNcrBanner] = useState<string | null>(null);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        evidence,
        ncrs,
        issues,
        ppeInspection,
        currentUserId,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [evidence, ncrs, issues, ppeInspection, currentUserId]);

  const currentUser =
    TEAM_MEMBERS.find((m) => m.id === currentUserId) || TEAM_MEMBERS[0];

  const activeEvidence =
    evidence.find((e) => e.id === selectedEvidenceId) || evidence[0];

  const activeNcr =
    ncrs.find((n) => n.id === selectedNcrId) || ncrs[0];

  const openNcrCount = ncrs.filter((n) => n.status !== 'Verified / Closed').length + 14;
  const issueBadgeCount = issues.length + 143;
  const evidenceBadgeCount = evidence.length + 404;

  const reviewQueueCount = useMemo(() => {
    const unreviewedInFrame = ppeInspection.persons.filter(
      (p) => p.reviewStatus !== 'PPE Detected' && !p.humanDecision
    ).length;
    return unreviewedInFrame + 2;
  }, [ppeInspection]);

  const navigate = (nextRoute: AppRoute) => {
    setRoute(nextRoute);
    setSearchQuery('');
    if (nextRoute !== 'evidence') {
      setEvidenceRefFilter('');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenEvidencePreview = (id: string) => {
    setSelectedEvidenceId(id);
    setRoute('evidence-preview');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenNcrAction = (
    ncrId: string,
    targetRoute: 'ncr-assign' | 'ncr-resolve' | 'ncr-verify'
  ) => {
    setSelectedNcrId(ncrId);
    setRoute(targetRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenNcrSmart = (ncrId: string) => {
    const found = ncrs.find((n) => n.id === ncrId);
    if (!found) {
      navigate('ncr');
      return;
    }
    if (found.status === 'Open' || found.status === 'Reopened') {
      handleOpenNcrAction(ncrId, 'ncr-assign');
    } else if (found.status === 'Assigned' || found.status === 'In Progress') {
      handleOpenNcrAction(ncrId, 'ncr-resolve');
    } else {
      handleOpenNcrAction(ncrId, 'ncr-verify');
    }
  };

  const handleViewEvidenceForNcr = (ncrId: string) => {
    setEvidenceRefFilter(ncrId);
    setRoute('evidence');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveEvidence = (newItems: EvidenceItem[]) => {
    setEvidence((prev) => [...newItems, ...prev]);
    setSelectedEvidenceId(newItems[0].id);
    setRoute('evidence');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmNcrAssignment = (
    ncrId: string,
    assigneeId: string,
    assigneeName: string,
    dueDate: string,
    notes: string
  ) => {
    setNcrs((prev) =>
      prev.map((n) =>
        n.id === ncrId
          ? {
              ...n,
              status: 'In Progress',
              assigneeId,
              assigneeName,
              dueDate,
              assignmentNotes: notes,
            }
          : n
      )
    );
    setNcrBanner(`${ncrId} assigned to ${assigneeName} with target due date ${dueDate}.`);
    navigate('ncr');
  };

  const handleSubmitNcrResolution = (
    ncrId: string,
    correctiveAction: string,
    resolutionNotes: string,
    completionDate: string,
    afterImageUrl: string,
    afterFilename: string
  ) => {
    const target = ncrs.find((n) => n.id === ncrId);
    setNcrs((prev) =>
      prev.map((n) =>
        n.id === ncrId
          ? {
              ...n,
              status: 'Resolved',
              correctiveAction,
              resolutionNotes,
              completionDate,
              afterImageUrl,
              afterFilename,
              afterDate: 'Dec 03, 2026',
            }
          : n
      )
    );
    if (target) {
      setEvidence((prev) => [
        {
          id: `ev-res-${Date.now()}`,
          filename: afterFilename,
          type: 'Corrective Action Evidence',
          relatedRef: target.id,
          relatedTitle: target.title,
          projectLabel: target.projectLabel,
          siteLabel: target.siteLabel,
          uploadedBy: currentUser.name,
          uploadDate: completionDate,
          uploadTimestamp: 'Dec 03, 14:15',
          capturedAt: 'Dec 03, 14:00',
          fileFormat: 'JPEG Image',
          fileSize: '1.76 MB',
          dimensions: '2048 × 1536 px',
          description: correctiveAction,
          imageUrl: afterImageUrl,
        },
        ...prev,
      ]);
    }
    setNcrBanner(
      `${ncrId} submitted for QA/QC verification. Status is now Resolved (pending independent verification).`
    );
    navigate('ncr');
  };

  const handleVerifyAndClose = (ncrId: string, notes: string) => {
    setNcrs((prev) =>
      prev.map((n) =>
        n.id === ncrId
          ? { ...n, status: 'Verified / Closed', verificationNotes: notes }
          : n
      )
    );
    setNcrBanner(`${ncrId} verified and closed by ${currentUser.name}.`);
    navigate('ncr');
  };

  const handleReopenNcr = (ncrId: string, notes: string) => {
    setNcrs((prev) =>
      prev.map((n) =>
        n.id === ncrId
          ? { ...n, status: 'Reopened', verificationNotes: notes }
          : n
      )
    );
    setNcrBanner(`${ncrId} reopened for further corrective action.`);
    navigate('ncr');
  };

  const handleEscalateIssueToNcr = (issueId: string) => {
    const issue = issues.find((i) => i.id === issueId);
    if (!issue) return;
    const nextNum = 42 + ncrs.length;
    const newNcrId = `NCR-2026-0${nextNum}`;
    const newNcr: NcrRecord = {
      id: newNcrId,
      title: issue.title,
      description: `Escalated from ${issue.id} at ${issue.location}.`,
      projectLabel: issue.projectLabel,
      siteLabel: issue.siteLabel,
      location: issue.location,
      status: 'Open',
      severity: issue.severity,
      createdDate: '2026-12-03',
      dueDate: '2026-12-12',
      originalSummary: `Escalated from ${issue.id} (${issue.category}) reported by ${issue.reportedBy}.`,
      beforeImageUrl: issue.thumbnailUrl || INITIAL_NCRS[0].beforeImageUrl,
      beforeDate: 'Dec 03, 2026',
    };
    setNcrs((prev) => [newNcr, ...prev]);
    setIssues((prev) =>
      prev.map((i) =>
        i.id === issueId ? { ...i, status: 'Escalated to NCR', linkedNcrId: newNcrId } : i
      )
    );
    setSelectedNcrId(newNcrId);
    setRoute('ncr-assign');
  };

  const handlePpeDecision = (
    personId: string,
    decision: 'Confirmed Compliant' | 'Confirmed Violation' | 'Inconclusive / Dismissed',
    note: string,
    createIssue: boolean
  ) => {
    const person = ppeInspection.persons.find((p) => p.id === personId);
    setPpeInspection((prev) => ({
      ...prev,
      persons: prev.persons.map((p) =>
        p.id === personId
          ? {
              ...p,
              humanDecision: decision,
              humanNote: note,
              reviewerName: currentUser.name,
            }
          : p
      ),
    }));

    if (createIssue && person) {
      const nextNum = 149 + issues.length;
      const newIssue: IssueRecord = {
        id: `ISS-2026-${nextNum}`,
        title: `Confirmed PPE Violation (${person.label}) — ${ppeInspection.filename}`,
        category: 'PPE / Safety',
        severity: 'Major',
        status: 'Open',
        projectLabel: ppeInspection.projectLabel,
        siteLabel: ppeInspection.siteLabel,
        location: ppeInspection.location,
        reportedBy: `${currentUser.name} (AI PPE Review)`,
        reportedDate: '2026-12-03',
        thumbnailUrl: ppeInspection.imageUrl,
      };
      setIssues((prev) => [newIssue, ...prev]);
    }
  };

  const handleResetWorkspace = () => {
    localStorage.removeItem(STORAGE_KEY);
    setEvidence(INITIAL_EVIDENCE);
    setNcrs(INITIAL_NCRS);
    setIssues(INITIAL_ISSUES);
    setPpeInspection(INITIAL_PPE_INSPECTION);
    setCurrentUserId('tm-elena');
    setNcrBanner('Workspace sample data restored to default state.');
    navigate('dashboard');
  };

  const breadcrumbs: BreadcrumbItem[] = useMemo(() => {
    switch (route) {
      case 'dashboard':
        return [{ label: 'CQMS', route: 'dashboard' }, { label: 'Dashboard' }];
      case 'projects':
        return [{ label: 'CQMS', route: 'dashboard' }, { label: 'Projects & Sites' }];
      case 'issues':
        return [{ label: 'CQMS', route: 'dashboard' }, { label: 'Issues / Incidents' }];
      case 'ncr':
        return [{ label: 'CQMS', route: 'dashboard' }, { label: 'NCR Management' }];
      case 'ncr-assign':
        return [
          { label: 'NCR Management', route: 'ncr' },
          { label: `Assign ${activeNcr.id}` },
        ];
      case 'ncr-resolve':
        return [
          { label: 'NCR Management', route: 'ncr' },
          { label: `Resolve ${activeNcr.id}` },
        ];
      case 'ncr-verify':
        return [
          { label: 'NCR Management', route: 'ncr' },
          { label: `Verify ${activeNcr.id}` },
        ];
      case 'evidence':
        return [{ label: 'CQMS', route: 'dashboard' }, { label: 'Evidence' }];
      case 'evidence-preview':
        return [
          { label: 'Evidence', route: 'evidence' },
          { label: activeEvidence.filename },
        ];
      case 'evidence-upload':
        return [
          { label: 'Evidence', route: 'evidence' },
          { label: 'Upload Evidence' },
        ];
      case 'ai-ppe':
        return [{ label: 'CQMS', route: 'dashboard' }, { label: 'AI PPE Inspection' }];
      case 'ai-ppe-visualization':
        return [
          { label: 'AI PPE Inspection', route: 'ai-ppe' },
          { label: 'Detection Visualization' },
        ];
      case 'ai-ppe-review':
        return [
          { label: 'AI PPE Inspection', route: 'ai-ppe' },
          { label: 'PPE Review' },
        ];
      case 'reports':
        return [{ label: 'CQMS', route: 'dashboard' }, { label: 'Reports' }];
      case 'users':
        return [{ label: 'CQMS', route: 'dashboard' }, { label: 'User Management' }];
      case 'settings':
        return [{ label: 'CQMS', route: 'dashboard' }, { label: 'Settings' }];
    }
  }, [route, activeNcr.id, activeEvidence.filename]);

  const showHeaderSearch = route === 'evidence' || route === 'ncr' || route === 'issues';

  return (
    <div className="min-h-screen flex bg-surface text-on-surface font-body antialiased">
      <InspectionSidebar
        activeRoute={route}
        onNavigate={navigate}
        issueCount={issueBadgeCount}
        ncrCount={openNcrCount}
        evidenceCount={evidenceBadgeCount}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <InspectionHeader
          breadcrumbs={breadcrumbs}
          onNavigate={navigate}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          currentUser={currentUser}
          searchQuery={showHeaderSearch ? searchQuery : undefined}
          onSearchChange={showHeaderSearch ? setSearchQuery : undefined}
          searchPlaceholder={
            route === 'evidence'
              ? 'Search file or issue...'
              : route === 'ncr'
              ? 'Search NCR ID or title...'
              : 'Search issue or location...'
          }
        />

        <main className="flex-1 p-gutter-md lg:p-gutter-lg w-full">
          {route === 'dashboard' && (
            <InspectionDashboard
              ncrs={ncrs}
              issues={issues}
              evidence={evidence}
              sites={PROJECT_SITES}
              ppeInspection={ppeInspection}
              reviewQueueCount={reviewQueueCount}
              onNavigate={navigate}
              onOpenNcrAction={handleOpenNcrAction}
              onSelectEvidence={handleOpenEvidencePreview}
            />
          )}

          {route === 'projects' && (
            <ProjectsSitesView sites={PROJECT_SITES} onNavigate={navigate} />
          )}

          {route === 'issues' && (
            <IssuesView
              issues={issues}
              searchQuery={searchQuery}
              currentUserName={currentUser.name}
              onCreateIssue={(newIss) => setIssues((prev) => [newIss, ...prev])}
              onEscalateToNcr={handleEscalateIssueToNcr}
              onOpenNcr={handleOpenNcrSmart}
              onNavigate={navigate}
            />
          )}

          {route === 'ncr' && (
            <NcrManagement
              ncrs={ncrs}
              searchQuery={searchQuery}
              statusBanner={ncrBanner}
              onDismissBanner={() => setNcrBanner(null)}
              onOpenNcrAction={handleOpenNcrAction}
              onViewNcrEvidence={handleViewEvidenceForNcr}
              onCreateNcr={(created) => {
                setNcrs((prev) => [created, ...prev]);
                setNcrBanner(`${created.id} created and ready for assignment.`);
              }}
              onNavigate={navigate}
            />
          )}

          {route === 'ncr-assign' && (
            <AssignNcr
              ncr={activeNcr}
              teamMembers={TEAM_MEMBERS}
              onConfirmAssignment={handleConfirmNcrAssignment}
              onNavigate={navigate}
            />
          )}

          {route === 'ncr-resolve' && (
            <ResolveNcr
              ncr={activeNcr}
              onSubmitResolution={handleSubmitNcrResolution}
              onNavigate={navigate}
            />
          )}

          {route === 'ncr-verify' && (
            <VerifyNcr
              ncr={activeNcr}
              onVerifyAndClose={handleVerifyAndClose}
              onReopenNcr={handleReopenNcr}
              onNavigate={navigate}
              onViewEvidenceForNcr={handleViewEvidenceForNcr}
            />
          )}

          {route === 'evidence' && (
            <EvidenceGallery
              items={evidence}
              searchQuery={searchQuery}
              onSelectEvidence={handleOpenEvidencePreview}
              onNavigate={navigate}
              initialRefFilter={evidenceRefFilter}
            />
          )}

          {route === 'evidence-preview' && activeEvidence && (
            <EvidencePreview
              item={activeEvidence}
              allItems={evidence}
              onSelectEvidence={setSelectedEvidenceId}
              onNavigate={navigate}
              onOpenNcr={handleOpenNcrSmart}
            />
          )}

          {route === 'evidence-upload' && (
            <UploadEvidence
              ncrs={ncrs}
              issues={issues}
              currentUserName={currentUser.name}
              onSaveEvidence={handleSaveEvidence}
              onNavigate={navigate}
            />
          )}

          {route === 'ai-ppe' && (
            <PpeInspectionWorkspace
              inspection={ppeInspection}
              reviewQueueCount={reviewQueueCount}
              onUpdateInspection={setPpeInspection}
              onNavigate={navigate}
            />
          )}

          {route === 'ai-ppe-visualization' && (
            <PpeDetectionVisualization
              inspection={ppeInspection}
              onNavigate={navigate}
            />
          )}

          {route === 'ai-ppe-review' && (
            <PpePersonReview
              inspection={ppeInspection}
              currentUserName={currentUser.name}
              onSubmitPersonDecision={handlePpeDecision}
              onNavigate={navigate}
            />
          )}

          {route === 'reports' && (
            <ReportsView ncrs={ncrs} sites={PROJECT_SITES} onNavigate={navigate} />
          )}

          {route === 'users' && (
            <UsersView
              members={TEAM_MEMBERS}
              currentUserId={currentUserId}
              onSwitchUser={setCurrentUserId}
            />
          )}

          {route === 'settings' && (
            <SettingsView onResetSampleData={handleResetWorkspace} />
          )}
        </main>
      </div>
    </div>
  );
}

export default InspectionPage;
