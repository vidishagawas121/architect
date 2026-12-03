import Project from '../models/Project.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { createUniqueSlug } from '../utils/slugHelper.js';
import { logActivity } from '../services/activityLogService.js';

export const listPublicProjects = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(48, Math.max(1, Number(req.query.limit) || 12));
  const skip = (page - 1) * limit;

  const filter = { isPublished: true, isDeleted: { $ne: true } };

  if (req.query.category && req.query.category !== 'all') {
    filter.category = req.query.category;
  }
  if (req.query.typology && req.query.typology !== 'all') {
    filter.typology = req.query.typology;
  }
  if (req.query.location && req.query.location !== 'all') {
    filter.location = new RegExp(req.query.location.trim(), 'i');
  }
  if (req.query.featured === 'true') {
    filter.isFeatured = true;
  }
  if (req.query.search) {
    const regex = new RegExp(req.query.search.trim(), 'i');
    filter.$or = [{ title: regex }, { location: regex }, { summary: regex }];
  }

  const [projects, total, locations] = await Promise.all([
    Project.find(filter)
      .sort({ displayOrder: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('-workers -suppliers -manufacturers -isDeleted')
      .lean(),
    Project.countDocuments(filter),
    Project.distinct('location', { isPublished: true, isDeleted: { $ne: true } }),
  ]);

  res.json({
    success: true,
    data: projects,
    locations: locations.filter(Boolean),
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

export const getPublicProjectBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const project = await Project.findOne({
    slug,
    isPublished: true,
    isDeleted: { $ne: true },
  })
    .populate({ path: 'services', match: { isPublished: true }, select: 'title slug category' })
    .populate({
      path: 'teamMembers',
      match: { isPublic: true, isActive: true },
      select: 'name slug designation roleCategory photo specialisation',
    })
    .populate({
      path: 'materials',
      match: { isPublic: true },
      select: 'name slug brand finish colour images category',
      populate: { path: 'category', select: 'name slug' },
    })
    .populate({
      path: 'suppliers',
      match: { isPublic: true, isActive: true },
      select: 'name slug category location materialsSupplied brands',
    })
    .populate({
      path: 'manufacturers',
      match: { isPublic: true, isActive: true },
      select: 'name slug category location products',
    })
    .populate({
      path: 'workers',
      match: { isPublic: true, isActive: true },
      select: 'name category relationshipType specialisation skills',
    })
    .lean();

  if (!project) throw new AppError('Project not found', 404);

  if (!project.showClientName) {
    delete project.clientNamePublic;
  }

  const relatedProjects = await Project.find({
    _id: { $ne: project._id },
    isPublished: true,
    isDeleted: { $ne: true },
    $or: [{ category: project.category }, { typology: project.typology }],
  })
    .limit(3)
    .select('title slug category typology location coverImage completionYear')
    .lean();

  res.json({ success: true, data: project, relatedProjects });
});

export const listAdminProjects = asyncHandler(async (req, res) => {
  const filter = { isDeleted: { $ne: true } };
  if (req.query.category && req.query.category !== 'all') filter.category = req.query.category;
  if (req.query.search) {
    const regex = new RegExp(req.query.search.trim(), 'i');
    filter.$or = [{ title: regex }, { location: regex }];
  }

  const projects = await Project.find(filter)
    .sort({ displayOrder: 1, createdAt: -1 })
    .populate('services', 'title')
    .populate('teamMembers', 'name designation')
    .populate('materials', 'name brand')
    .lean();

  res.json({ success: true, data: projects });
});

export const createProject = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  payload.slug = await createUniqueSlug(Project, payload.slug || payload.title);
  const project = await Project.create(payload);

  await logActivity({
    req,
    action: 'CREATE',
    module: 'Project',
    targetId: project._id,
    targetLabel: project.title,
  });
  res.status(201).json({ success: true, data: project });
});

export const updateProject = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const payload = { ...req.body };
  if (payload.slug) {
    payload.slug = await createUniqueSlug(Project, payload.slug, id);
  }
  const project = await Project.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });
  if (!project) throw new AppError('Project not found', 404);

  await logActivity({
    req,
    action: 'UPDATE',
    module: 'Project',
    targetId: project._id,
    targetLabel: project.title,
  });
  res.json({ success: true, data: project });
});

export const deleteProject = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const project = await Project.findByIdAndUpdate(id, { isDeleted: true, isPublished: false }, { new: true });
  if (!project) throw new AppError('Project not found', 404);

  await logActivity({
    req,
    action: 'DELETE',
    module: 'Project',
    targetId: id,
    targetLabel: project.title,
  });
  res.json({ success: true, message: 'Project archived/deleted' });
});
