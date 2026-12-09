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
    name: 'Vinhomes Grand Park — Phase 3',
    location: 'Thu Duc City, HCMC',
    lead: 'Nguyen Van Minh',
    status: 'Active',
    sites: [
      { id: 'site-1', code: 'SITE-HCM-01', name: 'Tower S10', zoneCount: 14, activeWorkers: 186 },
      { id: 'site-2', code: 'SITE-HCM-02', name: 'Podium B2', zoneCount: 8, activeWorkers: 94 },
    ],
  },
  {
    id: 'prj-2',
    code: 'PRJ-VN-02',
    name: 'HCMC Metro Depot',
    location: 'District 9, HCMC',
    lead: 'Tran Minh Tuan',
    status: 'Active',
    sites: [
      { id: 'site-3', code: 'SITE-HCM-03', name: 'Concourse L2', zoneCount: 6, activeWorkers: 112 },
      { id: 'site-4', code: 'SITE-HCM-04', name: 'Maintenance Bay', zoneCount: 5, activeWorkers: 68 },
    ],
  },
  {
    id: 'prj-3',
    code: 'PRJ-VN-03',
    name: 'Landmark Tower S2',
    location: 'Binh Thanh, HCMC',
    lead: 'Le Hoang Nam',
    status: 'Active',
    sites: [
      { id: 'site-5', code: 'SITE-HCM-05', name: 'Zone C', zoneCount: 9, activeWorkers: 75 },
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
    fullName: 'Nguyen Van Minh',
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
    fullName: 'Tran Minh Tuan',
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
    fullName: 'Le Thi Huong',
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
    fullName: 'Pham Quoc Hung',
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
    fullName: 'Hoang Gia Bao',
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
    title: 'Insufficient rebar cover on Pier B-12',
    description:
      'Laser cover gauge indicated 28mm clear cover along east face prior to formwork closure; specification requires 45mm minimum.',
    projectId: 'prj-1',
    projectCode: 'PRJ-VN-01',
    projectName: 'Vinhomes Grand Park',
    siteId: 'site-1',
    siteCode: 'SITE-HCM-01',
    siteName: 'Tower S10',
    location: 'Pier B-12, East Face',
    category: 'Structural Concrete',
    severity: 'Major',
    assignedTo: 'Nguyen Van Minh',
    status: 'Resolved',
    createdDate: 'Nov 28, 2026',
    dueDate: 'Dec 08, 2026',
    isOverdue: false,
    originalPhotoUrl: EVIDENCE_IMAGES.concreteCrack,
    correctivePhotoUrl: EVIDENCE_IMAGES.rebarFixed,
    correctiveSummary: 'Rebar cage realigned with 45mm spacers at 600mm centers.',
    verificationNotes: 'Laser cover gauge confirmed 45mm–48mm along east face.',
  },
  {
    id: 'rec-2',
    code: 'NCR-2026-039',
    kind: 'NCR',
    title: 'Anchor bolt torque deviation on Truss T4',
    description:
      'Calibrated wrench inspection recorded 310 Nm on north gusset plate bolts against 380 Nm structural requirement.',
    projectId: 'prj-1',
    projectCode: 'PRJ-VN-01',
    projectName: 'Vinhomes Grand Park',
    siteId: 'site-2',
    siteCode: 'SITE-HCM-02',
    siteName: 'Podium B2',
    location: 'Grid C4 · Truss T4',
    category: 'Structural Steel',
    severity: 'Critical',
    assignedTo: 'Tran Thi Lan',
    status: 'In Progress',
    createdDate: 'Nov 25, 2026',
    dueDate: 'Dec 01, 2026',
    isOverdue: true,
  },
  {
    id: 'rec-3',
    code: 'ISS-2026-148',
    kind: 'ISSUE',
    title: 'Missing reflective vest in Zone A',
    description:
      'Subcontractor crew member observed operating near material hoist without high-visibility reflective vest.',
    projectId: 'prj-2',
    projectCode: 'PRJ-VN-02',
    projectName: 'HCMC Metro Depot',
    siteId: 'site-3',
    siteCode: 'SITE-HCM-03',
    siteName: 'Concourse L2',
    location: 'Zone A · Material Hoist',
    category: 'Safety / PPE',
    severity: 'Major',
    assignedTo: 'Le Hoang Nam',
    status: 'Closed',
    createdDate: 'Dec 02, 2026',
    dueDate: 'Dec 03, 2026',
    isOverdue: false,
  },
  {
    id: 'rec-4',
    code: 'NCR-2026-042',
    kind: 'NCR',
    title: 'Hairline shrinkage cracks near window lintel',
    description:
      'Plaster coat separation and diagonal cracking observed along Level 2 south corridor window opening.',
    projectId: 'prj-1',
    projectCode: 'PRJ-VN-01',
    projectName: 'Vinhomes Grand Park',
    siteId: 'site-1',
    siteCode: 'SITE-HCM-01',
    siteName: 'Tower S10',
    location: 'Floor 2, near window area',
    category: 'Wall & Plaster',
    severity: 'Minor',
    assignedTo: 'Nguyen Van Minh',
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
    title: 'Chilled water riser sleeve misalignment',
    description:
      'Core sleeve at Shaft M3 offset by 35mm from MEP shop drawing centerline prior to slab pour.',
    projectId: 'prj-1',
    projectCode: 'PRJ-VN-01',
    projectName: 'Vinhomes Grand Park',
    siteId: 'site-1',
    siteCode: 'SITE-HCM-01',
    siteName: 'Tower S10',
    location: 'Level 6 · Shaft M3',
    category: 'MEP Installation',
    severity: 'Major',
    assignedTo: 'Tran Minh Tuan',
    status: 'Pending Review',
    createdDate: 'Dec 03, 2026',
    dueDate: 'Dec 09, 2026',
    isOverdue: false,
  },
  {
    id: 'rec-6',
    code: 'NCR-2026-037',
    kind: 'NCR',
    title: 'Honeycombing at column C7 base joint',
    description:
      'Surface voids up to 18mm depth detected after stripping column formwork at Grid B-7.',
    projectId: 'prj-2',
    projectCode: 'PRJ-VN-02',
    projectName: 'HCMC Metro Depot',
    siteId: 'site-4',
    siteCode: 'SITE-HCM-04',
    siteName: 'Maintenance Bay',
    location: 'Grid B-7 · Ground Slab',
    category: 'Structural Concrete',
    severity: 'Major',
    assignedTo: 'Tran Minh Tuan',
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
    flaggedSubject: 'Person 2 — Possible Missing Helmet',
    modelConfidence: 89,
    detectionLabel: '89% (Helmet Not Detected)',
    projectId: 'prj-1',
    projectCode: 'PRJ-VN-01',
    siteName: 'Tower S10',
    location: 'Zone A · Level 4 Slab',
    imageUrl: EVIDENCE_IMAGES.ppeCrew,
    imageFileName: 'zone-a-level4-crew.jpg',
    proposedTitle: 'Missing safety helmet on Level 4 Slab (Person 2)',
    proposedSeverity: 'Major',
    boundingBox: {
      left: '41%',
      top: '22%',
      width: '20%',
      height: '66%',
      badgeLabel: 'Person 2 · 91%',
    },
    reviewStatus: 'pending',
  },
  {
    id: 'ppe-2',
    draftIssueCode: 'ISS-2026-150 (Draft)',
    flaggedSubject: 'Person 1 — Possible Missing Harness Lanyard',
    modelConfidence: 82,
    detectionLabel: '82% (Anchor Hook Unverified)',
    projectId: 'prj-1',
    projectCode: 'PRJ-VN-01',
    siteName: 'Podium B2',
    location: 'Perimeter Scaffold · East Bay',
    imageUrl: EVIDENCE_IMAGES.rebarFixed,
    imageFileName: 'podium-b2-scaffold.jpg',
    proposedTitle: 'Unverified fall-arrest tie-off on Podium B2 scaffold',
    proposedSeverity: 'Critical',
    boundingBox: {
      left: '28%',
      top: '18%',
      width: '22%',
      height: '62%',
      badgeLabel: 'Person 1 · 82%',
    },
    reviewStatus: 'pending',
  },
];

