import { api } from '../services/api';

// Stay safely under Vercel Serverless's 4.5 MB request body cap while preserving crisp 2K architectural quality
const MAX_SAFE_IMAGE_BYTES = 3.2 * 1024 * 1024;
const MAX_IMAGE_DIMENSION = 2200;

const compressImageForUpload = async (file: File): Promise<File> => {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') {
    return file;
  }
  if (file.size <= MAX_SAFE_IMAGE_BYTES) {
    return file;
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        const targetMime = file.type === 'image/png' ? 'image/webp' : 'image/jpeg';
        const targetExt = targetMime === 'image/webp' ? '.webp' : '.jpg';

        const tryEncode = (quality: number) => {
          canvas.toBlob(
            (blob) => {
              if (!blob) {
                URL.revokeObjectURL(objectUrl);
                resolve(file);
                return;
              }
              if (blob.size > MAX_SAFE_IMAGE_BYTES && quality > 0.6) {
                tryEncode(quality - 0.15);
                return;
              }
              URL.revokeObjectURL(objectUrl);
              const baseName = file.name.replace(/\.[^/.]+$/, '');
              resolve(new File([blob], `${baseName}${targetExt}`, { type: targetMime }));
            },
            targetMime,
            quality
          );
        };

        tryEncode(0.88);
      } catch {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
};

export interface UploadMediaResult {
  url: string;
  asset: any;
}

export const uploadAdminMedia = async (
  rawFile: File,
  options: { category?: string; title?: string; altText?: string } = {}
): Promise<UploadMediaResult> => {
  const file = await compressImageForUpload(rawFile);

  const fd = new FormData();
  fd.append('file', file);
  fd.append('category', options.category || 'other');
  fd.append('title', options.title || rawFile.name);
  fd.append('altText', options.altText || rawFile.name);

  try {
    const res = await api.post('/media/upload', fd);
    const asset = res.data?.data;
    if (!asset?.url) {
      throw new Error('Server did not return a valid media URL.');
    }
    return { url: asset.url, asset };
  } catch (err: any) {
    const serverMessage = err?.response?.data?.message;
    if (err?.response?.status === 413) {
      throw new Error('File is too large for upload (max 4 MB per serverless request). Please choose a smaller image.');
    }
    throw new Error(serverMessage || err?.message || 'Image upload failed. Please try again.');
  }
};
