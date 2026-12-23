import mongoose from 'mongoose';
import Media from '../models/Media.js';
import Project from '../models/Project.js';
import SuccessStory from '../models/SuccessStory.js';
import Service from '../models/Service.js';
import Material from '../models/Material.js';
import TeamMember from '../models/TeamMember.js';
import WebsiteSettings from '../models/WebsiteSettings.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { uploadAsset, deleteAsset, getGridFsBucket } from '../services/mediaService.js';
import { logActivity } from '../services/activityLogService.js';

export const streamMediaFile = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid media file identifier', 400);
  }

  const objectId = new mongoose.Types.ObjectId(id);
  const bucket = await getGridFsBucket();
  const files = await bucket.find({ _id: objectId }).limit(1).toArray();
  const fileDoc = files[0];

  if (!fileDoc) {
    throw new AppError('Media file not found', 404);
  }

  const contentType =
    fileDoc.metadata?.contentType || fileDoc.contentType || 'application/octet-stream';

  res.setHeader('Content-Type', contentType);
  res.setHeader('Content-Length', String(fileDoc.length));
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  const downloadStream = bucket.openDownloadStream(objectId);
  downloadStream.on('error', () => {
    if (!res.headersSent) {
      res.status(404).json({ success: false, message: 'Media stream not found' });
    }
  });
  downloadStream.pipe(res);
});

export const listMedia = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.category && req.query.category !== 'all') filter.category = req.query.category;
  if (req.query.resourceType && req.query.resourceType !== 'all') {
    filter.resourceType = req.query.resourceType;
  }
  if (req.query.search) {
    const regex = new RegExp(req.query.search.trim(), 'i');
    filter.$or = [{ title: regex }, { altText: regex }];
  }
  const items = await Media.find(filter).sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: items });
});

export const uploadMedia = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('Please attach a file to upload', 400);

  const uploaded = await uploadAsset(req.file, `northway/${req.body.category || 'media'}`);
  const media = await Media.create({
    title: req.body.title || req.file.originalname,
    altText: req.body.altText || req.file.originalname,
    category: req.body.category || 'other',
    ...uploaded,
    uploadedBy: req.user._id,
  });

  await logActivity({
    req,
    action: 'UPLOAD',
    module: 'Media',
    targetId: media._id,
    targetLabel: media.title,
  });

  res.status(201).json({ success: true, data: media });
});

export const updateMedia = asyncHandler(async (req, res) => {
  const media = await Media.findByIdAndUpdate(
    req.params.id,
    {
      title: req.body.title,
      altText: req.body.altText,
      category: req.body.category,
      associatedProjects: req.body.associatedProjects,
    },
    { new: true, runValidators: true }
  );
  if (!media) throw new AppError('Media asset not found', 404);
  res.json({ success: true, data: media });
});

export const deleteMedia = asyncHandler(async (req, res) => {
  const media = await Media.findById(req.params.id);
  if (!media) throw new AppError('Media asset not found', 404);

  const rawUrl = (media.url || '').trim();
  await deleteAsset(media);
  await media.deleteOne();

  // Scrub orphaned references to the deleted media URL so live pages do not keep dead links
  if (rawUrl) {
    const escaped = rawUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const urlPattern = new RegExp(`(^|https?:\\/\\/[^/]+)${escaped}$`);

    await Promise.all([
      Project.updateMany(
        { 'coverImage.url': urlPattern },
        { $set: { 'coverImage.url': '', 'coverImage.alt': '' } }
      ),
      Project.updateMany(
        { 'gallery.url': urlPattern },
        { $pull: { gallery: { url: urlPattern } } }
      ),
      SuccessStory.updateMany(
        { 'beforeImage.url': urlPattern },
        { $set: { 'beforeImage.url': '' } }
      ),
      SuccessStory.updateMany(
        { 'afterImage.url': urlPattern },
        { $set: { 'afterImage.url': '' } }
      ),
      SuccessStory.updateMany(
        {},
        {
          $pull: {
            beforeImages: { url: urlPattern },
            afterImages: { url: urlPattern },
          },
        }
      ),
      Service.updateMany({ coverImage: urlPattern }, { $set: { coverImage: '' } }),
      Material.updateMany({ images: urlPattern }, { $pull: { images: urlPattern } }),
      TeamMember.updateMany({ photo: urlPattern }, { $set: { photo: '' } }),
      WebsiteSettings.updateMany(
        { 'hero.backgroundImage': urlPattern },
        { $set: { 'hero.backgroundImage': '' } }
      ),
      WebsiteSettings.updateMany(
        { 'aboutPreview.image': urlPattern },
        { $set: { 'aboutPreview.image': '' } }
      ),
    ]);
  }

  await logActivity({
    req,
    action: 'DELETE',
    module: 'Media',
    targetId: req.params.id,
    targetLabel: media.title,
  });

  res.json({ success: true, message: 'Media asset deleted' });
});
