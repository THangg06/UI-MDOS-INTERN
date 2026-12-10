import {
  CqmsUser,
  EvidenceItem,
  PpeDetection,
  Project,
  QualityRecord,
  ReferenceProcedure,
  UserRole,
} from '@/types/operations';

export const EVIDENCE_IMAGES = {
  concreteCrack:
    'https://lh3.googleusercontent.com/aida/ALJJyrDT7u0Z-241msknGGXf0HWYO6mQImW9UkrZz59J2lZacD4dUDdk6jjdV38vKfXfqjVhoh2xbA6jnu57NBIZEKU2Y28G1LFwTPZPm6VwZ8wWuKqxBPtCXwc82Rb6L7Hbs3Yy_-9KoptKgRCu9cNhJ9d4wcI4HFwhg7u1rPpn8mmJSjOf40vlSdCLLU9JhzIZbjwCZvBQ1XaUa-AsWMF5NPu5CzsAEgclBbQXRN4459UTnLfe4Aqn-oDQi31-_KidMLaO',
  rebarFixed:
    'https://lh3.googleusercontent.com/aida/ALJJyrDy5O8T-lKbBYb57bMXDLra8WyjDSebOAKZAOr8AGTk3_FWvoLyxCKxUcFEFzFBzmJg8AFUSgn9dffnMhcbmb-Fd-2-fd548tW3CRgpOj7zAXOYO3qc56ucVIKX0vAtSxM2fzQtdOrsqzKu8RGNRDpEETCi3lS0Xa3aA18YKTiv2JXBXnU2vDAfSJVlr3SV0MwnSw7lzhqDdn39fBsCfqfME677EIWr4tUOCmLZTpBlcXS9_DdizN_g8BdYdwomPg',
  ppeCrew:
    'https://lh3.googleusercontent.com/aida/ALJJyrCsw1gOnSusvDyY2chmCNhbtwiPTApqPVggVwYp9aQ2ftu3SvB3ph2Nt8jeENqYfANEM-GBJvklAwjPz9C9P2HR-IHgG7D8xbr82XH2Uk_A_TEbMDu5pAd_Ge1N-XNhARBhBXn4sG6IVDluHO7YFqmYgrIQbeUyUBOJNrkUP7K6M1XSX5-ArLFvIWn6GgH9jqsMxFqbr4ybzPO-2MZQLNV9qlHE00Z7QYYHu6z8KkM3Ww_TzwbuYlqGgOs5SQ',
  wallPlaster:
    'https://lh3.googleusercontent.com/aida/ALJJyrBU2jC0oodwgkF7njvB49dz1iQFHJuzVNL0A5kzFajOUbp9PyT0-L8oOMIdHvcMNMDrYL99YnyQq40IGxn8Nj-cmO4zUH88AbL1KKL2cZ9j6_uNcojbaGNU303vKP7KX1Mc8HcX9qhkBlzq2Udjm_6TMF5490d6rNa0Sf_FYqgo1Nc48ODKPpJeeVy-THB8PpH5ApAAgJWCKgI5oQaP69yWIZ7rqjXYh_HjQMyoja2o4fN8uv0XvY4irj1nwkTT6KM',
};

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'prj-1',
    code: 'PRJ-VN-01',
    name: 'Vinhomes Grand Park — Giai đoạn 3',
    location: 'TP. Thủ Đức, TP.HCM',
    lead: 'Nguyễn Văn Minh',
    status: 'Active',
    sites: [
      { id: 'site-1', code: 'SITE-HCM-01', name: 'Tháp S10', zoneCount: 14, activeWorkers: 186 },
      { id: 'site-2', code: 'SITE-HCM-02', name: 'Podium B2', zoneCount: 8, activeWorkers: 94 },
    ],
  },
  {
    id: 'prj-2',
    code: 'PRJ-VN-02',
    name: 'Depot Metro TP.HCM',
    location: 'Quận 9, TP.HCM',
    lead: 'Trần Minh Tuấn',
    status: 'Active',
    sites: [
      { id: 'site-3', code: 'SITE-HCM-03', name: 'Sảnh L2', zoneCount: 6, activeWorkers: 112 },
      { id: 'site-4', code: 'SITE-HCM-04', name: 'Khu bảo dưỡng', zoneCount: 5, activeWorkers: 68 },
    ],
  },
  {
    id: 'prj-3',
    code: 'PRJ-VN-03',
    name: 'Tháp S2 Landmark',
    location: 'Bình Thạnh, TP.HCM',
    lead: 'Lê Hoàng Nam',
    status: 'Active',
    sites: [
      { id: 'site-5', code: 'SITE-HCM-05', name: 'Phân khu C', zoneCount: 9, activeWorkers: 75 },
    ],
  },
];

