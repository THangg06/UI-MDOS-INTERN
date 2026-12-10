import React, { useState } from 'react';
import { FileText, Pencil, Plus, Trash2, X } from 'lucide-react';
import { QualityLayout } from '@/components/layout/QualityLayout';
import { useQuality } from '@/features/quality/state/QualityContext';
import { useLanguage } from '@/features/quality/i18n';
import { ChecklistCategory, ChecklistItem, ChecklistTemplate } from '@/types/quality';

const CATEGORIES: Array<{ key: ChecklistCategory; label: string }> = [
  { key: 'building', label: 'Nhà cao tầng — Bê tông cốt thép' },
  { key: 'road', label: 'Đường ô tô' },
  { key: 'bridge', label: 'Cầu' },
  { key: 'metro', label: 'Đường sắt đô thị (metro)' },
  { key: 'drainage', label: 'Cấp thoát nước' },
  { key: 'safety', label: 'An toàn lao động & PPE' },
];

export const checklistCategoryLabel = (key: ChecklistCategory) =>
  CATEGORIES.find((c) => c.key === key)?.label ?? key;

interface EditorItem extends ChecklistItem {}

export function QualityChecklistManagement() {
  const { t } = useLanguage();
  const { state, createChecklist, updateChecklist, deleteChecklist } = useQuality();

  const [editorOpen, setEditorOpen] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [editing, setEditing] = useState<ChecklistTemplate | null>(null);
  const [formCode, setFormCode] = useState('');
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<ChecklistCategory>('building');
  const [formLegalRefs, setFormLegalRefs] = useState('');
  const [formItems, setFormItems] = useState<EditorItem[]>([]);

  const openAdd = () => {
    setEditing(null);
    setFormCode(`CKL-${String(state.checklists.length + 1).padStart(3, '0')}`);
    setFormName('');
    setFormCategory('building');
    setFormLegalRefs('');
    setFormItems([{ id: `it-${Date.now()}`, content: '', legalRef: '' }]);
    setEditorOpen(true);
  };

  const openEdit = (template: ChecklistTemplate) => {
    setEditing(template);
    setFormCode(template.code);
    setFormName(template.name);
    setFormCategory(template.category);
    setFormLegalRefs(template.legalRefs);
    setFormItems(template.items.map((i) => ({ ...i })));
    setEditorOpen(true);
  };

  const updateItem = (id: string, patch: Partial<EditorItem>) =>
    setFormItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  const handleDelete = (template: ChecklistTemplate) => {
    if (window.confirm(t('Delete this checklist and all its items?'))) deleteChecklist(template.id);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || formItems.length === 0) return;
    const items = formItems
      .filter((i) => i.content.trim())
      .map((i, idx) => ({ ...i, content: i.content.trim(), legalRef: i.legalRef.trim(), id: i.id || `it-${Date.now()}-${idx}` }));
    if (editing) {
      updateChecklist(editing.id, {
        code: formCode.trim(),
        name: formName.trim(),
        category: formCategory,
        legalRefs: formLegalRefs.trim(),
        items,
      });
    } else {
      createChecklist({
        code: formCode.trim(),
        name: formName.trim(),
        category: formCategory,
        legalRefs: formLegalRefs.trim(),
        items,
      });
    }
    setEditorOpen(false);
  };

  const body = (
    <>
      {/* Page Header */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl font-semibold text-on-surface">{t('Checklist Management')}</h1>
          <p className="text-sm text-on-surface-variant mt-1">
            {t('Checklist sets per infrastructure type, based on QCVN/TCVN regulations, for site surveys.')}
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container transition-colors whitespace-nowrap"
        >
          <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
          <span>{t('Add Checklist')}</span>
        </button>
      </section>

      {/* Bảng danh sách bộ checklist */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden">
        {state.checklists.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center gap-3">
            <FileText className="w-8 h-8 text-on-surface-variant" aria-hidden="true" />
            <p className="text-sm text-on-surface-variant">{t('No checklists yet.')}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface border-b border-outline-variant">
                <tr>
                  <th className="px-4 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap w-14">
                    {t('No.')}
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                    {t('Checklist Code')}
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-on-surface-variant">
                    {t('Checklist Name')}
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                    {t('Infrastructure Type')}
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                    {t('Legal basis')}
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                    {t('Items')}
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-on-surface-variant text-right whitespace-nowrap">
                    {t('Actions')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {state.checklists.map((tpl, idx) => (
                  <tr
                    key={tpl.id}
                    onClick={() => setDetailId(tpl.id)}
                    className="hover:bg-surface-container-low/50 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3 font-mono text-[13px] text-on-surface-variant tabular-nums whitespace-nowrap">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-3 font-mono text-[13px] text-primary whitespace-nowrap">
                      {tpl.code}
                    </td>
                    <td className="px-4 py-3 text-[13px] font-medium text-on-surface">
                      {tpl.name}
                    </td>
                    <td className="px-4 py-3 text-[13px] text-on-surface-variant whitespace-nowrap">
                      {checklistCategoryLabel(tpl.category)}
                    </td>
                    <td className="px-4 py-3 text-xs text-on-surface-variant">
                      {tpl.legalRefs || '—'}
                    </td>
                    <td className="px-4 py-3 text-[13px] text-on-surface tabular-nums whitespace-nowrap">
                      {tpl.items.length}
                    </td>
                    <td
                      className="px-4 py-3 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(tpl)}
                          aria-label={t('Edit Checklist')}
                          className="inline-flex items-center justify-center px-2.5 py-1.5 rounded border border-outline-variant text-on-surface hover:bg-surface-container-low"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(tpl)}
                          aria-label={t('Delete Checklist')}
                          className="inline-flex items-center justify-center px-2.5 py-1.5 rounded border border-outline-variant text-error hover:bg-error-container/40"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );

  const detailTemplate = state.checklists.find((c) => c.id === detailId) || null;

  return (
    <QualityLayout activeNav="checklists" breadcrumbs={[{ label: 'Checklist Management' }]}>
      {body}

      {/* Popup chi tiết bộ checklist — mở khi click vào dòng */}
      {detailTemplate && (
        <div className="fixed inset-0 z-50 bg-scrim/50 flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="checklist-detail-title"
            className="w-full max-w-2xl rounded-lg bg-surface-container-lowest border border-outline-variant shadow-xl overflow-hidden max-h-[92vh] flex flex-col"
          >
            <header className="px-6 py-4 border-b border-outline-variant flex items-start justify-between gap-4">
              <div className="flex flex-col gap-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[13px] text-primary px-2 py-0.5 rounded bg-primary-90/50">
                    {detailTemplate.code}
                  </span>
                  <h2 id="checklist-detail-title" className="font-title text-base font-semibold text-on-surface truncate">
                    {detailTemplate.name}
                  </h2>
                </div>
                <p className="text-xs text-on-surface-variant">
                  {checklistCategoryLabel(detailTemplate.category)} · {t('Legal basis')}:{' '}
                  {detailTemplate.legalRefs || '—'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailId(null)}
                aria-label={t('Close dialog')}
                className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </header>
            <div className="p-6 overflow-y-auto">
              <ol className="flex flex-col divide-y divide-outline-variant">
                {detailTemplate.items.map((item, idx) => (
                  <li key={item.id} className="flex items-start justify-between gap-3 py-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span className="w-5 h-5 rounded-full bg-surface-container text-primary text-[11px] font-mono flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span className="text-[13px] text-on-surface">{item.content}</span>
                    </div>
                    <span className="text-[11px] font-medium text-on-surface-variant whitespace-nowrap shrink-0">
                      {item.legalRef}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
            <footer className="px-6 py-4 border-t border-outline-variant flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDetailId(null)}
                className="px-4 py-2 rounded border border-outline-variant text-sm font-medium text-on-surface hover:bg-surface-container-low"
              >
                {t('Close dialog')}
              </button>
              <button
                type="button"
                onClick={() => {
                  const tpl = detailTemplate;
                  setDetailId(null);
                  openEdit(tpl);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container"
              >
                <Pencil className="w-4 h-4" aria-hidden="true" />
                <span>{t('Edit Checklist')}</span>
              </button>
            </footer>
          </div>
        </div>
      )}

      {/* Add / Edit Checklist Modal */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 bg-scrim/50 flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="checklist-modal-title"
            className="w-full max-w-2xl rounded-lg bg-surface-container-lowest border border-outline-variant shadow-xl overflow-hidden max-h-[92vh] flex flex-col"
          >
            <header className="px-6 py-4 border-b border-outline-variant flex items-start justify-between gap-4">
              <h2 id="checklist-modal-title" className="font-title text-base font-semibold text-on-surface">
                {editing ? t('Edit Checklist') : t('Add Checklist')}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                aria-label={t('Close dialog')}
                className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </header>
            <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4 overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-on-surface">{t('Checklist Code')}</span>
                  <input
                    type="text"
                    required
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-mono text-[13px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </label>
                <label className="flex flex-col gap-1.5 sm:col-span-2">
                  <span className="text-xs font-semibold text-on-surface">{t('Checklist Name')}</span>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-on-surface">{t('Infrastructure Type')}</span>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as ChecklistCategory)}
                    className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.key} value={c.key}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-on-surface">{t('Legal basis')}</span>
                  <input
                    type="text"
                    value={formLegalRefs}
                    onChange={(e) => setFormLegalRefs(e.target.value)}
                    placeholder={t('e.g., TCVN 4055:2012 · QCVN 18:2021/BXD')}
                    className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </label>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-on-surface">{t('Checklist Items')}</span>
                  <button
                    type="button"
                    onClick={() => setFormItems((prev) => [...prev, { id: `it-${Date.now()}`, content: '', legalRef: '' }])}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t('Add Item')}</span>
                  </button>
                </div>
                <div className="flex flex-col gap-2">
                  {formItems.map((item, idx) => (
                    <div key={item.id} className="flex items-start gap-2">
                      <span className="w-5 h-5 rounded-full bg-surface-container text-primary text-[11px] font-mono flex items-center justify-center shrink-0 mt-2">
                        {idx + 1}
                      </span>
                      <input
                        type="text"
                        required
                        value={item.content}
                        onChange={(e) => updateItem(item.id, { content: e.target.value })}
                        placeholder={t('Inspection criterion...')}
                        className="flex-1 rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-[13px] text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                      <input
                        type="text"
                        value={item.legalRef}
                        onChange={(e) => updateItem(item.id, { legalRef: e.target.value })}
                        placeholder={t('Legal ref')}
                        className="w-36 rounded border border-outline-variant bg-surface-container-lowest px-2.5 py-2 text-xs text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                      <button
                        type="button"
                        onClick={() => setFormItems((prev) => prev.filter((i) => i.id !== item.id))}
                        aria-label={t('Remove')}
                        className="w-8 h-8 rounded flex items-center justify-center text-error hover:bg-error-container/40 shrink-0"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-outline-variant flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="px-4 py-2 rounded border border-outline-variant bg-surface-container-lowest text-sm font-medium text-on-surface hover:bg-surface-container-low"
                >
                  {t('Cancel')}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container"
                >
                  {t('Save Checklist')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </QualityLayout>
  );
}
