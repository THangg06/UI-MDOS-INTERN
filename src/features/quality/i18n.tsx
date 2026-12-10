import { VI_EXTRA } from './viExtra';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, ChevronDown } from 'lucide-react';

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
  // menu / shell mới
  'Overview': 'Tổng quan',
  'Site Management': 'Quản lý công trường',
  'Checklist Management': 'Quản lý bộ checklist',
  'Quality Records': 'Ghi nhận lỗi',
  'New Record': 'Ghi nhận mới',
  'PPE Check': 'Kiểm tra PPE',
  'My Records': 'Ghi nhận của tôi',
  'My Tasks': 'Việc cần khắc phục',
  'My Account': 'Tài khoản của tôi',
  'Selected site': 'Công trường đang chọn',
  'All Sites': 'Tất cả công trường',
  'No notifications': 'Chưa có thông báo',
  'Notifications': 'Thông báo',
  'Feature under development': 'Tính năng đang phát triển',
  'Site Details': 'Chi tiết công trường',
  'Information': 'Thông tin',
  'Members': 'Thành viên',
  'Awaiting Review': 'Chờ đối chiếu',
  'Awaiting Re-check': 'Chờ kiểm tra lại',
  'Collapse navigation': 'Thu gọn menu',
  'Expand navigation': 'Mở rộng menu',
  'No site assigned': 'Chưa có công trường',
  // màn Tài khoản của tôi
  'Name': 'Họ và tên',
  'Role': 'Vai trò',
  'Contact your administrator to change account details.': 'Liên hệ quản trị viên để thay đổi thông tin tài khoản.',
  // tab Thành viên (Quản lý công trường)
  'Assign QA/QC, Site Managers and Technical Officers to this site.': 'Phân công Kỹ sư QA/QC, Chỉ huy trưởng và Cán bộ kỹ thuật vào công trường này.',
  'Add Member': 'Thêm thành viên',
  'Assign Date': 'Ngày phân công',
  'Select User': 'Chọn người dùng',
  'No available users for this role.': 'Không còn người dùng khả dụng cho vai trò này.',
  'No members assigned yet.': 'Chưa có thành viên nào được phân công.',
  'Remove': 'Xóa',
  'Actions': 'Thao tác',
  'This user is already assigned to the site': 'Người dùng này đã được phân công vào công trường',
  'This role already has a member assigned to this site.': 'Vai trò này đã có thành viên được phân công tại công trường.',
  'Member removed from site': 'Đã xóa thành viên khỏi công trường',
  // form công trường
  'Pending Start': 'Chờ khởi công',
  'Under Construction': 'Đang thi công',
  'Handed Over': 'Đã bàn giao',
  'Description': 'Mô tả',
  'Additional information about this site...': 'Nhập thêm thông tin của công trường...',
  // module quản lý bộ checklist + đi khảo sát
  'Site Survey': 'Đi khảo sát',
  'Checklist sets per infrastructure type, based on QCVN/TCVN regulations, for site surveys.': 'Các bộ checklist theo từng loại hạ tầng, căn cứ QCVN/TCVN, dùng cho khảo sát hiện trường.',
  'Add Checklist': 'Thêm bộ checklist',
  'Edit Checklist': 'Sửa bộ checklist',
  'Delete Checklist': 'Xóa bộ checklist',
  'Delete this checklist and all its items?': 'Xóa bộ checklist này cùng toàn bộ các điều?',
  'Delete': 'Xóa',
  'Delete site': 'Xóa công trường',
  'Only sites pending start can be deleted': 'Chỉ công trường ở trạng thái Chờ khởi công mới được xóa',
  'items': 'điều',
  'Save Checklist': 'Lưu bộ checklist',
  'Checklist': 'Bộ checklist',
  'Checklist Code': 'Mã bộ checklist',
  'Checklist Name': 'Tên bộ checklist',
  'Infrastructure Type': 'Loại hạ tầng',
  'Legal basis': 'Căn cứ pháp lý',
  'Checklist Items': 'Các điều của checklist',
  'Add Item': 'Thêm điều',
  'Inspection criterion...': 'Tiêu chí kiểm tra...',
  'Legal ref': 'Căn cứ',
  'No checklists yet.': 'Chưa có bộ checklist nào.',
  'Start Survey': 'Đi khảo sát',
  'If any checklist criterion is violated, an issue must be created based on that checklist.': 'Chỉ cần 1 điều trong checklist bị vi phạm thì phải lập lỗi dựa trên checklist đó.',
  'Pass': 'Đạt',
  'Violation': 'Vi phạm',
  'N/A': 'Không áp dụng',
  'Site note for this violation...': 'Ghi chú hiện trường cho điều vi phạm...',
  'Violated criteria': 'Số điều vi phạm',
  'Complete Survey & Create Issues': 'Hoàn thành khảo sát & lập lỗi',
  'Survey completed. Issues created from checklist violations:': 'Hoàn thành khảo sát. Số lỗi đã lập từ checklist:',
  // form tạo NCR theo checklist
  'Select Checklist': 'Chọn bộ checklist',
  'Mark failed items': 'Đánh dấu các điều chưa đạt',
  'Tick the failed items above to attach them to the NCR.': 'Tick vào các điều chưa đạt để kèm theo NCR.',
  'item(s) marked as failed': 'điều được đánh dấu chưa đạt',
  'Site Photo': 'Ảnh hiện trường',
  'Take / Upload Photo': 'Chụp ảnh / Tải ảnh',
  'Take a photo with the camera or upload from the device.': 'Chụp ảnh bằng camera hoặc tải ảnh từ thiết bị.',
  'Describe additional deviation details...': 'Mô tả thêm chi tiết sai lệch (không bắt buộc)...',
  // bảng danh sách bộ checklist
  'No.': 'STT',
  'Items': 'Số điều',
  // chi tiết NCR — thẻ checklist
  'Based Checklist': 'Bộ checklist áp dụng',
  'Failed items in this checklist': 'Các điều chưa đạt trong checklist',
  'No failed items recorded.': 'Không ghi nhận điều chưa đạt nào.',
  // phân trang & từ ghép
  'of': '/',
  'in': 'trong',
  'sites': 'công trường',
  // đăng nhập
  'Demo accounts (any password with 8+ characters)': 'Tài khoản demo (mật khẩu bất kỳ từ 8 ký tự trở lên)',
};

