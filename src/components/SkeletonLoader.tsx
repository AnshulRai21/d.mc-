import React from 'react';

interface SkeletonProps {
  className?: string;
  variant?: 'card' | 'line' | 'circle' | 'profile' | 'grid';
  count?: number;
}

export function SkeletonLoader({ className = '', variant = 'line', count = 1 }: SkeletonProps) {
  const elements = Array.from({ length: count });

  const renderSkeleton = (index: number) => {
    switch (variant) {
      case 'card':
        return (
          <div
            key={index}
            className={`bg-[#141416]/90 rounded-2xl border border-white/5 p-5 space-y-4 animate-pulse ${className}`}
          >
            {/* Thumbnail/Banner */}
            <div className="h-40 bg-white/5 rounded-xl w-full" />
            <div className="space-y-3 flex-1 pt-2">
              {/* Category */}
              <div className="h-3 bg-white/10 rounded w-1/4" />
              {/* Title */}
              <div className="h-4 bg-white/10 rounded w-3/4" />
              {/* Review metrics */}
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <div key={s} className="w-3.5 h-3.5 bg-white/5 rounded-full" />
                ))}
              </div>
              {/* Short desc */}
              <div className="h-3 bg-white/5 rounded w-full" />
              <div className="h-3 bg-white/5 rounded w-5/6" />
            </div>
            {/* Actions Footer */}
            <div className="pt-3 border-t border-white/5 flex items-center justify-between">
              <div className="h-5 bg-white/10 rounded w-1/3" />
              <div className="h-8 bg-indigo-505 bg-indigo-600/20 rounded-xl w-24 border border-indigo-500/20" />
            </div>
          </div>
        );

      case 'profile':
        return (
          <div key={index} className={`bg-[#0B0B0C] border border-white/10 rounded-2xl p-6 md:p-8 space-y-6 animate-pulse ${className}`}>
            <div className="flex flex-col md:flex-row items-center gap-6 pb-6 border-b border-white/5">
              <div className="w-20 col-span-1 h-20 bg-white/10 rounded-full" />
              <div className="space-y-2 flex-grow text-center md:text-left">
                <div className="h-6 bg-white/10 rounded w-48 mx-auto md:mx-0" />
                <div className="h-4 bg-white/5 rounded w-32 mx-auto md:mx-0" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-white/5 rounded-xl space-y-2">
                <div className="h-3 bg-white/5 rounded w-1/3" />
                <div className="h-4 bg-white/10 rounded w-2/3" />
              </div>
              <div className="p-4 bg-white/5 rounded-xl space-y-2">
                <div className="h-3 bg-white/5 rounded w-1/3" />
                <div className="h-4 bg-white/10 rounded w-2/3" />
              </div>
            </div>
          </div>
        );

      case 'circle':
        return (
          <div key={index} className={`bg-white/5 rounded-full animate-pulse ${className}`} />
        );

      case 'grid':
        return (
          <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-[#141416]/95 rounded-2xl border border-white/5 p-5 space-y-4 animate-pulse h-[360px]">
                <div className="h-40 bg-white/5 rounded-xl w-full" />
                <div className="space-y-2 flex-1 pt-2">
                  <div className="h-3 bg-white/10 rounded w-1/4" />
                  <div className="h-4 bg-white/10 rounded w-3/4 mt-1" />
                  <div className="h-3 bg-white/5 rounded w-full mt-2" />
                </div>
                <div className="pt-3 border-t border-white/5 flex items-center justify-between">
                  <div className="h-5 bg-white/10 rounded w-1/4" />
                  <div className="h-8 bg-white/10 rounded-full w-24" />
                </div>
              </div>
            ))}
          </div>
        );

      case 'line':
      default:
        return (
          <div key={index} className={`h-4 bg-white/5 rounded animate-pulse ${className}`} />
        );
    }
  };

  return (
    <>
      {elements.map((_, index) => renderSkeleton(index))}
    </>
  );
}
