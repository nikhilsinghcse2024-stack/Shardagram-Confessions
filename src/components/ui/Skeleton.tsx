import React from 'react';

export const ConfessionSkeletonGrid: React.FC<{ count?: number }> = ({ count = 6 }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
    {Array.from({ length: count }).map((_, i) => (
      <div
        key={i}
        className="rounded-[20px] border-[1.5px] border-[var(--hairline)] bg-[var(--card)] p-5 animate-pulse"
      >
        <div className="h-3 w-28 bg-[var(--hairline)] rounded-full mb-4" />
        <div className="space-y-2.5 mb-6">
          <div className="h-4 w-full bg-[var(--hairline)] rounded-full" />
          <div className="h-4 w-11/12 bg-[var(--hairline)] rounded-full" />
          <div className="h-4 w-3/4 bg-[var(--hairline)] rounded-full" />
        </div>
        <div className="flex gap-2">
          <div className="h-9 w-20 bg-[var(--hairline)] rounded-full" />
          <div className="h-9 w-16 bg-[var(--hairline)] rounded-full" />
          <div className="h-9 w-16 bg-[var(--hairline)] rounded-full" />
        </div>
      </div>
    ))}
  </div>
);
