import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { createUniqueSlug } from '../utils/slugHelper.js';
import { logActivity } from '../services/activityLogService.js';

export const buildCrudController = ({
  Model,
  moduleName,
  slugSourceField = null,
  labelField = 'title',
  searchFields = [],
  publicFilter = null,
  publicSelect = null,
  defaultSort = { createdAt: -1 },
  populateFields = [],
}) => {
  const listPublic = asyncHandler(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const filter = { ...(publicFilter || {}) };

    if (req.query.category && req.query.category !== 'all') {
      filter.category = req.query.category;
    }
    if (req.query.featured === 'true') {
      filter.isFeatured = true;
    }
    if (req.query.search && searchFields.length) {
      const regex = new RegExp(req.query.search.trim(), 'i');
      filter.$or = searchFields.map((field) => ({ [field]: regex }));
    }

    let query = Model.find(filter).sort(defaultSort).skip(skip).limit(limit);
    if (publicSelect) query = query.select(publicSelect);
    for (const pop of populateFields) {
      query = query.populate(pop);
    }

    const [items, total] = await Promise.all([query.lean(), Model.countDocuments(filter)]);
    res.json({
      success: true,
      data: items,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  });

  const getPublicBySlugOrId = asyncHandler(async (req, res) => {
    const { identifier } = req.params;
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(identifier);
    const filter = {
      ...(publicFilter || {}),
      ...(isObjectId ? { _id: identifier } : { slug: identifier }),
    };
    let query = Model.findOne(filter);
    if (publicSelect) query = query.select(publicSelect);
    for (const pop of populateFields) {
      query = query.populate(pop);
    }
    const item = await query.lean();
    if (!item) throw new AppError(`${moduleName} item not found`, 404);
    res.json({ success: true, data: item });
  });

  const listAdmin = asyncHandler(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
    const skip = (page - 1) * limit;

    const filter = {};
    if (Model.schema.path('isDeleted')) filter.isDeleted = { $ne: true };
    if (req.query.category && req.query.category !== 'all') {
      filter.category = req.query.category;
    }
    if (req.query.search && searchFields.length) {
      const regex = new RegExp(req.query.search.trim(), 'i');
      filter.$or = searchFields.map((field) => ({ [field]: regex }));
    }

    let query = Model.find(filter).sort(defaultSort).skip(skip).limit(limit);
    for (const pop of populateFields) {
      query = query.populate(pop);
    }
    const [items, total] = await Promise.all([query.lean(), Model.countDocuments(filter)]);

    res.json({
      success: true,
      data: items,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  });

  const createAdmin = asyncHandler(async (req, res) => {
    const payload = { ...req.body };
    if (slugSourceField && !payload.slug && payload[slugSourceField]) {
      payload.slug = await createUniqueSlug(Model, payload[slugSourceField]);
    } else if (slugSourceField && payload.slug) {
      payload.slug = await createUniqueSlug(Model, payload.slug);
    }

    const doc = await Model.create(payload);
    await logActivity({
      req,
      action: 'CREATE',
      module: moduleName,
      targetId: doc._id,
      targetLabel: doc[labelField] || doc.name || doc.title || '',
    });
    res.status(201).json({ success: true, data: doc });
  });

  const updateAdmin = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const payload = { ...req.body };
    if (slugSourceField && payload.slug) {
      payload.slug = await createUniqueSlug(Model, payload.slug, id);
    }

    const doc = await Model.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true,
    });
    if (!doc) throw new AppError(`${moduleName} not found`, 404);

    await logActivity({
      req,
      action: 'UPDATE',
      module: moduleName,
      targetId: doc._id,
      targetLabel: doc[labelField] || doc.name || doc.title || '',
    });
    res.json({ success: true, data: doc });
  });

  const deleteAdmin = asyncHandler(async (req, res) => {
    const { id } = req.params;
    let doc;
    if (Model.schema.path('isDeleted')) {
      doc = await Model.findByIdAndUpdate(id, { isDeleted: true }, { new: true });
    } else {
      doc = await Model.findByIdAndDelete(id);
    }
    if (!doc) throw new AppError(`${moduleName} not found`, 404);

    await logActivity({
      req,
      action: 'DELETE',
      module: moduleName,
      targetId: id,
      targetLabel: doc[labelField] || doc.name || doc.title || '',
    });
    res.json({ success: true, message: `${moduleName} removed` });
  });

  return {
    listPublic,
    getPublicBySlugOrId,
    listAdmin,
    createAdmin,
    updateAdmin,
    deleteAdmin,
  };
};
