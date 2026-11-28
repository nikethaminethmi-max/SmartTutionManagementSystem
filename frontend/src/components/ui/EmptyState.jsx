import React from 'react';
import { Inbox, CheckCircle2, CalendarX, SearchX, AlertCircle } from 'lucide-react';
import Button from './Button';

const PRESET_ICONS = {
  inbox: Inbox,
  check: CheckCircle2,
  calendar: CalendarX,
  search: SearchX,
  alert: AlertCircle,
};

function EmptyState({
  icon: Icon,
  preset = 'inbox',
  title,
  message,
  action,
  className = '',
}) {
  const IconComponent = Icon || PRESET_ICONS[preset] || Inbox;

  return (
    <div
      className={`flex flex-col items-center justify-center text-center py-10 px-4 rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC]/50 ${className}`}
    >
      <div className="mb-3.5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEF4FC] text-[#2E5A88] border border-[#CADCF7]/60 shadow-xs">
        <IconComponent size={28} strokeWidth={1.8} aria-hidden="true" />
      </div>

      {title && (
        <h3 className="text-[15px] font-bold text-[#0F172A] mb-1 tracking-tight">
          {title}
        </h3>
      )}

      {message && (
        <p className="text-[13px] text-[#64748B] max-w-sm mb-4 leading-relaxed">
          {message}
        </p>
      )}

      {action && (
        <Button
          variant="primary"
          onClick={action.onClick}
          className="h-9 px-4 text-[13px] font-semibold"
        >
          {action.label}
        </Button>
      )}
    </div>
  );
}

export default EmptyState;
