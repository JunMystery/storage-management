import React, { useState } from 'react';
import { Server, Network, HardDrive, Package, Cpu, ZoomIn } from 'lucide-react';
import { PhotoLightboxModal } from './PhotoLightboxModal';

interface ItemThumbnailProps {
  imageUrl?: string | null;
  alt: string;
  deviceType?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES = {
  xs: 'w-7 h-7 text-xs rounded-md',
  sm: 'w-9 h-9 text-xs rounded-lg',
  md: 'w-12 h-12 text-sm rounded-xl',
  lg: 'w-16 h-16 text-base rounded-2xl',
};

export const ItemThumbnail: React.FC<ItemThumbnailProps> = ({
  imageUrl,
  alt,
  deviceType,
  size = 'sm',
  className = '',
}) => {
  const [showLightbox, setShowLightbox] = useState(false);
  const [hasError, setHasError] = useState(false);
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.sm;

  const renderFallbackIcon = () => {
    const type = deviceType?.toLowerCase() || '';
    if (type.includes('server')) return <Server className="w-4 h-4 text-emerald-400" />;
    if (type.includes('switch') || type.includes('router') || type.includes('network')) {
      return <Network className="w-4 h-4 text-sky-400" />;
    }
    if (type.includes('storage') || type.includes('drive') || type.includes('disk')) {
      return <HardDrive className="w-4 h-4 text-indigo-400" />;
    }
    if (type.includes('cpu') || type.includes('ram') || type.includes('chip')) {
      return <Cpu className="w-4 h-4 text-purple-400" />;
    }
    return <Package className="w-4 h-4 text-slate-400" />;
  };

  if (!imageUrl || hasError) {
    return (
      <div
        className={`shrink-0 aspect-square flex items-center justify-center bg-surface-elevated/70 border border-border/60 text-slate-400 ${sizeClass} ${className}`}
        title={alt}
      >
        {renderFallbackIcon()}
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setShowLightbox(true);
        }}
        className={`group relative shrink-0 aspect-square overflow-hidden bg-surface-elevated border border-border/80 hover:border-emerald-500/50 cursor-zoom-in transition-all shadow-sm ${sizeClass} ${className}`}
        title={alt}
      >
        <img
          src={imageUrl}
          alt={alt}
          loading="lazy"
          onError={() => setHasError(true)}
          className="w-full h-full object-cover transition duration-300 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
          <ZoomIn className="w-3.5 h-3.5 text-white drop-shadow" />
        </div>
      </button>

      {showLightbox && (
        <PhotoLightboxModal
          isOpen={showLightbox}
          onClose={() => setShowLightbox(false)}
          imageUrl={imageUrl}
          title={alt}
        />
      )}
    </>
  );
};