export const INITIAL_USERS: CqmsUser[] = [
  {
    id: 'usr-1',
    fullName: 'Elena Vance',
    initials: 'EV',
    email: 'elena.vance@cqms.vn',
    role: 'QA/QC Engineer',
    status: 'Active',
    createdDate: 'Jan 14, 2026',
    scopes: [
      { projectId: 'prj-1', siteIds: ['site-1', 'site-2'] },
    ],
  },
  {
    id: 'usr-2',
    fullName: 'Nguyễn Văn Minh',
    initials: 'NM',
    email: 'minh.nv@cqms.vn',
    role: 'Site Manager',
    status: 'Active',
    createdDate: 'Feb 02, 2026',
    scopes: [
      { projectId: 'prj-1', siteIds: ['site-1'] },
    ],
  },
  {
    id: 'usr-3',
    fullName: 'Trần Minh Tuấn',
    initials: 'TT',
    email: 'tuan.tm@cqms.vn',
    role: 'Technical Officer',
    status: 'Active',
    createdDate: 'Mar 18, 2026',
    scopes: [
      { projectId: 'prj-2', siteIds: ['site-3'] },
    ],
  },
  {
    id: 'usr-4',
    fullName: 'Lê Thị Hương',
    initials: 'LH',
    email: 'huong.lt@cqms.vn',
    role: 'Director',
    status: 'Active',
    createdDate: 'Jan 09, 2026',
    allProjectsReadOnly: true,
    scopes: [
      { projectId: 'prj-1', siteIds: ['site-1', 'site-2'] },
      { projectId: 'prj-2', siteIds: ['site-3', 'site-4'] },
      { projectId: 'prj-3', siteIds: ['site-5'] },
    ],
  },
  {
    id: 'usr-5',
    fullName: 'Phạm Quốc Hùng',
    initials: 'PH',
    email: 'hung.pq@cqms.vn',
    role: 'Technical Officer',
    status: 'Inactive',
    createdDate: 'Apr 22, 2026',
    scopes: [
      { projectId: 'prj-3', siteIds: ['site-5'] },
    ],
  },
  {
    id: 'usr-6',
    fullName: 'Hoàng Gia Bảo',
    initials: 'HB',
    email: 'bao.hg@cqms.vn',
    role: 'Site Manager',
    status: 'Active',
    createdDate: 'Jan 03, 2026',
    scopes: [
      { projectId: 'prj-1', siteIds: ['site-1', 'site-2'] },
      { projectId: 'prj-2', siteIds: ['site-3', 'site-4'] },
    ],
  },
];

