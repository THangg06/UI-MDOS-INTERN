export type RouteId =
  | 'dashboard'
  | 'projects'
  | 'issues'
  | 'create-issue'
  | 'ai-form-assistant'
  | 'ncr'
  | 'evidence'
  | 'ai-ppe'
  | 'workspace'
  | 'reports'
  | 'users'
  | 'user-form'
  | 'roles'
  | 'settings';

export type UserRole = 'Technical Officer' | 'QA/QC Engineer' | 'Site Manager' | 'Director';

export type AccountStatus = 'Active' | 'Inactive' | 'Suspended';

export type { Severity } from './shared';
import type { Severity } from './shared';

// Gộp danh mục lỗi dùng chung với workspace Quality — một nguồn danh mục duy nhất.
export type IssueCategory =
  | 'Structural Concrete'
  | 'Wall & Plaster'
  | 'Safety / PPE'
  | 'MEP Installation'
  | 'Structural Steel'
  | 'Fall Protection & Safety'
  | 'MEP & Electrical'
  | 'PPE & Site Access'
  | 'Waterproofing & Civil';

export type RecordStatus =
  | 'Pending Review'
  | 'Assigned'
  | 'In Progress'
  | 'Resolved'
  | 'Closed';

export interface Site {
  id: string;
  code: string;
  name: string;
  zoneCount: number;
  activeWorkers: number;
}

export interface Project {
  id: string;
  code: string;
  name: string;
  location: string;
  lead: string;
  status: 'Active' | 'Handover' | 'Planned';
  sites: Site[];
}

export interface ProjectScope {
  projectId: string;
  siteIds: string[];
}

export interface CqmsUser {
  id: string;
  fullName: string;
  initials: string;
  email: string;
  role: UserRole;
  status: AccountStatus;
  createdDate: string;
  allProjectsReadOnly?: boolean;
  scopes: ProjectScope[];
}

export interface QualityRecord {
  id: string;
  code: string;
  kind: 'NCR' | 'ISSUE';
  title: string;
  description: string;
  projectId: string;
  projectCode: string;
  projectName: string;
  siteId: string;
  siteCode: string;
  siteName: string;
  location: string;
  category: IssueCategory;
  severity: Severity;
  assignedTo: string;
  status: RecordStatus;
  createdDate: string;
  dueDate: string;
  isOverdue?: boolean;
  originalPhotoUrl?: string;
  correctivePhotoUrl?: string;
  correctiveSummary?: string;
  verificationNotes?: string;
}

export interface PpeDetection {
  id: string;
  draftIssueCode: string;
  flaggedSubject: string;
  modelConfidence: number;
  detectionLabel: string;
  projectId: string;
  projectCode: string;
  siteName: string;
  location: string;
  imageUrl: string;
  imageFileName: string;
  proposedTitle: string;
  proposedSeverity: Severity;
  boundingBox: {
    left: string;
    top: string;
    width: string;
    height: string;
    badgeLabel: string;
  };
  reviewStatus: 'pending' | 'confirmed' | 'rejected' | 'needs_review';
  reviewedBy?: string;
  createdIssueCode?: string;
}

export interface EvidenceItem {
  id: string;
  fileName: string;
  title: string;
  capturedDate: string;
  projectCode: string;
  siteName: string;
  linkedCode: string;
  phase: 'Original Defect' | 'Corrective Action' | 'AI PPE Capture' | 'Site Inspection';
  imageUrl: string;
}

export interface ReferenceProcedure {
  code: string;
  title: string;
  section: string;
  guidance: string;
}

export interface IssueDraft {
  projectId: string;
  siteId: string;
  title: string;
  issueType: 'Construction Quality' | 'Safety / PPE' | 'MEP / Installation';
  severity: Severity | '';
  location: string;
  description: string;
  attachedImageName?: string;
  attachedImageUrl?: string;
}

export interface AssistantMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  sourceType?: 'system_records' | 'reference_document' | 'unavailable';
  scopeCountLabel?: string;
  matchedRecords?: Array<{
    code: string;
    title: string;
    severity: string;
    dueDate: string;
    isOverdue?: boolean;
  }>;
  citation?: ReferenceProcedure;
}
