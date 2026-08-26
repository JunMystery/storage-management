import React from 'react';
import { PackageOpen, SearchX, ServerOff } from 'lucide-react';

interface IllustrationProps {
  className?: string;
  size?: number;
}

export const EmptyBoxIllustration: React.FC<IllustrationProps> = ({ className = 'text-slate-600', size = 48 }) => {
  return (
    <div className="flex flex-col items-center justify-center p-3">
      <PackageOpen size={size} className={className} />
    </div>
  );
};

export const NoResultsIllustration: React.FC<IllustrationProps> = ({ className = 'text-slate-600', size = 48 }) => {
  return (
    <div className="flex flex-col items-center justify-center p-3">
      <SearchX size={size} className={className} />
    </div>
  );
};

export const ServerEmptyIllustration: React.FC<IllustrationProps> = ({ className = 'text-slate-600', size = 48 }) => {
  return (
    <div className="flex flex-col items-center justify-center p-3">
      <ServerOff size={size} className={className} />
    </div>
  );
};
