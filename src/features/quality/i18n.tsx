import { VI_EXTRA } from './viExtra';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type Lang = 'en' | 'vi';
const KEY = 'cqms_lang_v1';

// ponytail: dictionary keyed by English text; missing key falls back to English.
// VI = shell/roles/workspace; viExtra.ts = remaining screens. Stored data (sample records) is not translated.
const VI: Record<string, string> = {
  // roles
  'QA/QC Engineer': 'Kỹ sư QA/QC',
  'Site Manager': 'Chỉ huy trưởng',
  'Technical Officer': 'Cán bộ kỹ thuật',
  Director: 'Ban quản lý',
  // nav
  Dashboard: 'Tổng quan',
  'My Workspace': 'Không gian làm việc',
  'Tasks & Drafts': 'Công việc & bản nháp',
  'Projects & Sites': 'Dự án & công trường',
  'Issues / Incidents': 'Lỗi / Sự cố',
  'NCR Management': 'Quản lý NCR',
  'Site Issues': 'Lỗi hiện trường',
  'Corrective Actions': 'Khắc phục',
  'Inspection Findings': 'Lỗi kiểm tra',
  'Review & Verification': 'Duyệt & nghiệm thu',
  'My Findings': 'Lỗi tôi ghi nhận',
  'Assigned Repairs': 'Việc khắc phục được giao',
  'Safety Incidents': 'Sự cố an toàn',
  'Safety NCRs': 'NCR an toàn',
  'My Corrective Actions': 'Khắc phục của tôi',
  'AI Vision PPE': 'AI nhận diện PPE',
  Reports: 'Báo cáo',
  'User Management': 'Quản lý người dùng',
  Settings: 'Cài đặt',
  'Enterprise Quality': 'Chất lượng doanh nghiệp',
  'Audit Mode Active': 'Đang bật chế độ kiểm toán',
  'Standard Mode': 'Chế độ chuẩn',
  'Open navigation menu': 'Mở menu điều hướng',
  'Search issues, NCRs, sites...': 'Tìm lỗi, NCR, công trường...',
  'Global search': 'Tìm kiếm chung',
  'No matching issues, NCRs, projects, or sites.': 'Không có kết quả phù hợp.',
  'Mark all read': 'Đánh dấu đã đọc',
  New: 'Mới',
  'Workspace Settings': 'Cài đặt không gian',
  'Reset Sample Data': 'Đặt lại dữ liệu mẫu',
  'Sign Out': 'Đăng xuất',
  Language: 'Ngôn ngữ',
  'Reset all demo records? This cannot be undone.': 'Đặt lại toàn bộ dữ liệu demo? Không thể hoàn tác.',
  Issue: 'Lỗi',
  Project: 'Dự án',
  Site: 'Công trường',
  // role profiles
  'Portfolio Overview': 'Tổng quan chất lượng',
  'Oversee construction quality, audit readiness and cross-project performance.':
    'Xem tình hình chất lượng, mức sẵn sàng kiểm toán và hiệu quả giữa các dự án (chỉ xem).',
  'Review portfolio risks': 'Xem rủi ro toàn danh mục',
  'Follow overdue and critical NCRs': 'Theo dõi NCR quá hạn và nghiêm trọng',
  'Read reports; no edit rights': 'Đọc báo cáo, không có quyền sửa',
  'Site Coordination': 'Điều phối công trường',
  'Quality Inspection Desk': 'Bàn duyệt chất lượng',
  'My Field Tasks': 'Việc hiện trường của tôi',
  // workspace
  Workspace: 'Không gian làm việc',
  'Tasks, deadlines & drafts': 'Công việc, hạn xử lý & bản nháp',
  'Record a finding': 'Ghi nhận lỗi',
  'Review PPE alerts': 'Xem cảnh báo PPE',
  'Demo workspace · browser data only. Role filtering is not server authorization. Saved drafts are local records, not an offline sync queue.':
    'Bản demo · dữ liệu trong trình duyệt. Lọc theo vai trò không phải phân quyền máy chủ. Bản nháp lưu cục bộ, chưa phải hàng đợi đồng bộ offline.',
  'Active PPE alerts': 'Cảnh báo PPE đang mở',
  'Open NCRs': 'NCR đang mở',
  'Awaiting assignment': 'Chờ giao việc',
  'My assigned records': 'Việc được giao cho tôi',
  'Awaiting QA/QC review': 'Chờ QA/QC duyệt',
  'Overdue NCRs': 'NCR quá hạn',
  'Saved record drafts': 'Bản nháp đã lưu',
  'View records': 'Xem danh sách',
  'Inspection & verification queue': 'Hàng đợi duyệt & nghiệm thu',
  'Site assignment queue': 'Hàng đợi giao việc',
  'My corrective work': 'Việc khắc phục của tôi',
  'Work records': 'Hồ sơ công việc',
  'All assigned projects': 'Mọi dự án được giao',
  Queue: 'Hàng đợi',
  'Open records': 'Hồ sơ đang mở',
  'All records': 'Mọi hồ sơ',
  'Assigned to me': 'Giao cho tôi',
  'Awaiting review': 'Chờ duyệt',
  Overdue: 'Quá hạn',
  'Saved drafts': 'Bản nháp',
  Severity: 'Mức độ',
  'All severities': 'Mọi mức độ',
  'Record type': 'Loại hồ sơ',
  'All types': 'Mọi loại',
  Finding: 'Lỗi',
  Draft: 'Bản nháp',
  'Created from': 'Tạo từ',
  'Created until': 'Tạo đến',
  Search: 'Tìm',
  'Record code, title or assignee': 'Mã, tiêu đề hoặc người phụ trách',
  Record: 'Hồ sơ',
  Owner: 'Phụ trách',
  Status: 'Trạng thái',
  Deadline: 'Hạn',
  Action: 'Thao tác',
  Open: 'Mở',
  'Not set': 'Chưa đặt',
  'No matching records. Change filters or record a new finding.':
    'Không có hồ sơ phù hợp. Đổi bộ lọc hoặc ghi nhận lỗi mới.',
  // status/severity
  'Pending Review': 'Chờ duyệt',
  Assigned: 'Đã giao',
  'In Progress': 'Đang xử lý',
  Resolved: 'Đã khắc phục',
  'Verified / Closed': 'Đã đóng',
  Reopened: 'Trả lại',
  'Rejected / False Positive': 'Từ chối',
  Archived: 'Lưu trữ',
  Critical: 'Nghiêm trọng',
  Major: 'Lớn',
  Minor: 'Nhỏ',
  // login
  'Construction Quality Management System': 'Hệ thống quản lý chất lượng công trình',
  'Construction Quality and Safety Management': 'Quản lý chất lượng và an toàn xây dựng',
  'Enterprise Site Governance & Audit Platform': 'Nền tảng quản trị công trường & kiểm toán',
  'Welcome back': 'Chào mừng trở lại',
  'Sign in with your enterprise credentials to continue.': 'Đăng nhập bằng tài khoản doanh nghiệp để tiếp tục.',
  'Please correct the highlighted fields before signing in.': 'Vui lòng sửa các trường được đánh dấu trước khi đăng nhập.',
  'Email address': 'Địa chỉ email',
  'Enter a valid work email address.': 'Nhập email công việc hợp lệ.',
  Password: 'Mật khẩu',
  'Enter your password': 'Nhập mật khẩu',
  'Password must be at least 8 characters.': 'Mật khẩu tối thiểu 8 ký tự.',
  'Remember me': 'Ghi nhớ đăng nhập',
  'Forgot password?': 'Quên mật khẩu?',
  'Sign In': 'Đăng nhập',
  'Account not found or inactive': 'Không tìm thấy tài khoản hoặc tài khoản bị khóa',
  'Your role cannot perform this action': 'Vai trò của bạn không có quyền thực hiện thao tác này',
  'Your role cannot open this screen': 'Vai trò của bạn không mở được màn hình này',
};

// Labels shown the same in every language.
const ALL: Record<string, string> = {};

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (s: string) => string }>({
  lang: 'en',
  setLang: () => {},
  t: (s) => s,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem(KEY) === 'vi' ? 'vi' : 'en'));
  useEffect(() => {
    localStorage.setItem(KEY, lang);
    document.documentElement.lang = lang;
  }, [lang]);
  const t = (s: string) => ALL[s] ?? (lang === 'vi' ? VI[s] ?? VI_EXTRA[s] ?? s : s);
  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>;
}

export const useLanguage = () => useContext(Ctx);

export function LanguageSelect({ className = '' }: { className?: string }) {
  const { lang, setLang, t } = useLanguage();
  return (
    <select
      aria-label={t('Language')}
      value={lang}
      onChange={(e) => setLang(e.target.value as Lang)}
      className={`rounded border border-outline-variant bg-surface px-2 py-1.5 text-xs font-semibold text-on-surface ${className}`}
    >
      <option value="en">English</option>
      <option value="vi">Tiếng Việt</option>
    </select>
  );
}

export const exportedForCheck = { VI: { ...VI_EXTRA, ...VI } };
