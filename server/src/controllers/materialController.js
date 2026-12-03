import Material from '../models/Material.js';
import MaterialCategory from '../models/MaterialCategory.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { buildCrudController } from './crudFactory.js';

export const materialCategoryCrud = buildCrudController({
  Model: MaterialCategory,
  moduleName: 'MaterialCategory',
  slugSourceField: 'name',
  labelField: 'name',
  searchFields: ['name', 'description'],
  publicFilter: { isActive: true },
  defaultSort: { displayOrder: 1, name: 1 },
});

export const listPublicMaterials = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(48, Math.max(1, Number(req.query.limit) || 24));
  const skip = (page - 1) * limit;

  const filter = { isPublic: true };

  if (req.query.category && req.query.category !== 'all') {
    const isId = /^[0-9a-fA-F]{24}$/.test(req.query.category);
    if (isId) {
      filter.category = req.query.category;
    } else {
      const cat = await MaterialCategory.findOne({ slug: req.query.category }).select('_id').lean();
      if (cat) filter.category = cat._id;
    }
  }

  if (req.query.search) {
    const regex = new RegExp(req.query.search.trim(), 'i');
    filter.$or = [{ name: regex }, { brand: regex }, { finish: regex }, { colour: regex }];
  }

  const [materials, total] = await Promise.all([
    Material.find(filter)
      .sort({ isFeatured: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('category', 'name slug')
      .populate({
        path: 'manufacturer',
        match: { isPublic: true, isActive: true },
        select: 'name slug category',
      })
      .populate({
        path: 'supplier',
        match: { isPublic: true, isActive: true },
        select: 'name slug location',
      })
      .lean(),
    Material.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: materials,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

export const getPublicMaterialBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const material = await Material.findOne({ slug, isPublic: true })
    .populate('category', 'name slug')
    .populate({
      path: 'manufacturer',
      match: { isPublic: true, isActive: true },
      select: 'name slug category location description',
    })
    .populate({
      path: 'supplier',
      match: { isPublic: true, isActive: true },
      select: 'name slug category location brands',
    })
    .populate({
      path: 'associatedProjects',
      match: { isPublished: true, isDeleted: { $ne: true } },
      select: 'title slug category location coverImage',
    })
    .lean();

  if (!material) throw new AppError('Material not found', 404);

  const relatedMaterials = await Material.find({
    _id: { $ne: material._id },
    category: material.category?._id,
    isPublic: true,
  })
    .limit(4)
    .select('name slug brand finish colour images category')
    .populate('category', 'name slug')
    .lean();

  res.json({ success: true, data: material, relatedMaterials });
});

export const materialCrud = buildCrudController({
  Model: Material,
  moduleName: 'Material',
  slugSourceField: 'name',
  labelField: 'name',
  searchFields: ['name', 'brand', 'finish', 'colour'],
  publicFilter: { isPublic: true },
  defaultSort: { isFeatured: -1, createdAt: -1 },
  populateFields: [
    { path: 'category', select: 'name slug' },
    { path: 'manufacturer', select: 'name slug' },
    { path: 'supplier', select: 'name slug' },
    { path: 'associatedProjects', select: 'title slug' },
  ],
});
