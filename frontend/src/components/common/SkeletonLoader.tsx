import React from 'react';

interface SkeletonProps {
  className?: string;
  rows?: number;
}

export const SkeletonLoader: React.FC<SkeletonProps> = ({ className = 'h-4 w-full', rows = 1 }) => {
  if (rows === 1) {
    return <div className={`bg-slate-800 rounded animate-pulse ${className}`} />;
  }

  return (
    <div className="space-y-2 w-full">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className={`bg-slate-800 rounded animate-pulse ${className}`} />
      ))}
    </div>
  );
};
