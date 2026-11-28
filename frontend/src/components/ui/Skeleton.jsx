import React from 'react';

/**
 * Skeleton loaders with subtle shimmer animation (#E2E8F0 to #F1F5F9, 1.4s loop).
 * Static under prefers-reduced-motion.
 */

export function SkeletonBox({ className = '', style }) {
  return (
    <div
      className={`skeleton-shimmer bg-[#E2E8F0] rounded-[6px] ${className}`}
      style={style}
      aria-hidden="true"
    />
  );
}

export function SkeletonStatCard() {
  return (
    <div className="bg-white rounded-card p-5 border border-[#E2E8F0] shadow-card flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-2 flex-1">
            <SkeletonBox className="h-4 w-28" />
            <SkeletonBox className="h-8 w-20" />
          </div>
          <SkeletonBox className="w-[44px] h-[44px] rounded-[12px] shrink-0" />
        </div>
        <SkeletonBox className="h-[6px] w-full mt-3.5 rounded-full" />
      </div>
      <div className="mt-3 pt-1 flex items-center justify-between">
        <SkeletonBox className="h-4 w-32" />
        <SkeletonBox className="h-4 w-16" />
      </div>
    </div>
  );
}

export function SkeletonChartCard({ height = 'h-64' }) {
  return (
    <div className="bg-white rounded-card p-5 border border-[#E2E8F0] shadow-card">
      <div className="pb-3 border-b border-[#E2E8F0] flex items-center justify-between">
        <div className="space-y-1.5">
          <SkeletonBox className="h-5 w-48" />
          <SkeletonBox className="h-3.5 w-64" />
        </div>
        <SkeletonBox className="h-6 w-16 rounded-[6px]" />
      </div>
      <div className={`mt-4 w-full ${height} flex items-center justify-center`}>
        <SkeletonBox className="h-full w-full rounded-lg" />
      </div>
    </div>
  );
}

export function SkeletonListRow() {
  return (
    <div className="min-h-[56px] rounded-lg border border-[#E2E8F0] bg-white p-3 flex items-center justify-between gap-3">
      <div className="space-y-1.5 flex-1">
        <SkeletonBox className="h-4 w-40" />
        <SkeletonBox className="h-3 w-28" />
      </div>
      <SkeletonBox className="h-6 w-20 rounded-[6px] shrink-0" />
    </div>
  );
}

export function SkeletonTableRow({ cols = 4 }) {
  return (
    <tr className="border-b border-[#E2E8F0]">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="py-3 px-4">
          <SkeletonBox className={`h-4 ${i === 0 ? 'w-32' : 'w-20'}`} />
        </td>
      ))}
    </tr>
  );
}

export default {
  Box: SkeletonBox,
  StatCard: SkeletonStatCard,
  ChartCard: SkeletonChartCard,
  ListRow: SkeletonListRow,
  TableRow: SkeletonTableRow,
};
