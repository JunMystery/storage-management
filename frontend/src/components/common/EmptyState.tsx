import React from 'react';
import { EmptyBoxIllustration } from '../../assets/illustrations';

interface EmptyStateProps {
  title: string;
  description?: string;
  illustration?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  illustration = <EmptyBoxIllustration />,
  action,
  className = '',
}) => {
  return (
    <div className={`py-12 flex flex-col items-center justify-center text-center ${className}`}>
      {illustration}
      <h4 className="text-sm font-semibold text-slate-300 mt-2">{title}</h4>
      {description && <p className="text-xs text-slate-500 max-w-sm mt-1">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
};
