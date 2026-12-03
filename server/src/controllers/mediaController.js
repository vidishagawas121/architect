import Media from '../models/Media.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { uploadAsset, deleteAsset } from '../services/mediaService.js';
import { logActivity } from '../services/activityLogService.js';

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

  await deleteAsset(media);
  await media.deleteOne();

  await logActivity({
    req,
    action: 'DELETE',
    module: 'Media',
    targetId: req.params.id,
    targetLabel: media.title,
  });

  res.json({ success: true, message: 'Media asset deleted' });
});