export const INITIAL_RECORDS: QualityRecord[] = [
  {
    id: 'rec-1',
    code: 'NCR-2026-041',
    kind: 'NCR',
    title: 'Lớp bê tông bảo vệ cốt thép Trụ B-12 không đạt',
    description:
      'Máy đo lớp bảo vệ laser ghi nhận lớp bảo vệ 28mm trên mặt đông trước khi đóng khuôn; tiêu chuẩn yêu cầu tối thiểu 45mm.',
    projectId: 'prj-1',
    projectCode: 'PRJ-VN-01',
    projectName: 'Vinhomes Grand Park',
    siteId: 'site-1',
    siteCode: 'SITE-HCM-01',
    siteName: 'Tháp S10',
    location: 'Trụ B-12, mặt đông',
    category: 'Structural Concrete',
    severity: 'Major',
    assignedTo: 'Nguyễn Văn Minh',
    status: 'Resolved',
    createdDate: 'Nov 28, 2026',
    dueDate: 'Dec 08, 2026',
    isOverdue: false,
    originalPhotoUrl: EVIDENCE_IMAGES.concreteCrack,
    correctivePhotoUrl: EVIDENCE_IMAGES.rebarFixed,
    correctiveSummary: 'Khung cốt thép đã được chỉnh lại với nồi đỡ 45mm bố trí cách nhau 600mm.',
    verificationNotes: 'Máy đo laser xác nhận lớp bảo vệ 45mm–48mm trên mặt đông.',
  },
  {
    id: 'rec-2',
    code: 'NCR-2026-039',
    kind: 'NCR',
    title: 'Sai mô-men siết bulông neo trên dàn T4',
    description:
      'Kiểm tra bằng cờ lê lực hiệu chuẩn ghi nhận 310 Nm tại bulông bản gusset phía bắc, thấp hơn yêu cầu kết cấu 380 Nm.',
    projectId: 'prj-1',
    projectCode: 'PRJ-VN-01',
    projectName: 'Vinhomes Grand Park',
    siteId: 'site-2',
    siteCode: 'SITE-HCM-02',
    siteName: 'Podium B2',
    location: 'Trục C4 · Dàn T4',
    category: 'Structural Steel',
    severity: 'Critical',
    assignedTo: 'Trần Thị Lan',
    status: 'In Progress',
    createdDate: 'Nov 25, 2026',
    dueDate: 'Dec 01, 2026',
    isOverdue: true,
  },
  {
    id: 'rec-3',
    code: 'ISS-2026-148',
    kind: 'ISSUE',
    title: 'Thiếu áo phản quang tại Phân khu A',
    description:
      'Thành viên đội thầu phụ bị phát hiện làm việc gần thang nâng vật liệu mà không mặc áo phản quang cỡ lớn.',
    projectId: 'prj-2',
    projectCode: 'PRJ-VN-02',
    projectName: 'Depot Metro TP.HCM',
    siteId: 'site-3',
    siteCode: 'SITE-HCM-03',
    siteName: 'Sảnh L2',
    location: 'Phân khu A · Thang nâng vật liệu',
    category: 'Safety / PPE',
    severity: 'Major',
    assignedTo: 'Lê Hoàng Nam',
    status: 'Closed',
    createdDate: 'Dec 02, 2026',
    dueDate: 'Dec 03, 2026',
    isOverdue: false,
  },
  {
    id: 'rec-4',
    code: 'NCR-2026-042',
    kind: 'NCR',
    title: 'Vết nứt co ngót nhỏ trên lanh tô cửa sổ',
    description:
      'Phát hiện bong tróc lớp vữa và nứt chéo dọc ô cửa sổ hành lang phía nam tầng 2.',
    projectId: 'prj-1',
    projectCode: 'PRJ-VN-01',
    projectName: 'Vinhomes Grand Park',
    siteId: 'site-1',
    siteCode: 'SITE-HCM-01',
    siteName: 'Tháp S10',
    location: 'Tầng 2, gần khu vực cửa sổ',
    category: 'Wall & Plaster',
    severity: 'Minor',
    assignedTo: 'Nguyễn Văn Minh',
    status: 'Assigned',
    createdDate: 'Dec 01, 2026',
    dueDate: 'Dec 11, 2026',
    isOverdue: false,
    originalPhotoUrl: EVIDENCE_IMAGES.wallPlaster,
  },
  {
    id: 'rec-5',
    code: 'ISS-2026-146',
    kind: 'ISSUE',
    title: 'Lệch ống lồng riser nước lạnh',
    description:
      'Ống lồng lõi tại Giếng M3 lệch 35mm so với đường tâm bản vẽ shop MEP trước khi đổ sàn.',
    projectId: 'prj-1',
    projectCode: 'PRJ-VN-01',
    projectName: 'Vinhomes Grand Park',
    siteId: 'site-1',
    siteCode: 'SITE-HCM-01',
    siteName: 'Tháp S10',
    location: 'Tầng 6 · Giếng M3',
    category: 'MEP Installation',
    severity: 'Major',
    assignedTo: 'Trần Minh Tuấn',
    status: 'Pending Review',
    createdDate: 'Dec 03, 2026',
    dueDate: 'Dec 09, 2026',
    isOverdue: false,
  },
  {
    id: 'rec-6',
    code: 'NCR-2026-037',
    kind: 'NCR',
    title: 'Bê tông rỗ (honeycomb) tại mối nối chân cột C7',
    description:
      'Phát hiện rỗ bề mặt sâu tới 18mm sau khi tháo ván khuôn cột tại trục B-7.',
    projectId: 'prj-2',
    projectCode: 'PRJ-VN-02',
    projectName: 'Depot Metro TP.HCM',
    siteId: 'site-4',
    siteCode: 'SITE-HCM-04',
    siteName: 'Khu bảo dưỡng',
    location: 'Trục B-7 · Sàn tầng trệt',
    category: 'Structural Concrete',
    severity: 'Major',
    assignedTo: 'Trần Minh Tuấn',
    status: 'Closed',
    createdDate: 'Nov 19, 2026',
    dueDate: 'Nov 29, 2026',
    isOverdue: false,
  },
];

