import type { ChecklistCategory, Issue } from '@/types/quality';

// Ánh xạ chuyên ngành checklist → phân loại lỗi trong hệ thống.
export const CATEGORY_ISSUE_TYPE: Record<ChecklistCategory, Issue['type']> = {
  building: 'Quality',
  road: 'Quality',
  bridge: 'Quality',
  metro: 'MEP',
  drainage: 'MEP',
  safety: 'Safety',
};

export const CATEGORY_ISSUE_CATEGORY: Record<ChecklistCategory, Issue['category']> = {
  building: 'Structural Concrete',
  road: 'Waterproofing & Civil',
  bridge: 'Structural Concrete',
  metro: 'MEP & Electrical',
  drainage: 'MEP & Electrical',
  safety: 'Fall Protection & Safety',
};

// Mức độ gợi ý theo chuyên ngành (an toàn/metro → nghiêm trọng hơn).
export const CATEGORY_SEVERITY: Record<ChecklistCategory, Issue['severity']> = {
  building: 'Major',
  road: 'Major',
  bridge: 'Critical',
  metro: 'Critical',
  drainage: 'Major',
  safety: 'Critical',
};
