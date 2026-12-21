import fs from 'fs';
import path from 'path';
import { Readable } from 'stream';
import mongoose from 'mongoose';
import { configureCloudinary, cloudinary } from '../config/cloudinary.js';
import { connectDB } from '../config/db.js';
import { resolveUploadDir } from '../middleware/upload.js';

const GRIDFS_BUCKET_NAME = 'media_files';

export const getGridFsBucket = async () => {
  await connectDB();
  return new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
    bucketName: GRIDFS_BUCKET_NAME,
  });
};

const getSafeFilename = (originalname = 'asset') => {
  const ext = path.extname(originalname).toLowerCase();
  const base = originalname
    .replace(ext, '')
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48) || 'asset';
  return `${Date.now()}-${base}${ext}`;
};

const getFileBuffer = async (file) => {
  if (file.buffer && Buffer.isBuffer(file.buffer)) {
    return file.buffer;
  }
  if (file.path && fs.existsSync(file.path)) {
    return fs.promises.readFile(file.path);
  }
  throw new Error('Uploaded file buffer is empty');
};

export const uploadAsset = async (file, folder = 'northway') => {
  if (!file) throw new Error('No file provided');

  const isVideo = file.mimetype?.startsWith('video/');
  const isDoc =
    file.mimetype === 'application/pdf' || file.mimetype?.includes('word');
  const resourceCategory = isVideo ? 'video' : isDoc ? 'document' : 'image';
  const ext = path.extname(file.originalname || '').replace('.', '').toLowerCase();

  if (configureCloudinary()) {
    const resourceType = isVideo ? 'video' : isDoc ? 'raw' : 'image';
    const buffer = await getFileBuffer(file);

    try {
      const result = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder, resource_type: resourceType },
          (err, uploadRes) => {
            if (err) reject(err);
            else resolve(uploadRes);
          }
        );
        Readable.from(buffer).pipe(stream);
      });

      if (file.path && fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }

      return {
        url: result.secure_url,
        publicId: result.public_id,
        storageProvider: 'cloudinary',
        resourceType: resourceCategory,
        mimeType: file.mimetype || '',
        format: result.format || ext,
        size: result.bytes || buffer.length,
        width: result.width || 0,
        height: result.height || 0,
      };
    } catch (err) {
      if (file.path && fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
      throw err;
    }
  }

  // Persistent MongoDB GridFS storage when Cloudinary env vars are not configured
  // Works reliably across Vercel serverless containers, VPS, and local development
  const buffer = await getFileBuffer(file);
  const bucket = await getGridFsBucket();
  const safeFilename = getSafeFilename(file.originalname);

  const fileId = await new Promise((resolve, reject) => {
    const uploadStream = bucket.openUploadStream(safeFilename, {
      metadata: {
        contentType: file.mimetype || 'application/octet-stream',
        originalName: file.originalname || safeFilename,
        folder,
      },
    });
    uploadStream.on('finish', () => resolve(uploadStream.id.toString()));
    uploadStream.on('error', reject);
    Readable.from(buffer).pipe(uploadStream);
  });

  if (file.path && fs.existsSync(file.path)) {
    fs.unlinkSync(file.path);
  }

  return {
    url: `/api/media/file/${fileId}/${encodeURIComponent(safeFilename)}`,
    publicId: fileId,
    storageProvider: 'mongodb',
    resourceType: resourceCategory,
    mimeType: file.mimetype || '',
    format: ext,
    size: file.size || buffer.length,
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
  } else if (
    mediaDoc.storageProvider === 'mongodb' &&
    mediaDoc.publicId &&
    mongoose.isValidObjectId(mediaDoc.publicId)
  ) {
    try {
      const bucket = await getGridFsBucket();
      await bucket.delete(new mongoose.Types.ObjectId(mediaDoc.publicId));
    } catch (err) {
      if (!err?.message?.includes('FileNotFound')) {
        console.warn('GridFS delete warning:', err.message);
      }
    }
  } else if (mediaDoc.storageProvider === 'local' && mediaDoc.publicId) {
    const filePath = path.join(resolveUploadDir(), mediaDoc.publicId);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
};
