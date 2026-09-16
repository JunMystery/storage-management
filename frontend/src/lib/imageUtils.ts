/**
 * Center-crops an image file to a 1:1 square and resizes to max 800x800 px.
 * Compresses to WebP (quality 0.82) with JPEG fallback.
 */
export async function processSquarePhoto(file: File, maxSize = 800): Promise<File> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Failed to decode image data'));
      img.onload = () => {
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        const targetSize = Math.min(maxSize, minSide);

        const canvas = document.createElement('canvas');
        canvas.width = targetSize;
        canvas.height = targetSize;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas 2D context unavailable'));
          return;
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, targetSize, targetSize);

        // Try WebP first, fallback to JPEG
        canvas.toBlob(
          (blob) => {
            if (blob) {
              const baseName = file.name.replace(/\.[^/.]+$/, '');
              const ext = blob.type === 'image/webp' ? 'webp' : 'jpg';
              const processed = new File([blob], `${baseName}.${ext}`, { type: blob.type });
              resolve(processed);
            } else {
              canvas.toBlob(
                (jpegBlob) => {
                  if (!jpegBlob) {
                    reject(new Error('Failed to generate image blob'));
                    return;
                  }
                  const baseName = file.name.replace(/\.[^/.]+$/, '');
                  const processed = new File([jpegBlob], `${baseName}.jpg`, { type: 'image/jpeg' });
                  resolve(processed);
                },
                'image/jpeg',
                0.85
              );
            }
          },
          'image/webp',
          0.82
        );
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Extracts an image file from a clipboard paste event if available.
 */
export function extractImageFromClipboard(event: ClipboardEvent): File | null {
  const items = event.clipboardData?.items;
  if (!items) return null;
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (item.type.startsWith('image/')) {
      const file = item.getAsFile();
      if (file) return file;
    }
  }
  return null;
}
