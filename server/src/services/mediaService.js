import fs from 'fs';
import path from 'path';
import { configureCloudinary, cloudinary } from '../config/cloudinary.js';
import { resolveUploadDir } from '../middleware/upload.js';

export const uploadAsset = async (file, folder = 'northway') => {
  if (!file) throw new Error('No file provided');

  if (configureCloudinary()) {
    const isVideo = file.mimetype.startsWith('video/');
    const isPdfOrDoc =
      file.mimetype === 'application/pdf' || file.mimetype.includes('word');
    const resourceType = isVideo ? 'video' : isPdfOrDoc ? 'raw' : 'image';

    try {
      const result = await cloudinary.uploader.upload(file.path, {
        folder,
        resource_type: resourceType,
      });
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
      return {
        url: result.secure_url,
        publicId: result.public_id,
        storageProvider: 'cloudinary',
        resourceType: isVideo ? 'video' : isPdfOrDoc ? 'document' : 'image',
        format: result.format || '',
        size: result.bytes || file.size,
        width: result.width || 0,
        height: result.height || 0,
      };
    } catch (err) {
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
      throw err;
    }
  }

  // Local upload fallback when Cloudinary env vars are not configured
  const isVideo = file.mimetype.startsWith('video/');
  const isDoc =
    file.mimetype === 'application/pdf' || file.mimetype.includes('word');
  return {
    url: `/uploads/${file.filename}`,
    publicId: file.filename,
    storageProvider: 'local',
    resourceType: isVideo ? 'video' : isDoc ? 'document' : 'image',
    format: file.originalname.split('.').pop() || '',
    size: file.size || 0,
    width: 0,
    height: 0,
  };
};

export const deleteAsset = async (mediaDoc) => {
  if (!mediaDoc) return;
  if (mediaDoc.storageProvider === 'cloudinary' && mediaDoc.publicId && configureCloudinary()) {
    const resourceType =
      mediaDoc.resourceType === 'video'
        ? 'video'
        : mediaDoc.resourceType === 'document'
        ? 'raw'
        : 'image';
    await cloudinary.uploader.destroy(mediaDoc.publicId, { resource_type: resourceType });
  } else if (mediaDoc.storageProvider === 'local' && mediaDoc.publicId) {
    const filePath = path.join(resolveUploadDir(), mediaDoc.publicId);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
};
