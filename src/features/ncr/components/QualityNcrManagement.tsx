import React, { useMemo, useState } from 'react';
import { Camera, ChevronLeft, ChevronRight, Plus, X } from 'lucide-react';
import { QualityLayout } from '@/components/layout/QualityLayout';
import { SeverityText, StatusBadge } from '@/components/ui/StatusBadge';
import { useQuality } from '@/features/quality/state/QualityContext';
import { canReviewNcr } from '@/features/quality/roleUi';
import { CATEGORY_ISSUE_CATEGORY, CATEGORY_SEVERITY } from '@/features/checklists/checklistMapping';

import { useLanguage } from '@/features/quality/i18n';
const PAGE_SIZE = 6;

interface QualityNcrManagementProps {
  // Dùng khi nhúng vào tab "Chờ kiểm tra lại" (lọc sẵn trạng thái).
  initialStatusFilter?: string;
  // Nhúng vào tab: không vẽ lại shell (sidebar/thanh ngang), lọc theo công trường đang chọn.
  embedded?: boolean;
}

export function QualityNcrManagement({ initialStatusFilter, embedded = false }: QualityNcrManagementProps) {
  const { t } = useLanguage();
  const { state, route, navigate, createNcr, currentUser, selectedProjectId } = useQuality();

  // Trạng thái mở sẵn theo tab (không có UI lọc — người dùng chỉ chọn công trường ở thanh ngang).
  const statusFilter = route.initialStatusFilter || initialStatusFilter || 'all';
  const [page, setPage] = useState(1);

  const [createModalOpen, setCreateModalOpen] = useState(false);
  // Form tạo NCR: chọn bộ checklist trước → đánh dấu các điều chưa đạt → kèm ảnh hiện trường.
  const [newChecklistId, setNewChecklistId] = useState('');
  const [newViolations, setNewViolations] = useState<Record<string, boolean>>({});
  const [itemNotes, setItemNotes] = useState<Record<string, string>>({});
  const [newPhoto, setNewPhoto] = useState<{ filename: string; dataUrl: string } | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newProjectId, setNewProjectId] = useState(selectedProjectId ?? state.projects[0]?.id ?? 'prj-vn-01');
  const [newSiteId, setNewSiteId] = useState(state.sites[0]?.id || 'site-hcm-01');
  const [newLocation, setNewLocation] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newAssignee, setNewAssignee] = useState('Unassigned');
  const [newDueDate, setNewDueDate] = useState('2026-12-12');

  const activeNcrCount = state.ncrs.filter(
    (n) => n.status !== 'Verified / Closed' && n.status !== 'Rejected / False Positive'
  ).length;

  const modalProjectSites = useMemo(
    () => state.sites.filter((s) => s.projectId === newProjectId),
    [state.sites, newProjectId]
  );

  // Nội dung hiển thị theo công trường đang chọn ở thanh ngang.
  const filteredNcrs = useMemo(
    () =>
      state.ncrs.filter(
        (ncr) =>
          (statusFilter === 'all' || ncr.status === statusFilter) &&
          (!selectedProjectId || ncr.projectId === selectedProjectId)
      ),
    [state.ncrs, statusFilter, selectedProjectId]
  );

  const totalPages = Math.max(1, Math.ceil(filteredNcrs.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedNcrs = filteredNcrs.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  // Bộ checklist đang chọn trong form tạo NCR + các điều chưa đạt.
  const createFormChecklist = state.checklists.find((c) => c.id === newChecklistId);
  const failedItems = (createFormChecklist?.items ?? []).filter((i) => newViolations[i.id]);
  const createFormProject = state.projects.find((p) => p.id === newProjectId);
  const createFormSite = state.sites.find((s) => s.id === newSiteId);

  const openCreateModal = () => {
    setNewChecklistId(state.checklists[0]?.id ?? '');
    setNewViolations({});
    setItemNotes({});
    setNewPhoto(null);
    setNewTitle('');
    setNewProjectId(selectedProjectId ?? state.projects[0]?.id ?? 'prj-vn-01');
    const firstSite = state.sites.find((s) => s.projectId === (selectedProjectId ?? state.projects[0]?.id));
    if (firstSite) setNewSiteId(firstSite.id);
    setNewLocation('');
    setNewDescription('');
    setNewAssignee('Unassigned');
    setNewDueDate('2026-12-12');
    setCreateModalOpen(true);
  };

  const onPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setNewPhoto({ filename: file.name, dataUrl: String(reader.result) });
    reader.readAsDataURL(file);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!createFormChecklist || failedItems.length === 0 || !createFormSite || !createFormProject) return;
    const checklistDesc = [
      `NCR lập từ bộ checklist "${createFormChecklist.name}" (${createFormChecklist.code}).`,
      `Căn cứ pháp lý: ${createFormChecklist.legalRefs || '—'}`,
      '',
      'Các điều chưa đạt:',
      ...failedItems.map((i, idx) => {
        const note = itemNotes[i.id]?.trim();
        return `${idx + 1}. ${i.content}${i.legalRef ? ` (${i.legalRef})` : ''}${note ? ` — Ghi chú: ${note}` : ''}`;
      }),
      newDescription.trim() ? '' : '',
      newDescription.trim() ? `Mô tả thêm: ${newDescription.trim()}` : '',
    ].filter((l) => l !== '');

    const created = createNcr({
      title: newTitle.trim() || `[${createFormChecklist.code}] ${createFormChecklist.name}`,
      projectId: createFormProject.id,
      siteId: createFormSite.id,
      category: CATEGORY_ISSUE_CATEGORY[createFormChecklist.category],
      severity: CATEGORY_SEVERITY[createFormChecklist.category],
      locationSummary: newLocation.trim() || createFormSite.name,
      description: checklistDesc.join('\n'),
      assignedTo: newAssignee,
      dueDate: newDueDate,
      evidenceBefore: newPhoto
        ? [
            {
              id: `ev-ckl-${Date.now()}`,
              filename: newPhoto.filename,
              url: newPhoto.dataUrl,
              caption: `Ảnh hiện trường kèm checklist (${createFormChecklist.code})`,
              uploadedAt: new Date().toLocaleDateString('vi-VN'),
              kind: 'before' as const,
            },
          ]
        : [],
      checklistId: createFormChecklist.id,
      failedItemIds: failedItems.map((i) => i.id),
    });
    setCreateModalOpen(false);
    navigate({ screen: 'ncr-detail', ncrId: created.id });
  };

  const body = (
    <>
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl font-semibold text-on-surface">{t("NCR Management")}</h1>
          <p className="text-sm text-on-surface-variant mt-1">
            {t("Track non-conformance reports from triage and assignment through corrective resolution and QA/QC verification.")}
          </p>
        </div>
        {canReviewNcr(currentUser.role) && <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container transition-colors whitespace-nowrap"
          >
            <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>{t("Create NCR")}</span>
          </button>
        </div>}
      </section>

      {/* NCR Table */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden">
        {pagedNcrs.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center gap-3">
            <p className="text-sm font-medium text-on-surface">
              {t("No Non-Conformance Reports match the selected filters.")}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface border-b border-outline-variant">
                <tr>
                  <th className="px-3 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                    {t("NCR Code")}
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-on-surface-variant">
                    {t("Title")}
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                    {t("Severity")}
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                    {t("Due Date")}
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                    {t("Status")}
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                    {t("Updated")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {pagedNcrs.map((ncr) => {
                  return (
                    <tr
                      key={ncr.id}
                      onClick={() => navigate({ screen: 'ncr-detail', ncrId: ncr.id })}
                      className="hover:bg-surface-container-low/50 cursor-pointer transition-colors"
                    >
                      <td className="px-3 py-3 font-mono text-xs text-primary tabular-nums whitespace-nowrap">
                        {ncr.code}
                      </td>
                      <td className="px-3 py-3 text-[13px] font-medium text-on-surface min-w-[200px]">
                        {t(ncr.title)}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <SeverityText severity={ncr.severity} />
                      </td>
                      <td
                        className={`px-3 py-3 font-mono text-xs tabular-nums whitespace-nowrap ${
                          ncr.isOverdue && ncr.status !== 'Verified / Closed'
                            ? 'text-error font-semibold'
                            : 'text-on-surface-variant'
                        }`}
                      >
                        {ncr.dueDisplay}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <StatusBadge status={ncr.status} compact />
                      </td>
                      <td className="px-3 py-3 font-mono text-xs text-on-surface-variant tabular-nums whitespace-nowrap">
                        {ncr.updatedDisplay}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <nav
          aria-label={t("Pagination")}
          className="px-4 py-3 border-t border-outline-variant bg-surface-container-lowest flex items-center justify-between gap-4"
        >
          <span className="text-[13px] text-on-surface-variant tabular-nums">
            {t("Showing")} {filteredNcrs.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}–
            {Math.min(safePage * PAGE_SIZE, filteredNcrs.length)} {t("of")} {filteredNcrs.length} {t("NCRs")}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-outline-variant text-xs font-semibold text-on-surface disabled:text-on-surface-variant disabled:bg-surface disabled:cursor-not-allowed hover:bg-surface-container-low"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t("Previous")}</span>
            </button>
            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pNum) => (
              <button
                key={pNum}
                type="button"
                onClick={() => setPage(pNum)}
                className={`px-2.5 py-1 rounded font-mono text-xs ${
                  pNum === safePage
                    ? 'bg-primary text-on-primary'
                    : 'border border-outline-variant text-on-surface hover:bg-surface-container-low'
                }`}
              >
                {pNum}
              </button>
            ))}
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-outline-variant text-xs font-semibold text-on-surface disabled:text-on-surface-variant disabled:bg-surface disabled:cursor-not-allowed hover:bg-surface-container-low"
            >
              <span>{t("Next")}</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </nav>
      </section>

      {/* Create NCR Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 bg-scrim/50 flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-ncr-title"
            className="w-full max-w-2xl rounded-lg bg-surface-container-lowest border border-outline-variant shadow-xl overflow-hidden"
          >
            <header className="px-6 py-4 border-b border-outline-variant flex items-center justify-between">
              <h2 id="create-ncr-title" className="font-title text-base font-semibold text-on-surface">
                {t("Log New Non-Conformance Report (NCR)")}
              </h2>
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                aria-label={t("Close dialog")}
                className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </header>
            <form onSubmit={handleCreateSubmit} className="p-6 flex flex-col gap-4 max-h-[85vh] overflow-y-auto">
              {/* 1. Tiêu đề */}
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t('NCR Title')}</span>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={createFormChecklist ? `[${createFormChecklist.code}] ${createFormChecklist.name}` : t('NCR Title')}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </label>

              {/* 2. Công trường + Vị trí */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-on-surface">{t('Site')}</span>
                  <select
                    required
                    value={newSiteId}
                    onChange={(e) => setNewSiteId(e.target.value)}
                    className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    {(modalProjectSites.length > 0 ? modalProjectSites : state.sites).map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.code} — {s.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-on-surface">{t('Location Summary')}</span>
                  <input
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder={t('e.g., Zone A · Level 12 · Column C4')}
                    className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </label>
              </div>

              {/* 3. Hạn xử lý + Giao xử lý */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-on-surface">{t('Due Date')}</span>
                  <input
                    type="date"
                    required
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-mono text-[13px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-on-surface">{t('Assign To')}</span>
                  <select
                    value={newAssignee}
                    onChange={(e) => setNewAssignee(e.target.value)}
                    className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="Unassigned">{t('Unassigned (Pending Review)')}</option>
                    {state.users
                      .filter((u) => u.status === 'Active')
                      .map((u) => (
                        <option key={u.id} value={u.name}>
                          {u.name}
                        </option>
                      ))}
                  </select>
                </label>
              </div>

              {/* 4. Bộ checklist + đánh dấu các điều chưa đạt */}
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">
                  {t('Checklist')} <span className="text-error">*</span>
                </span>
                <select
                  required
                  value={newChecklistId}
                  onChange={(e) => {
                    setNewChecklistId(e.target.value);
                    setNewViolations({});
                    setItemNotes({});
                  }}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="">{t('Select Checklist')}</option>
                  {state.checklists.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} — {c.name}
                    </option>
                  ))}
                </select>
                {createFormChecklist && (
                  <span className="text-[11px] text-on-surface-variant">
                    {t('Legal basis')}: {createFormChecklist.legalRefs || '—'}
                  </span>
                )}
              </label>

              {createFormChecklist && (
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-semibold text-on-surface">
                    {t('Mark failed items')} <span className="text-error">*</span>
                  </span>
                  <div className="rounded border border-outline-variant divide-y divide-outline-variant max-h-64 overflow-y-auto">
                    {createFormChecklist.items.map((item, idx) => {
                      const failed = !!newViolations[item.id];
                      return (
                        <div key={item.id} className={`p-3 flex flex-col gap-2 ${failed ? 'bg-error-container/20' : ''}`}>
                          <label className="flex items-start gap-2.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={failed}
                              onChange={(e) => {
                                const checked = e.target.checked;
                                setNewViolations((prev) => ({ ...prev, [item.id]: checked }));
                                if (!checked) {
                                  setItemNotes((prev) => {
                                    const next = { ...prev };
                                    delete next[item.id];
                                    return next;
                                  });
                                }
                              }}
                              className="mt-0.5 w-4 h-4 shrink-0 accent-[#BF0715]"
                            />
                            <span className="text-[13px] text-on-surface">
                              {idx + 1}. {item.content}
                              {item.legalRef && (
                                <span className="block text-[11px] text-on-surface-variant">{item.legalRef}</span>
                              )}
                            </span>
                          </label>
                          {failed && (
                            <input
                              type="text"
                              value={itemNotes[item.id] ?? ''}
                              onChange={(e) => setItemNotes((prev) => ({ ...prev, [item.id]: e.target.value }))}
                              placeholder={t('Site note for this violation...')}
                              className="ml-6.5 w-full rounded border border-outline-variant bg-surface px-3 py-1.5 text-[13px] text-on-surface placeholder:text-outline focus:border-error focus:outline-none"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {failedItems.length === 0 ? (
                    <span className="text-[11px] text-on-surface-variant">
                      {t('Tick the failed items above to attach them to the NCR.')}
                    </span>
                  ) : (
                    <span className="text-[11px] font-semibold text-error">
                      {failedItems.length} {t('item(s) marked as failed')}
                    </span>
                  )}
                </div>
              )}

              {/* 5. Ảnh hiện trường — chụp bằng camera hoặc tải từ thiết bị */}
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t('Site Photo')}</span>
                <div className="flex items-center gap-3">
                  <label
                    htmlFor="ncr-photo-input"
                    className="inline-flex items-center gap-2 px-3 py-2 rounded border border-outline-variant text-xs font-semibold text-on-surface hover:bg-surface-container-low cursor-pointer whitespace-nowrap"
                  >
                    <Camera className="w-4 h-4" aria-hidden="true" />
                    <span>{t('Take / Upload Photo')}</span>
                  </label>
                  <input
                    id="ncr-photo-input"
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    onChange={onPhotoChange}
                  />
                  {newPhoto && (
                    <div className="flex items-center gap-2">
                      <img
                        src={newPhoto.dataUrl}
                        alt={newPhoto.filename}
                        className="w-14 h-14 rounded border border-outline-variant object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setNewPhoto(null)}
                        aria-label={t('Remove')}
                        className="w-7 h-7 rounded flex items-center justify-center text-error hover:bg-error-container/40"
                      >
                        <X className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
                {!newPhoto && (
                  <span className="text-[11px] text-on-surface-variant">
                    {t('Take a photo with the camera or upload from the device.')}
                  </span>
                )}
              </div>

              {/* 6. Mô tả kỹ thuật */}
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t('Technical Description')}</span>
                <textarea
                  rows={2}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder={t('Describe additional deviation details...')}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </label>
              <div className="pt-3 border-t border-outline-variant flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-4 py-2 rounded border border-outline-variant text-sm font-medium text-on-surface hover:bg-surface-container-low"
                >
                  {t("Cancel")}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container"
                >
                  {t("Create NCR")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );

  if (embedded) return body;

  return (
    <QualityLayout activeNav="ncr" breadcrumbs={[{ label: 'NCR Management' }]}>
      {body}
    </QualityLayout>
  );
}
