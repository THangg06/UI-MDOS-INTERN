export type AppRoute =
  | 'dashboard'
  | 'projects'
  | 'issues'
  | 'ncr'
  | 'ncr-assign'
  | 'ncr-resolve'
  | 'ncr-verify'
  | 'evidence'
  | 'evidence-preview'
  | 'evidence-upload'
  | 'ai-ppe'
  | 'ai-ppe-visualization'
  | 'ai-ppe-review'
  | 'reports'
  | 'users'
  | 'settings';

export type EvidenceType =
  | 'Original Evidence'
  | 'Corrective Action Evidence'
  | 'AI Detection Image'
  | 'Supporting Document';

export type NcrStatus =
  | 'Open'
  | 'Assigned'
  | 'In Progress'
  | 'Resolved'
  | 'Reopened'
  | 'Verified / Closed';

export type { Severity as IssueSeverity } from './shared';
import type { Severity as IssueSeverity } from './shared';
export type IssueStatus = 'Open' | 'Under Review' | 'Escalated to NCR' | 'Closed';

export interface ProjectSite {
  id: string;
  projectCode: string;
  projectName: string;
  siteCode: string;
  siteName: string;
  location: string;
  manager: string;
  activeIssues: number;
  openNcrs: number;
  ppeComplianceRate: number;
}

export interface TeamMember {
  id: string;
  name: string;
  initials: string;
  role: string;
  assignedSite: string;
  activeNcrs: number;
  status: 'Available' | 'On Site' | 'In Inspection';
  email: string;
}

export interface EvidenceItem {
  id: string;
  filename: string;
  type: EvidenceType;
  relatedRef: string;
  relatedTitle: string;
  projectLabel: string;
  siteLabel: string;
  uploadedBy: string;
  uploadDate: string;
  uploadTimestamp: string;
  capturedAt: string;
  fileFormat: string;
  fileSize: string;
  dimensions?: string;
  description: string;
  imageUrl?: string;
  isPdf?: boolean;
  groupRole?: string;
}

export interface NcrRecord {
  id: string;
  title: string;
  description: string;
  projectLabel: string;
  siteLabel: string;
  location: string;
  status: NcrStatus;
  severity: IssueSeverity;
  createdDate: string;
  dueDate: string;
  assigneeId?: string;
  assigneeName?: string;
  assignmentNotes?: string;
  originalSummary: string;
  beforeImageUrl: string;
  beforeDate: string;
  correctiveAction?: string;
  resolutionNotes?: string;
  completionDate?: string;
  afterImageUrl?: string;
  afterFilename?: string;
  afterDate?: string;
  verificationNotes?: string;
}

export interface IssueRecord {
  id: string;
  title: string;
  category: 'Structural' | 'MEP' | 'PPE / Safety' | 'Finishing' | 'Civil';
  severity: IssueSeverity;
  status: IssueStatus;
  projectLabel: string;
  siteLabel: string;
  location: string;
  reportedBy: string;
  reportedDate: string;
  linkedNcrId?: string;
  thumbnailUrl?: string;
}

export interface PpeBoundingBox {
  id: string;
  label: string;
  personConfidence: number;
  helmetStatus: 'Detected' | 'Not Detected' | 'Unknown';
  helmetConfidence: number;
  vestStatus: 'Detected' | 'Not Detected' | 'Unknown';
  vestConfidence: number;
  reviewStatus: 'PPE Detected' | 'Possible Missing Helmet' | 'Needs Review';
  humanDecision?: 'Confirmed Compliant' | 'Confirmed Violation' | 'Inconclusive / Dismissed';
  humanNote?: string;
  reviewerName?: string;
  box: { left: number; top: number; width: number; height: number };
  helmetBox?: { left: number; top: number; width: number; height: number };
  vestBox?: { left: number; top: number; width: number; height: number };
  notes?: string;
}

export interface PpeInspectionRecord {
  id: string;
  filename: string;
  dimensions: string;
  projectLabel: string;
  siteLabel: string;
  location: string;
  imageUrl: string;
  modelVersion: string;
  analyzedAt: string;
  persons: PpeBoundingBox[];
  reviewQueuePending: boolean;
}