// Labels shown the same in every language.
const ALL: Record<string, string> = {};

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (s: string) => string }>({
  lang: 'vi',
  setLang: () => {},
  t: (s) => s,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  // Hệ thống hiển thị duy nhất tiếng Việt; chọn English chỉ hiện thông báo
  // "Tính năng đang phát triển" (xử lý trong LanguageSelect).
  const [lang] = useState<Lang>('vi');
  useEffect(() => {
    localStorage.setItem(KEY, 'vi');
    document.documentElement.lang = lang;
  }, [lang]);
  const t = (s: string) => ALL[s] ?? VI[s] ?? VI_EXTRA[s] ?? s;
  return <Ctx.Provider value={{ lang, setLang: () => {}, t }}>{children}</Ctx.Provider>;
}

export const useLanguage = () => useContext(Ctx);

// Cờ SVG nhỏ (Windows không render emoji cờ trong select/options nên dùng SVG).
function UKFlag() {
  return (
    <svg viewBox="0 0 60 30" className="h-3.5 w-5 shrink-0 rounded-[2px] ring-1 ring-outline-variant/60" aria-hidden="true">
      <g>
        <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
        <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" fill="none" stroke="#C8102E" strokeWidth="4" clipPath="url(#uk-t)" />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" strokeWidth="4" clipPath="url(#uk-t)" />
        <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
        <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
        <defs>
          <clipPath id="uk-t">
            <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
          </clipPath>
        </defs>
      </g>
    </svg>
  );
}

function VNFlag() {
  return (
    <svg viewBox="0 0 30 20" className="h-3.5 w-5 shrink-0 rounded-[2px] ring-1 ring-outline-variant/60" aria-hidden="true">
      <rect width="30" height="20" fill="#DA251D" />
      <path
        fill="#FFFF00"
        d="M15 4.2l1.3 3.98h4.18l-3.39 2.46 1.3 3.98L15 12.15l-3.39 2.47 1.3-3.98-3.39-2.46h4.18z"
      />
    </svg>
  );
}

const LANG_OPTIONS: Array<{ code: Lang; label: string; Flag: () => ReactNode }> = [
  { code: 'en', label: 'English', Flag: UKFlag },
  { code: 'vi', label: 'Tiếng Việt', Flag: VNFlag },
];

export function LanguageSelect({ className = '' }: { className?: string }) {
  const { lang, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // Đóng khi click ra ngoài.
  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [open]);

  // Tự ẩn thông báo sau 3 giây.
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(false), 3000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const active = LANG_OPTIONS.find((o) => o.code === lang) ?? LANG_OPTIONS[1];

  return (
    <div ref={rootRef} className={`relative shrink-0 ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={t('Language')}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex items-center gap-2 rounded border border-outline-variant bg-surface px-2.5 py-1.5 text-xs font-semibold text-on-surface whitespace-nowrap hover:bg-surface-container-low transition-colors"
      >
        <active.Flag />
        <span>{active.label}</span>
        <ChevronDown className={`w-3.5 h-3.5 text-on-surface-variant transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>

      {notice && (
        <div
          role="status"
          className="absolute right-0 top-full mt-1.5 z-50 px-3 py-2 rounded-md border border-secondary/40 bg-warning-container/60 text-on-surface shadow-lg whitespace-nowrap text-xs font-medium"
        >
          {t('Feature under development')}
        </div>
      )}

      {open && (
        <div
          role="listbox"
          aria-label={t('Language')}
          className="absolute right-0 mt-1.5 w-44 bg-surface-container-lowest border border-outline-variant rounded-md shadow-lg z-50 py-1"
        >
          {LANG_OPTIONS.map(({ code, label, Flag }) => {
            // Tiếng Việt là ngôn ngữ duy nhất; chọn English chỉ hiện thông báo.
            const disabled = code === 'en';
            return (
              <button
                key={code}
                type="button"
                role="option"
                aria-selected={lang === code}
                aria-disabled={disabled}
                onClick={() => {
                  if (disabled) {
                    setNotice(true);
                    setOpen(false);
                    return;
                  }
                  setOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium text-left transition-colors ${
                  lang === code
                    ? 'bg-surface-container-low text-primary'
                    : disabled
                      ? 'text-on-surface-variant/60 hover:bg-surface-container-low'
                      : 'text-on-surface hover:bg-surface-container-low'
                }`}
              >
                <Flag />
                <span className="flex-1 truncate">{label}</span>
                {disabled && <span className="text-[10px] text-on-surface-variant">Sắp có</span>}
                {lang === code && <Check className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export const exportedForCheck = { VI: { ...VI_EXTRA, ...VI } };
