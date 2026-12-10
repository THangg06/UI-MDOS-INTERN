import React, { useState } from 'react';
import { useOperations } from '@/features/operations/state/OperationsContext';
import { REFERENCE_PROCEDURES } from '@/features/operations/data/sampleData';
import { AssistantMessage } from '@/types/operations';

import { useLanguage } from '@/features/quality/i18n';
const SUGGESTED_QUESTIONS = [
  'Show me unresolved issues in Site A.',
  'Summarize the latest NCRs.',
  'What issues are overdue?',
  'Find the relevant construction quality procedure.',
];

export function AssistantPanel({ onClose }: { onClose: () => void }) {
  const { t } = useLanguage();
  const {
    activeUser,
    records,
    projects,
    assistantMessages,
    appendAssistantMessages,
    navigate,
  } = useOperations();

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const permittedProjectIds = activeUser.allProjectsReadOnly
    ? projects.map((p) => p.id)
    : activeUser.scopes.map((s) => s.projectId);

  const permittedRecords = records.filter((r) => permittedProjectIds.includes(r.projectId));

  const scopeLabel = activeUser.allProjectsReadOnly
    ? 'All Projects (Read-Only)'
    : 'PRJ-VN-01 · Tower S10';

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    setErrorMsg(null);
    setInput('');

    const userMsg: AssistantMessage = {
      id: `msg-u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };
    appendAssistantMessages([userMsg]);
    setLoading(true);

    // Bản file HTML độc lập không có server backend → thông báo "không khả dụng" thay vì báo lỗi fetch.
    if (window.location.protocol === 'file:') {
      setLoading(false);
      appendAssistantMessages([
        {
          id: `msg-a-${Date.now()}`,
          sender: 'assistant',
          sourceType: 'unavailable',
          text: 'Trợ lý AI cần kết nối server backend nên không khả dụng ở bản file HTML độc lập. Các luồng ghi nhận, duyệt và đóng NCR vẫn hoạt động bình thường.',
        },
      ]);
      return;
    }

    try {
      const response = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          activeScope: scopeLabel,
          userName: activeUser.fullName,
          userRole: activeUser.role,
          records: permittedRecords.map((r) => ({
            code: r.code,
            title: r.title,
            projectCode: r.projectCode,
            siteName: r.siteName,
            severity: r.severity,
            status: r.status,
            dueDate: r.dueDate,
            assignedTo: r.assignedTo,
            isOverdue: r.isOverdue,
          })),
          procedures: REFERENCE_PROCEDURES,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Không kết nối được Trợ lý CQMS.');
      }

      const matched = (data.matchedRecordCodes || [])
        .map((code: string) =>
          permittedRecords.find((r) => r.code.toLowerCase() === code.toLowerCase())
        )
        .filter(Boolean)
        .map((r: (typeof permittedRecords)[number]) => ({
          code: `${r.code} · ${r.severity}`,
          title: r.title,
          severity: r.severity,
          dueDate: `Due ${r.dueDate.replace(', 2026', '')}`,
          isOverdue: r.isOverdue,
        }));

      const citation = data.citationCode
        ? REFERENCE_PROCEDURES.find(
            (p) => p.code.toLowerCase() === String(data.citationCode).toLowerCase()
          ) || REFERENCE_PROCEDURES[0]
        : undefined;

      const assistantMsg: AssistantMessage = {
        id: `msg-a-${Date.now()}`,
        sender: 'assistant',
        sourceType:
          data.sourceType === 'reference_document'
            ? 'reference_document'
            : data.sourceType === 'unavailable'
            ? 'unavailable'
            : 'system_records',
        text: data.summary || 'Unable to evaluate query.',
        scopeCountLabel: data.scopeCountLabel || `${matched.length} record(s) in permitted scope`,
        matchedRecords: matched,
        citation: data.sourceType === 'reference_document' ? citation : undefined,
      };

      appendAssistantMessages([assistantMsg]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Yêu cầu tới Trợ lý AI thất bại.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuestion(input);
  };

  const firstName = activeUser.fullName.split(' ')[0];

  return (
    <aside
      aria-label={t("CQMS AI Assistant Panel")}
      className="bg-surface-container-lowest flex flex-col min-h-[calc(100vh-4rem)] border-t lg:border-t-0 border-outline-variant"
    >
      {/* Panel Header & Active Permission Context */}
      <div className="p-4 border-b border-outline-variant flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded bg-primary text-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {t("auto_awesome")}
              </span>
            </span>
            <h2 className="font-title text-[16px] leading-[24px] font-semibold text-on-surface">
              {t("CQMS Assistant")}
            </h2>
            <span className="px-2 py-0.5 rounded bg-surface-variant text-on-surface-variant font-label text-[11px] font-medium whitespace-nowrap">
              {t("Optional")}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("Close assistant panel")}
            className="p-1.5 rounded text-on-surface-variant hover:bg-surface"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {t("close")}
            </span>
          </button>
        </div>

        {/* Visible Project / Site & Permission Scope */}
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-label font-medium">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-primary-90/40 text-primary whitespace-nowrap">
            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
              {t("apartment")}
            </span>
            {scopeLabel}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-surface text-on-surface-variant border border-outline-variant whitespace-nowrap">
            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
              {t("lock")}
            </span>
            {t("Permitted Data Only (")}{t(activeUser.role)})
          </span>
        </div>
      </div>

      {/* Conversation History & Suggested Questions */}
      <div className="flex-1 p-4 flex flex-col gap-4 overflow-y-auto">
        {/* Welcome Message */}
        <div className="p-4 rounded-md bg-surface border border-outline-variant flex flex-col gap-2">
          <p className="font-body text-[14px] leading-[20px] text-on-surface">
            {t("Hello")} {firstName}{t(". Ask about authorized issues, NCRs, or approved construction quality procedures for")} <strong>{scopeLabel}</strong>.
          </p>
          <div className="flex flex-wrap gap-1.5">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={loading}
                onClick={() => sendQuestion(q)}
                className="px-2.5 py-1 rounded-full border border-outline-variant bg-surface-container-lowest text-primary font-label text-[11px] font-medium hover:bg-primary-90/20 text-left disabled:opacity-60"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {assistantMessages.map((msg) => {
          if (msg.sender === 'user') {
            return (
              <div
                key={msg.id}
                className="self-end max-w-[85%] px-3.5 py-2.5 rounded-md bg-primary text-on-primary font-body text-[14px] leading-[20px]"
              >
                {t(msg.text)}
              </div>
            );
          }

          if (msg.sourceType === 'unavailable') {
            return (
              <div
                key={msg.id}
                className="p-3 rounded-md bg-warning-container/40 border border-secondary/40 flex items-start gap-2"
              >
                <span
                  className="material-symbols-outlined text-[18px] text-secondary shrink-0 mt-0.5"
                  aria-hidden="true"
                >
                  {t("info")}
                </span>
                <span className="font-body text-[13px] leading-[18px] text-on-surface">
                  <strong>{t("Information Unavailable:")}</strong> {t(msg.text)}
                </span>
              </div>
            );
          }

          if (msg.sourceType === 'reference_document') {
            return (
              <article
                key={msg.id}
                className="p-4 rounded-md border border-outline-variant bg-surface-container-lowest shadow-sm flex flex-col gap-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-success-container text-on-success-container font-label text-[11px] font-medium whitespace-nowrap">
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                      {t("menu_book")}
                    </span>
                    {t("Source: Reference Document")}
                  </span>
                </div>
                <p className="font-body text-[13px] leading-[18px] text-on-surface text-pretty">
                  {t(msg.text)}
                </p>
                {msg.citation && (
                  <div className="p-2.5 rounded bg-surface border border-outline-variant flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-mono text-[12px] leading-[16px] font-medium text-primary block">
                        {t("Citation:")} {msg.citation.code}
                      </span>
                      <span className="font-body text-[13px] leading-[18px] text-on-surface-variant truncate block">
                        {t(msg.citation.title)} · {msg.citation.section}
                      </span>
                    </div>
                    <span
                      className="material-symbols-outlined text-[18px] text-primary shrink-0"
                      aria-hidden="true"
                    >
                      {t("open_in_new")}
                    </span>
                  </div>
                )}
              </article>
            );
          }

          return (
            <article
              key={msg.id}
              className="p-4 rounded-md border border-outline-variant bg-surface-container-lowest shadow-sm flex flex-col gap-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-info-container text-on-info-container font-label text-[11px] font-medium whitespace-nowrap">
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    {t("database")}
                  </span>
                  {t("Source: System Records")}
                </span>
                {msg.scopeCountLabel && (
                  <span className="font-mono text-[12px] leading-[16px] font-medium text-on-surface-variant tabular-nums">
                    {msg.scopeCountLabel}
                  </span>
                )}
              </div>
              <p className="font-body text-[13px] leading-[18px] text-on-surface">{t(msg.text)}</p>
              {msg.matchedRecords &&
                msg.matchedRecords.map((rec) => (
                  <button
                    key={rec.code}
                    type="button"
                    onClick={() => navigate('workspace')}
                    className={`w-full text-left p-2.5 rounded border flex items-center justify-between gap-2 transition-colors ${
                      rec.isOverdue
                        ? 'border-error/40 bg-error-container/20 hover:bg-error-container/30'
                        : 'border-outline-variant bg-surface hover:bg-primary-90/20'
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="font-mono text-[12px] leading-[16px] font-medium text-primary block">
                        {rec.code}
                      </span>
                      <span className="font-body text-[13px] leading-[18px] text-on-surface truncate block">
                        {t(rec.title)}
                      </span>
                    </div>
                    <span
                      className={`font-mono text-[12px] leading-[16px] font-medium shrink-0 whitespace-nowrap tabular-nums ${
                        rec.isOverdue ? 'text-error' : 'text-on-surface-variant'
                      }`}
                    >
                      {rec.dueDate}
                    </span>
                  </button>
                ))}
            </article>
          );
        })}

        {/* Unavailable Information Reference Example (visible if user hasn't cleared initial conversation) */}
        {assistantMessages.length === 4 && (
          <div className="p-3 rounded-md bg-warning-container/40 border border-secondary/40 flex items-start gap-2">
            <span
              className="material-symbols-outlined text-[18px] text-secondary shrink-0 mt-0.5"
              aria-hidden="true"
            >
              {t("info")}
            </span>
            <span className="font-body text-[13px] leading-[18px] text-on-surface">
              <strong>{t("Information Unavailable:")}</strong> {t("No authorized records or procedures found for Tower S12. Check your project access scope or refine your query.")}
            </span>
          </div>
        )}

        {loading && (
          <div
            role="status"
            className="flex items-center gap-2 px-3 py-2.5 rounded border border-outline-variant bg-info-container/40 text-on-info-container"
          >
            <span className="material-symbols-outlined text-[18px] animate-spin" aria-hidden="true">
              {t("sync")}
            </span>
            <span className="font-body text-[13px]">
              {t("Searching authorized records and quality procedures...")}
            </span>
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="p-3 rounded-md bg-error-container/40 border border-error/40 text-on-error-container font-body text-[13px]"
          >
            {errorMsg}
          </div>
        )}
      </div>

      {/* Chat Input Bar (Text-only, no voice) */}
      <form
        onSubmit={handleSubmit}
        className="p-4 border-t border-outline-variant bg-surface-container-lowest flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t("Ask about authorized issues, NCRs, or procedures...")}
          aria-label={t("Ask CQMS Assistant")}
          className="flex-1 rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-[14px] text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-secondary text-on-secondary font-label text-[12px] font-semibold hover:opacity-95 shrink-0 disabled:opacity-50"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            {t("send")}
          </span>
          <span>{t("Send")}</span>
        </button>
      </form>
    </aside>
  );
}