export const INITIAL_PPE_DETECTIONS: PpeDetection[] = [
  {
    id: 'ppe-1',
    draftIssueCode: 'ISS-2026-149 (Draft)',
    flaggedSubject: 'Người 2 — Có thể không đội mũ bảo hộ',
    modelConfidence: 89,
    detectionLabel: '89% (Không phát hiện mũ bảo hộ)',
    projectId: 'prj-1',
    projectCode: 'PRJ-VN-01',
    siteName: 'Tháp S10',
    location: 'Phân khu A · Sàn tầng 4',
    imageUrl: EVIDENCE_IMAGES.ppeCrew,
    imageFileName: 'zone-a-level4-crew.jpg',
    proposedTitle: 'Thiếu mũ bảo hộ tại sàn tầng 4 (Người 2)',
    proposedSeverity: 'Major',
    boundingBox: {
      left: '41%',
      top: '22%',
      width: '20%',
      height: '66%',
      badgeLabel: 'Người 2 · 91%',
    },
    reviewStatus: 'pending',
  },
  {
    id: 'ppe-2',
    draftIssueCode: 'ISS-2026-150 (Draft)',
    flaggedSubject: 'Người 1 — Có thể thiếu dây khóa rơi (lanyard)',
    modelConfidence: 82,
    detectionLabel: '82% (Chưa xác minh móc neo)',
    projectId: 'prj-1',
    projectCode: 'PRJ-VN-01',
    siteName: 'Podium B2',
    location: 'Giàn giáo viền · Khoảng đông',
    imageUrl: EVIDENCE_IMAGES.rebarFixed,
    imageFileName: 'podium-b2-scaffold.jpg',
    proposedTitle: 'Chưa xác minh điểm neo dây an toàn trên giàn giáo Podium B2',
    proposedSeverity: 'Critical',
    boundingBox: {
      left: '28%',
      top: '18%',
      width: '22%',
      height: '62%',
      badgeLabel: 'Người 1 · 82%',
    },
    reviewStatus: 'pending',
  },
];

