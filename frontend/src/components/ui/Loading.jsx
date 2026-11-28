import React from 'react';
import { Loader2 } from 'lucide-react';

function SkeletonLine({ width = 'w-full', height = 'h-4' }) {
  return <div className={`${width} ${height} bg-gray-200 animate-pulse rounded`} />;
}

function CardSkeleton() {
  return <div className="rounded-card bg-gray-200 animate-pulse h-32 w-full" />;
}

function TableSkeleton() {
  return (
    <div className="w-full space-y-3">
      {/* Header row */}
      <div className="flex gap-4">
        <SkeletonLine width="w-1/4" height="h-4" />
        <SkeletonLine width="w-1/3" height="h-4" />
        <SkeletonLine width="w-1/5" height="h-4" />
        <SkeletonLine width="w-1/6" height="h-4" />
      </div>
      {/* Data rows */}
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex gap-4 py-2">
          <SkeletonLine width="w-1/4" height="h-4" />
          <SkeletonLine width="w-1/3" height="h-4" />
          <SkeletonLine width="w-1/5" height="h-4" />
          <SkeletonLine width="w-1/6" height="h-4" />
        </div>
      ))}
    </div>
  );
}

function TextSkeleton() {
  return (
    <div className="space-y-2">
      <SkeletonLine width="w-full" height="h-4" />
      <SkeletonLine width="w-4/5" height="h-4" />
      <SkeletonLine width="w-3/5" height="h-4" />
    </div>
  );
}

function AvatarSkeleton() {
  return (
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-full bg-gray-200 animate-pulse shrink-0" />
      <div className="space-y-2 flex-1">
        <SkeletonLine width="w-1/3" height="h-4" />
        <SkeletonLine width="w-1/2" height="h-3" />
      </div>
    </div>
  );
}

const variantMap = {
  card: CardSkeleton,
  table: TableSkeleton,
  text: TextSkeleton,
  avatar: AvatarSkeleton,
};

function Loading({ variant = 'text', count = 1 }) {
  const SkeletonComponent = variantMap[variant] || variantMap.text;

  return (
    <div className="space-y-4" role="status" aria-label="Loading content">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonComponent key={i} />
      ))}
      <span className="sr-only">Loading...</span>
    </div>
  );
}

export function FullPageLoader() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] gap-3" role="status" aria-label="Loading page">
      <Loader2 size={40} className="animate-spin text-cornflower" aria-hidden="true" />
      <p className="text-sm text-muted font-medium">Loading...</p>
    </div>
  );
}

export default Loading;
