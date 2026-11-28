import React from 'react';
import {
  CheckCircle,
  AlertTriangle,
  AlertOctagon,
  HelpCircle,
  Clock,
  XCircle,
  Send,
  Radio,
  Power,
  ShieldCheck,
} from 'lucide-react';

/**
 * Standard StatusBadge configurations
 * 13px font, weight 600, radius 6px, 1px border in darker matching tint, icon + text label.
 */
const STATUS_STYLES = {
  // Risk Statuses
  safe: {
    icon: CheckCircle,
    label: 'Safe',
    color: 'text-[#2D5A1E] bg-[#EAF5E4] border-[#B5DE9D]',
  },
  warning: {
    icon: AlertTriangle,
    label: 'Warning',
    color: 'text-[#9A3412] bg-[#FFEDD5] border-[#FDBA74]',
  },
  'at-risk': {
    icon: AlertOctagon,
    label: 'At Risk',
    color: 'text-[#991B1B] bg-[#FEE2E2] border-[#FCA5A5]',
  },
  'not-enough-data': {
    icon: HelpCircle,
    label: 'Not enough data',
    color: 'text-[#334155] bg-[#F1F5F9] border-[#CBD5E1]',
  },

  // Verification
  verified: {
    icon: CheckCircle,
    label: 'Verified',
    color: 'text-[#1E40AF] bg-[#DBEAFE] border-[#93C5FD]',
  },
  pending: {
    icon: Clock,
    label: 'Pending',
    color: 'text-[#854D0E] bg-[#FEF9C3] border-[#FDE047]',
  },
  rejected: {
    icon: XCircle,
    label: 'Rejected',
    color: 'text-[#991B1B] bg-[#FEE2E2] border-[#FCA5A5]',
  },

  // Alert Log / Delivery
  sent: {
    icon: Send,
    label: 'Sent',
    color: 'text-[#166534] bg-[#DCFCE7] border-[#86EFAC]',
  },
  failed: {
    icon: XCircle,
    label: 'Failed',
    color: 'text-[#991B1B] bg-[#FEE2E2] border-[#FCA5A5]',
  },

  // Quiz Status
  'open for attempt': {
    icon: Radio,
    label: 'Open for Attempt',
    color: 'text-[#166534] bg-[#DCFCE7] border-[#86EFAC]',
  },
  active: {
    icon: Radio,
    label: 'Active',
    color: 'text-[#166534] bg-[#DCFCE7] border-[#86EFAC]',
  },
  inactive: {
    icon: Power,
    label: 'Inactive',
    color: 'text-[#475569] bg-[#F1F5F9] border-[#CBD5E1]',
  },
  closed: {
    icon: Power,
    label: 'Closed',
    color: 'text-[#475569] bg-[#F1F5F9] border-[#CBD5E1]',
  },
  passed: {
    icon: ShieldCheck,
    label: 'Passed',
    color: 'text-[#166534] bg-[#DCFCE7] border-[#86EFAC]',
  },
};

function StatusBadge({
  status,
  label,
  icon: CustomIcon,
  size = 'md',
  className = '',
}) {
  const normKey = (status || '').toString().toLowerCase().trim();
  const config = STATUS_STYLES[normKey] || {
    icon: HelpCircle,
    label: label || status || 'Unknown',
    color: 'text-[#334155] bg-[#F1F5F9] border-[#CBD5E1]',
  };

  const IconComp = CustomIcon || config.icon;
  const displayLabel = label || config.label;

  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded-[6px] font-semibold text-[13px] border leading-none shrink-0 transition-colors',
        size === 'sm' ? 'px-2 py-1' : 'px-2.5 py-1.5',
        config.color,
        className,
      ].join(' ')}
      role="status"
    >
      {IconComp && <IconComp size={14} className="shrink-0" aria-hidden="true" />}
      <span className="tabular-nums">{displayLabel}</span>
    </span>
  );
}

export default StatusBadge;