export const INITIAL_EVIDENCE: EvidenceItem[] = [
  {
    id: 'ev-1',
    fileName: 'pier-b12-original-defect.jpg',
    title: 'Trụ B-12 — Lớp bê tông bảo vệ cốt thép không đạt (trước khắc phục)',
    capturedDate: 'Nov 28, 2026',
    projectCode: 'PRJ-VN-01',
    siteName: 'Tháp S10',
    linkedCode: 'NCR-2026-041',
    phase: 'Original Defect',
    imageUrl: EVIDENCE_IMAGES.concreteCrack,
  },
  {
    id: 'ev-2',
    fileName: 'pier-b12-45mm-spacers.jpg',
    title: 'Trụ B-12 — Khung cốt thép đã chỉnh với nồi đỡ 45mm',
    capturedDate: 'Dec 03, 2026',
    projectCode: 'PRJ-VN-01',
    siteName: 'Tháp S10',
    linkedCode: 'NCR-2026-041',
    phase: 'Corrective Action',
    imageUrl: EVIDENCE_IMAGES.rebarFixed,
  },
  {
    id: 'ev-3',
    fileName: 'zone-a-level4-crew.jpg',
    title: 'Đội nhân sự sàn tầng 4 — Khung hình phát hiện PPE bằng AI',
    capturedDate: 'Dec 04, 2026',
    projectCode: 'PRJ-VN-01',
    siteName: 'Tháp S10',
    linkedCode: 'ISS-2026-149 (Draft)',
    phase: 'AI PPE Capture',
    imageUrl: EVIDENCE_IMAGES.ppeCrew,
  },
  {
    id: 'ev-4',
    fileName: 'floor2-window-plaster.jpg',
    title: 'Vết nứt tường và bong vữa tại khu vực cửa sổ tầng 2',
    capturedDate: 'Dec 01, 2026',
    projectCode: 'PRJ-VN-01',
    siteName: 'Tháp S10',
    linkedCode: 'NCR-2026-042',
    phase: 'Site Inspection',
    imageUrl: EVIDENCE_IMAGES.wallPlaster,
  },
];

export const REFERENCE_PROCEDURES: ReferenceProcedure[] = [
  {
    code: 'QCP-STR-04 (Rev 4)',
    title: 'Kiểm tra lớp bê tông bảo vệ và cốt thép',
    section: 'Section 3.2',
    guidance:
      'Để xác minh lớp bê tông bảo vệ tại Trụ B-12, lớp bảo vệ tối thiểu trước khi đóng khuôn phải đạt 45mm, đo theo bước nồi đỡ 600mm.',
  },
  {
    code: 'QCP-STL-02 (Rev 3)',
    title: 'Kiểm tra mô-men siết bulông neo cường độ cao',
    section: 'Section 5.1',
    guidance:
      'Bulông neo kết cấu dàn phải được kiểm tra mô-men bằng dụng cụ hiệu chuẩn tới 380 Nm (±5%) với xác nhận kép của QA/QC.',
  },
  {
    code: 'HSE-PPE-01 (Rev 6)',
    title: 'Thiết bị bảo hộ cá nhân và xác nhận của con người tại công trường',
    section: 'Section 2.4',
    guidance:
      'Kết quả phát hiện PPE tự động từ camera phải được kỹ sư an toàn hoặc QA/QC có thẩm quyền xác nhận trước khi ghi nhận Sự cố an toàn chính thức.',
  },
];

export interface RoleDefinition {
  role: UserRole;
  summary: string;
  permissions: {
    view: boolean;
    create: boolean;
    edit: boolean | 'Own Drafts';
    assign: boolean;
    review: boolean;
    verifyClose: boolean;
    manageUsers: boolean;
  };
}

export const ROLE_DEFINITIONS: RoleDefinition[] = [
  {
    role: 'Technical Officer',
    summary: 'Kiểm tra tại công trường, ghi nhận vấn đề, tải bằng chứng và xem các hồ sơ được phân quyền.',
    permissions: {
      view: true,
      create: true,
      edit: 'Own Drafts',
      assign: false,
      review: false,
      verifyClose: false,
      manageUsers: false,
    },
  },
  {
    role: 'QA/QC Engineer',
    summary: 'Rà soát vấn đề, quản lý xác minh NCR và đóng hoặc mở lại NCR theo quy định.',
    permissions: {
      view: true,
      create: true,
      edit: true,
      assign: false,
      review: true,
      verifyClose: true,
      manageUsers: false,
    },
  },
  {
    role: 'Site Manager',
    summary: 'Phân công công việc, theo dõi hành động khắc phục và giám sát tiến độ thời hạn.',
    permissions: {
      view: true,
      create: true,
      edit: true,
      assign: true,
      review: false,
      verifyClose: false,
      manageUsers: false,
    },
  },
  {
    role: 'Director',
    summary: 'Xem trạng thái chất lượng dự án và các vấn đề còn tồn tại (chỉ xem).',
    permissions: {
      view: true,
      create: false,
      edit: false,
      assign: false,
      review: false,
      verifyClose: false,
      manageUsers: false,
    },
  },
];
