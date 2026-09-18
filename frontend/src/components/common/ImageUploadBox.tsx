import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, Upload, Trash2, Loader2, ZoomIn, Image as ImageIcon } from 'lucide-react';
import { processSquarePhoto, extractImageFromClipboard } from '../../lib/imageProcessor';
import { useI18n } from '../../i18n/useI18n';
import { PhotoLightboxModal } from './PhotoLightboxModal';

interface ImageUploadBoxProps {
  imageUrl?: string | null;
  onUpload: (file: File) => Promise<void>;
  onDelete?: () => Promise<void>;
  isReadOnly?: boolean;
  alt?: string;
  className?: string;
}

export const ImageUploadBox: React.FC<ImageUploadBoxProps> = ({
  imageUrl,
  onUpload,
  onDelete,
  isReadOnly = false,
  alt = 'Item Photo',
  className = '',
}) => {
  const { t } = useI18n();
  const [isCompressing, setIsCompressing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showLightbox, setShowLightbox] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleFile = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMessage(t('photos.invalidFileType'));
      return;
    }
    setErrorMessage(null);
    setIsCompressing(true);
    try {
      const processed = await processSquarePhoto(file, 800);
      await onUpload(processed);
    } catch (err: any) {
      setErrorMessage(err.message || t('photos.uploadFailed'));
    } finally {
      setIsCompressing(false);
    }
  }, [onUpload, t]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (isReadOnly || isCompressing) return;
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }, [handleFile, isReadOnly, isCompressing]);

  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      if (isReadOnly || isCompressing) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      const file = extractImageFromClipboard(e);
      if (file) handleFile(file);
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [handleFile, isReadOnly, isCompressing]);

  const handleDelete = async () => {
    if (!onDelete || isReadOnly) return;
    if (window.confirm(t('photos.confirmRemove'))) {
      try {
        await onDelete();
      } catch (err: any) {
        setErrorMessage(err.message || t('photos.removeFailed'));
      }
    }
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <div
        ref={containerRef}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        className={`relative aspect-square w-full rounded-2xl overflow-hidden border-2 transition-all flex flex-col items-center justify-center ${
          isDragging
            ? 'border-emerald-500 bg-emerald-500/10 scale-[1.01]'
            : 'border-dashed border-border/80 bg-surface-elevated/40 hover:border-border-hover'
        }`}
      >
        {isCompressing && (
          <div className="absolute inset-0 bg-black/70 backdrop-blur-xs flex flex-col items-center justify-center z-20 space-y-2">
            <Loader2 className="w-6 h-6 text-emerald-400 animate-spin" />
            <span className="text-xs text-slate-200 font-medium">{t('photos.compressing')}</span>
          </div>
        )}

        {imageUrl ? (
          <div className="relative w-full h-full group">
            <img
              src={imageUrl}
              alt={alt}
              className="w-full h-full object-cover cursor-zoom-in"
              onClick={() => setShowLightbox(true)}
            />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setShowLightbox(true)}
                className="p-2 rounded-xl bg-white/20 hover:bg-white/30 text-white backdrop-blur-xs transition"
                title={t('photos.zoomPhoto')}
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              {!isReadOnly && (
                <>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2 rounded-xl bg-emerald-600/80 hover:bg-emerald-600 text-white backdrop-blur-xs transition"
                    title={t('photos.changePhoto')}
                  >
                    <Upload className="w-4 h-4" />
                  </button>
                  {onDelete && (
                    <button
                      type="button"
                      onClick={handleDelete}
                      className="p-2 rounded-xl bg-rose-600/80 hover:bg-rose-600 text-white backdrop-blur-xs transition"
                      title={t('photos.removePhoto')}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        ) : (
          <div
            onClick={() => {
              if (!isReadOnly && !isCompressing) fileInputRef.current?.click();
            }}
            className="p-4 w-full h-full flex flex-col items-center justify-center text-center space-y-2 cursor-pointer group/box"
          >
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover/box:scale-110 group-hover/box:border-emerald-500/40 transition-all shadow-sm">
              <ImageIcon className="w-6 h-6" />
            </div>
            <div className="px-2">
              <p className="text-xs font-bold text-foreground group-hover/box:text-emerald-400 transition-colors">
                {t('photos.dropPhotoHere')}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">{t('photos.pastePhotoHere')}</p>
            </div>
            {!isReadOnly && (
              <div
                className="flex items-center justify-center gap-2 pt-1"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-surface border border-border hover:bg-surface-elevated text-slate-200 hover:text-white transition flex items-center gap-1.5 shadow-sm active:scale-95 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{t('photos.uploadPhoto')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-surface border border-border hover:bg-surface-elevated text-slate-200 hover:text-white transition flex items-center gap-1.5 shadow-sm active:scale-95 cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5 text-sky-400" />
                  <span>{t('photos.takePhoto')}</span>
                </button>
              </div>
            )}
            <p className="text-[10px] text-slate-500 pt-0.5">{t('photos.photoRequirementsHelp')}</p>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
            e.target.value = '';
          }}
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
            e.target.value = '';
          }}
        />
      </div>

      {errorMessage && (
        <p className="text-[11px] text-rose-400 font-medium">{errorMessage}</p>
      )}

      {showLightbox && imageUrl && (
        <PhotoLightboxModal
          isOpen={showLightbox}
          onClose={() => setShowLightbox(false)}
          imageUrl={imageUrl}
          title={alt}
        />
      )}
    </div>
  );
};
