import React from 'react';

function ChartCard({ title, subtitle, children, action, className = '' }) {
  return (
    <div className={`rounded-card bg-white p-5 shadow-sm border border-[#BAC9C1]/40 flex flex-col ${className}`}>
      {(title || subtitle || action) && (
        <div className="flex items-start justify-between pb-4 border-b border-[#BAC9C1]/30">
          <div>
            {title && <h3 className="text-base font-semibold text-[#0F172A]">{title}</h3>}
            {subtitle && <p className="text-xs text-[#475569] mt-0.5">{subtitle}</p>}
          </div>
          {action && <div className="shrink-0 ml-3">{action}</div>}
        </div>
      )}
      <div className="flex-1 w-full pt-4 min-h-[260px] flex items-center justify-center">
        {children}
      </div>
    </div>
  );
}

export default ChartCard;

