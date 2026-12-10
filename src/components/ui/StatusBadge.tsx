import { useLanguage } from '@/features/quality/i18n';
import {
  CheckCircle2,
  Clock,
  FileEdit,
  Hourglass,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  UserCheck,
  Wrench,
  XCircle,
} from 'lucide-react';
import { ProjectStatus, Severity, SiteStatus, WorkflowStatus } from '@/types/quality';

interface StatusBadgeProps {
  status: WorkflowStatus | ProjectStatus | SiteStatus;
  compact?: boolean;
}

export function StatusBadge({ status, compact = false }: StatusBadgeProps) {
  const { t } = useLanguage();
  let classes = 'bg-surface-variant text-on-surface-variant';
  let Icon = FileEdit;

  switch (status) {
    case 'In Progress':
      classes = 'bg-primary-90 text-primary-10';
      Icon = RefreshCw;
      break;
    case 'Pending Review':
      classes = 'bg-info-container text-on-info-container';
      Icon = Hourglass;
      break;
    case 'Assigned':
      classes = 'bg-assigned-container text-on-assigned-container';
      Icon = UserCheck;
      break;
    case 'Resolved':
      classes = 'bg-warning-container text-on-warning-container';
      Icon = Wrench;
      break;
    case 'Verified / Closed':
      classes = 'bg-success-container text-on-success-container';
      Icon = ShieldCheck;
      break;
    case 'Reopened':
      classes = 'bg-error-container text-on-error-container';
      Icon = RotateCcw;
      break;
    case 'Rejected / False Positive':
      classes = 'bg-surface-variant text-on-surface-variant';
      Icon = XCircle;
      break;
    case 'Archived':
      classes = 'bg-surface-variant text-on-surface-variant';
      Icon = Clock;
      break;
    // Trạng thái công trường
    case 'Pending Start':
      classes = 'bg-info-container text-on-info-container';
      Icon = Clock;
      break;
    case 'Under Construction':
      classes = 'bg-primary-90 text-primary-10';
      Icon = RefreshCw;
      break;
    case 'Handed Over':
      classes = 'bg-success-container text-on-success-container';
      Icon = ShieldCheck;
      break;
    case 'Draft':
    default:
      classes = 'bg-surface-variant text-on-surface-variant';
      Icon = FileEdit;
      break;
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 ${
        compact ? 'px-2 py-0.5' : 'px-2.5 py-0.5'
      } rounded-md text-xs font-semibold whitespace-nowrap shrink-0 ${classes}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{t(status)}</span>
    </span>
  );
}

export function SeverityText({ severity }: { severity: Severity }) {
  const { t } = useLanguage();
  const color =
    severity === 'Critical'
      ? 'text-error'
      : severity === 'Major'
      ? 'text-secondary'
      : 'text-on-surface-variant';

  return <span className={`text-xs font-semibold whitespace-nowrap ${color}`}>{t(severity)}</span>;
}

export function VerifiedIconBadge({ label }: { label: string }) {
  const { t } = useLanguage();
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-success">
      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
      <span>{t(label)}</span>
    </span>
  );
}
