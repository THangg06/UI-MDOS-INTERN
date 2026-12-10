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

// Thành viên được Ban quản lý phân công vào công trường.
// Module quản lý bộ checklist (lấy căn cứ từ quy định pháp luật).
export type ChecklistCategory =
  | 'building'   // Nhà cao tầng — bê tông cốt thép
  | 'road'       // Đường ô tô
  | 'bridge'     // Cầu
  | 'metro'      // Đường sắt đô thị
  | 'drainage'   // Cấp thoát nước
  | 'safety';    // An toàn lao động & PPE

export interface ChecklistItem {
  id: string;
  content: string;   // Tiêu chí kiểm tra
  legalRef: string;  // Căn cứ pháp lý (QCVN/TCVN/Nghị định...)
}

export interface ChecklistTemplate {
  id: string;
  code: string;
  name: string;
  category: ChecklistCategory;
  legalRefs: string; // Danh mục văn bản áp dụng cho cả bộ
  items: ChecklistItem[];
}

export interface SiteMember {
  id: string;
  userId: string;
  name: string;
  role: UserAccount['role'];
  assignedDate: string; // ISO YYYY-MM-DD
}

// Trạng thái công trường (form tạo/sửa của Ban quản lý).
export type SiteStatus = 'Pending Start' | 'Under Construction' | 'Handed Over';

export interface Site {
  id: string;
  code: string;
  projectId: string;
  name: string;
  address: string;
  // Không còn nhập trong form; Chỉ huy trưởng được quản lý qua tab Thành viên.
  manager?: string;
  description?: string;
  status: SiteStatus;
  areas: AreaNode[];
  members?: SiteMember[];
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
  reportedById?: string; // Ghép theo userId (ưu tiên) thay vì theo tên.
  assignedTo: string;
  assignedToId?: string;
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
  assignedToId?: string; // Ghép theo userId (ưu tiên) thay vì theo tên.
  assignedBy: string;
  assignedDate: string;
  dueDate: string; // ISO YYYY-MM-DD
  dueDisplay: string;
  isOverdue: boolean;
  status: WorkflowStatus;
  // NCR lập từ bộ checklist: tham chiếu bộ + các điều chưa đạt (để xem ở chi tiết NCR).
  checklistId?: string;
  failedItemIds?: string[];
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

// Menu screens per role + shared detail screens. Placeholders are rendered by PlaceholderScreen.
export type ScreenName =
  | 'login'
  // Ban quản lý (Director)
  | 'overview' // [GIỮ CHỖ] Tổng quan
  | 'sites' // [CÓ] Quản lý công trường — danh sách + tạo/sửa
  | 'site-details' // [CÓ] chi tiết (Thông tin / Thành viên GIỮ CHỖ)
  | 'users-admin' // [GIỮ CHỖ] Quản lý người dùng
  | 'ncr-admin' // [GIỮ CHỖ] Quản lý NCR
  // QA/QC Engineer
  | 'ncr' // [CÓ] Quản lý NCR — danh sách NCR theo trạng thái
  | 'checklists' // [CÓ] Quản lý bộ checklist
  // Chỉ huy trưởng (Site Manager)
  | 'ncr-site' // [GIỮ CHỖ] Quản lý NCR
  // Cán bộ kỹ thuật (Technical Officer)
  | 'create-issue' // [CÓ] Ghi nhận mới — trang mặc định
  | 'ppe-check' // [GIỮ CHỖ] Kiểm tra PPE
  | 'my-records' // [CÓ] Ghi nhận của tôi
  | 'my-tasks' // [GIỮ CHỖ] Việc cần khắc phục
  // Detail / shared
  | 'issues' // [CÓ] danh sách ghi nhận lỗi (tab Chờ đối chiếu + Ghi nhận của tôi)
  | 'issue-details'
  | 'ncr-detail'
  | 'review-ncr'
  | 'account'; // [GIỮ CHỖ] Tài khoản của tôi

export interface ScreenRoute {
  screen: ScreenName;
  projectId?: string;
  siteId?: string;
  issueId?: string;
  ncrId?: string;
  initialStatusFilter?: string;
  checklistId?: string;
}