export const INITIAL_EVIDENCE: EvidenceItem[] = [
  {
    id: 'ev-1',
    fileName: 'pier-b12-original-defect.jpg',
    title: 'Pier B-12 Insufficient Rebar Cover (Before Repair)',
    capturedDate: 'Nov 28, 2026',
    projectCode: 'PRJ-VN-01',
    siteName: 'Tower S10',
    linkedCode: 'NCR-2026-041',
    phase: 'Original Defect',
    imageUrl: EVIDENCE_IMAGES.concreteCrack,
  },
  {
    id: 'ev-2',
    fileName: 'pier-b12-45mm-spacers.jpg',
    title: 'Pier B-12 Realigned Cage with 45mm Spacers',
    capturedDate: 'Dec 03, 2026',
    projectCode: 'PRJ-VN-01',
    siteName: 'Tower S10',
    linkedCode: 'NCR-2026-041',
    phase: 'Corrective Action',
    imageUrl: EVIDENCE_IMAGES.rebarFixed,
  },
  {
    id: 'ev-3',
    fileName: 'zone-a-level4-crew.jpg',
    title: 'Level 4 Slab Crew — AI PPE Detection Frame',
    capturedDate: 'Dec 04, 2026',
    projectCode: 'PRJ-VN-01',
    siteName: 'Tower S10',
    linkedCode: 'ISS-2026-149 (Draft)',
    phase: 'AI PPE Capture',
    imageUrl: EVIDENCE_IMAGES.ppeCrew,
  },
  {
    id: 'ev-4',
    fileName: 'floor2-window-plaster.jpg',
    title: 'Floor 2 Window Area Wall Cracks & Peeling Plaster',
    capturedDate: 'Dec 01, 2026',
    projectCode: 'PRJ-VN-01',
    siteName: 'Tower S10',
    linkedCode: 'NCR-2026-042',
    phase: 'Site Inspection',
    imageUrl: EVIDENCE_IMAGES.wallPlaster,
  },
];

export const REFERENCE_PROCEDURES: ReferenceProcedure[] = [
  {
    code: 'QCP-STR-04 (Rev 4)',
    title: 'Concrete Cover & Rebar Inspection',
    section: 'Section 3.2',
    guidance:
      'For Pier B-12 concrete cover verification, minimum cover before formwork closure must be 45mm measured at 600mm spacer intervals.',
  },
  {
    code: 'QCP-STL-02 (Rev 3)',
    title: 'High-Strength Anchor Bolt Torque Verification',
    section: 'Section 5.1',
    guidance:
      'Structural truss anchor bolts require calibrated torque verification to 380 Nm (+/- 5%) with dual-witness QA/QC sign-off.',
  },
  {
    code: 'HSE-PPE-01 (Rev 6)',
    title: 'Site Personal Protective Equipment & Human Review',
    section: 'Section 2.4',
    guidance:
      'Automated PPE camera detections must be confirmed by an authorized safety or QA/QC engineer before logging an official Safety Incident.',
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
    summary: 'Inspect on site, record issues, upload evidence, and view permitted records.',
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
    summary: 'Review issues, manage NCR verification, and close or reopen NCRs per policy.',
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
    summary: 'Assign work, follow up corrective actions, and track deadlines.',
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
    summary: 'View project quality status and outstanding issues (read-only).',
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
