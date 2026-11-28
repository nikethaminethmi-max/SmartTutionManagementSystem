import React from 'react';
import { ArrowUp, ArrowDown, Info } from 'lucide-react';

function StatCard({
  title,
  value,
  icon: Icon,
  change,
  subtext,
  progress, // number 0-100 or null
  iconBg = 'bg-[#CADCF7]',
  iconColor = 'text-[#2E5A88]',
  className = '',
  onClick,
}) {
  const isNeutral = change?.neutral || change?.type === 'neutral';

  // Automatically detect percentage if progress is not explicitly passed
  let progressVal = progress;
  if (progressVal === undefined || progressVal === null) {
    if (typeof value === 'string' && value.endsWith('%')) {
      const parsed = parseFloat(value);
      if (!isNaN(parsed)) {
        progressVal = Math.min(100, Math.max(0, parsed));
      }
    } else if (typeof value === 'number' && title && (title.toLowerCase().includes('attendance') || title.toLowerCase().includes('rate') || title.toLowerCase().includes('marks'))) {
      if (value <= 100) progressVal = value;
    }
  }

  const isClickable = typeof onClick === 'function';

  return (
    <div
      onClick={onClick}
      className={[
        'bg-white rounded-card p-5 border border-[#E2E8F0] shadow-card flex flex-col justify-between transition-all duration-200',
        isClickable ? 'cursor-pointer hover:shadow-card-hover' : 'hover:shadow-card-hover',
        className,
      ].join(' ')}
    >
      <div>
        {/* Top: Left = Label + Large Number, Right = Icon Badge 44px, 12px radius */}
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-medium text-[#475569] truncate mb-1">{title}</p>
            <p className="text-2xl lg:text-[28px] font-bold text-[#0F172A] tabular-nums tracking-tight leading-none">
              {value}
            </p>
          </div>

          <div
            className={`w-[44px] h-[44px] rounded-[12px] flex items-center justify-center shrink-0 ${iconBg}`}
            aria-hidden="true"
          >
            {Icon && <Icon size={22} className={iconColor} />}
          </div>
        </div>

        {/* Optional 6px progress bar for percentage cards (fill #2E5A88 on track #E2E8F0) */}
        {progressVal !== null && progressVal !== undefined && (
          <div className="mt-3.5 w-full bg-[#E2E8F0] rounded-full h-[6px] overflow-hidden">
            <div
              className="bg-[#2E5A88] h-full rounded-full transition-all duration-500 ease-out"
              style={{ width: `${Math.min(100, Math.max(0, progressVal))}%` }}
              role="progressbar"
              aria-valuenow={progressVal}
              aria-valuemin="0"
              aria-valuemax="100"
            />
          </div>
        )}
      </div>

      {/* Subtext and Change indicators */}
      <div className="mt-3 pt-1 min-h-[22px] flex items-center justify-between text-[13px]">
        {subtext ? (
          <p className="text-[#64748B] truncate">{subtext}</p>
        ) : (
          <span className="text-transparent select-none">-</span>
        )}

        {change && (
          <div className="flex items-center gap-1.5 shrink-0 ml-2">
            {isNeutral ? (
              <Info size={14} className="text-[#64748B] shrink-0" aria-hidden="true" />
            ) : change.positive ? (
              <ArrowUp size={14} className="text-olive shrink-0" aria-hidden="true" />
            ) : (
              <ArrowDown size={14} className="text-risk shrink-0" aria-hidden="true" />
            )}
            <span
              className={`font-semibold tabular-nums ${
                isNeutral
                  ? 'text-[#64748B]'
                  : change.positive
                  ? 'text-olive'
                  : 'text-risk'
              }`}
            >
              {change.value}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export default StatCard;
