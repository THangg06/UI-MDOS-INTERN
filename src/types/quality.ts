export type WorkflowStatus =
  | 'Draft'
  | 'Pending Review'
  | 'Assigned'
  | 'In Progress'
  | 'Resolved'
  | 'Verified / Closed'
  | 'Reopened'
  | 'Rejected / False Positive';

export type ProjectStatus = 'In Progress' | 'Pending Review' | 'Draft' | 'Verified / Closed' | 'Archived';

export type { Severity } from './shared';
import type { Severity } from './shared';

export type IssueType = 'Quality' | 'Safety' | 'PPE' | 'MEP';

export type IssueCategory =
  | 'Structural Concrete'
  | 'Fall Protection & Safety'
  | 'MEP & Electrical'
  | 'PPE & Site Access'
  | 'Waterproofing & Civil';

export interface WorkItemNode {
  id: string;
  name: string;
  issueCount: number;
}

export interface FloorNode {
  id: string;
  name: string;
  workItems: WorkItemNode[];
}

export interface AreaNode {
  id: string;
  name: string;
  floors: FloorNode[];
}

export interface Site {
  id: string;
  code: string;
  projectId: string;
  name: string;
  address: string;
  manager: string;
  status: WorkflowStatus;
  areas: AreaNode[];
}

export interface Project {
  id: string;
  code: string;
  name: string;
  location: string;
  client: string;
  clientRep: string;
  qaLead: string;
  startDate: string; // ISO YYYY-MM-DD
  endDate: string; // ISO YYYY-MM-DD
  status: ProjectStatus;
  description: string;
}

export interface EvidenceItem {
  id: string;
  filename: string;
  url: string;
  caption: string;
  uploadedAt: string;
  kind?: 'before' | 'after' | 'inspection';
}

export interface WorkflowEvent {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  actor: string;
}

export interface Issue {
  id: string;
  code: string;
  title: string;
  type: IssueType;
  category: IssueCategory;
  severity: Severity;
  projectId: string;
  siteId: string;
  areaName: string;
  floorName: string;
  workItemName: string;
  locationNote: string;
  description: string;
  reportedBy: string;
  assignedTo: string;
  status: WorkflowStatus;
  createdAt: string; // ISO YYYY-MM-DD
  createdDisplay: string; // e.g. Dec 03
  dueDate?: string;
  evidence: EvidenceItem[];
  history: WorkflowEvent[];
  relatedNcrId?: string;
}

export interface Ncr {
  id: string;
  code: string;
  title: string;
  sourceIssueId?: string;
  sourceIssueCode?: string;
  projectId: string;
  siteId: string;
  category: IssueCategory;
  severity: Severity;
  locationSummary: string;
  description: string;
  reporter: string;
  createdAt: string;
  createdDisplay: string;
  updatedDisplay: string;
  assignedTo: string;
  assignedBy: string;
  assignedDate: string;
  dueDate: string; // ISO YYYY-MM-DD
  dueDisplay: string;
  isOverdue: boolean;
  status: WorkflowStatus;
  correctiveAction?: string;
  rootCause?: string;
  technicalReference?: string;
  resolutionDate?: string;
  resolvedBy?: string;
  reviewerNotes?: string;
  verificationReviewer?: string;
  verificationResult?: string;
  verificationDate?: string;
  evidenceBefore: EvidenceItem[];
  evidenceAfter: EvidenceItem[];
  history: WorkflowEvent[];
}

export interface PpeDetectionEvent {
  id: string;
  cameraCode: string;
  cameraLocation: string;
  projectId: string;
  siteId: string;
  violationType: 'Missing Safety Helmet' | 'Missing Reflective Vest' | 'Restricted Zone Entry' | 'Compliant Check';
  severity: Severity;
  confidence: number;
  detectedAt: string;
  snapshotUrl: string;
  status: 'Active Alert' | 'Acknowledged' | 'Escalated to Issue';
  linkedIssueId?: string;
}

export interface UserAccount {
  id: string;
  name: string;
  initials: string;
  email: string;
  role: 'Technical Officer' | 'QA/QC Engineer' | 'Site Manager' | 'Director';
  assignedProject: string;
  status: 'Active' | 'Inactive';
  lastActive: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  unread: boolean;
  targetScreen: ScreenRoute;
}

export interface WorkspaceSettings {
  organizationName: string;
  isoAuditMode: boolean;
  defaultDateRange: '7d' | '30d' | '90d' | 'ytd';
  ppeConfidenceThreshold: number;
  autoEscalateCriticalSafety: boolean;
  slaTargetDaysMajor: number;
  slaTargetDaysCritical: number;
}

export type ScreenName =
  | 'login'
  | 'dashboard'
  | 'work-queue'
  | 'projects'
  | 'project-details'
  | 'sites'
  | 'site-details'
  | 'issues'
  | 'create-issue'
  | 'issue-details'
  | 'ncr'
  | 'ncr-detail'
  | 'review-ncr'
  | 'ai-ppe'
  | 'reports'
  | 'users'
  | 'settings';

export interface ScreenRoute {
  screen: ScreenName;
  projectId?: string;
  siteId?: string;
  issueId?: string;
  ncrId?: string;
  initialStatusFilter?: string;
}
