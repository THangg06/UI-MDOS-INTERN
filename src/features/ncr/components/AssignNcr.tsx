import { useState, type FormEvent } from 'react';
import type { AppRoute, NcrRecord, TeamMember } from '@/types/inspection';

import { useLanguage } from '@/features/quality/i18n';
interface AssignNcrProps {
  ncr: NcrRecord;
  teamMembers: TeamMember[];
  onConfirmAssignment: (
    ncrId: string,
    assigneeId: string,
    assigneeName: string,
    dueDate: string,
    notes: string
  ) => void;
  onNavigate: (route: AppRoute) => void;
}

export function AssignNcr({
  ncr,
  teamMembers,
  onConfirmAssignment,
  onNavigate,
}: AssignNcrProps) {
  const { t } = useLanguage();
  const assignableMembers = teamMembers.filter((m) => m.id !== 'tm-elena');
  const defaultAssignee =
    assignableMembers.find((m) => m.id === ncr.assigneeId) || assignableMembers[0];

  const [assigneeId, setAssigneeId] = useState(defaultAssignee.id);
  const [dueDate, setDueDate] = useState(ncr.dueDate || '2026-12-10');
  const [notes, setNotes] = useState(
    ncr.assignmentNotes ||
      'Coordinate with MEP subcontractor to reroute 150mm conduit above chilled water hanger line.'
  );

  const selectedMember =
    assignableMembers.find((m) => m.id === assigneeId) || assignableMembers[0];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onConfirmAssignment(ncr.id, selectedMember.id, selectedMember.name, dueDate, notes);
  };

  return (
    <div className="max-w-3xl w-full mx-auto flex flex-col gap-gutter-lg">
      <section>
        <span className="font-mono text-mono-md text-primary">{ncr.id}</span>
        <h1 className="font-headline text-headline-lg text-on-surface mt-1">
          {t("Assign Responsible Person")}
        </h1>
        <p className="font-body text-body-md text-on-surface-variant mt-1">
          {t(ncr.description)}
        </p>
      </section>

      <form
        onSubmit={handleSubmit}
        className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
      >
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface">{t("Responsible Person")}</span>
          <select
            id="assignee-select"
            value={assigneeId}
            onChange={(e) => setAssigneeId(e.target.value)}
            className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
          >
            {assignableMembers.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name} — {t(member.role)} ({member.assignedSite})
              </option>
            ))}
          </select>
        </label>

        {/* Selected Assignee Context Card */}
        <div className="p-gutter-md rounded border border-outline-variant bg-surface/60 flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-9 h-9 rounded-full bg-assigned-container text-on-assigned-container flex items-center justify-center font-label text-label-md shrink-0">
              {selectedMember.initials}
            </span>
            <div className="flex flex-col">
              <span className="font-label text-label-lg text-on-surface">
                {selectedMember.name}
              </span>
              <span className="font-body text-body-sm text-on-surface-variant">
                {t(selectedMember.role)} · {selectedMember.assignedSite} · {selectedMember.activeNcrs}{' '}
                {t("active")} {selectedMember.activeNcrs === 1 ? t('NCR') : t('NCRs')}
              </span>
            </div>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-assigned-container text-on-assigned-container font-label text-label-md whitespace-nowrap">
            {t(selectedMember.status)}
          </span>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface">{t("Due Date")}</span>
          <input
            type="date"
            required
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-mono text-mono-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface">{t("Assignment Notes")}</span>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t("Provide instructions or coordinate requirements...")}
            className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </label>

        <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
          <button
            type="button"
            onClick={() => onNavigate('ncr')}
            className="px-gutter-md py-gutter-sm rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-lg hover:bg-surface-container-low"
          >
            {t("Cancel")}
          </button>
          <button
            type="submit"
            className="px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container"
          >
            {t("Confirm Assignment")}
          </button>
        </div>
      </form>
    </div>
  );
}
