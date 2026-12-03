import TeamMember from '../models/TeamMember.js';
import Worker from '../models/Worker.js';
import Supplier from '../models/Supplier.js';
import Manufacturer from '../models/Manufacturer.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { buildCrudController } from './crudFactory.js';

export const getPublicEcosystem = asyncHandler(async (_req, res) => {
  const [team, workers, suppliers, manufacturers] = await Promise.all([
    TeamMember.find({ isPublic: true, isActive: true })
      .sort({ isFounder: -1, displayOrder: 1 })
      .select('-internalContact')
      .populate({
        path: 'associatedProjects',
        match: { isPublished: true, isDeleted: { $ne: true } },
        select: 'title slug category coverImage',
      })
      .lean(),
    Worker.find({ isPublic: true, isActive: true })
      .sort({ category: 1, name: 1 })
      .select('-internalContact')
      .populate({
        path: 'associatedProjects',
        match: { isPublished: true, isDeleted: { $ne: true } },
        select: 'title slug',
      })
      .lean(),
    Supplier.find({ isPublic: true, isActive: true })
      .sort({ name: 1 })
      .select('-internalContact')
      .populate({
        path: 'associatedProjects',
        match: { isPublished: true, isDeleted: { $ne: true } },
        select: 'title slug',
      })
      .lean(),
    Manufacturer.find({ isPublic: true, isActive: true })
      .sort({ name: 1 })
      .select('-internalContact')
      .populate({
        path: 'associatedProjects',
        match: { isPublished: true, isDeleted: { $ne: true } },
        select: 'title slug',
      })
      .lean(),
  ]);

  res.json({
    success: true,
    data: { team, workers, suppliers, manufacturers },
  });
});

export const teamCrud = buildCrudController({
  Model: TeamMember,
  moduleName: 'TeamMember',
  slugSourceField: 'name',
  labelField: 'name',
  searchFields: ['name', 'designation', 'specialisation'],
  publicFilter: { isPublic: true, isActive: true },
  publicSelect: '-internalContact',
  defaultSort: { isFounder: -1, displayOrder: 1, createdAt: 1 },
  populateFields: [{ path: 'associatedProjects', select: 'title slug' }],
});

export const workerCrud = buildCrudController({
  Model: Worker,
  moduleName: 'Worker',
  labelField: 'name',
  searchFields: ['name', 'specialisation', 'category', 'city'],
  publicFilter: { isPublic: true, isActive: true },
  publicSelect: '-internalContact',
  defaultSort: { category: 1, name: 1 },
  populateFields: [{ path: 'associatedProjects', select: 'title slug' }],
});

export const supplierCrud = buildCrudController({
  Model: Supplier,
  moduleName: 'Supplier',
  slugSourceField: 'name',
  labelField: 'name',
  searchFields: ['name', 'category', 'location'],
  publicFilter: { isPublic: true, isActive: true },
  publicSelect: '-internalContact',
  defaultSort: { name: 1 },
  populateFields: [{ path: 'associatedProjects', select: 'title slug' }],
});

export const manufacturerCrud = buildCrudController({
  Model: Manufacturer,
  moduleName: 'Manufacturer',
  slugSourceField: 'name',
  labelField: 'name',
  searchFields: ['name', 'category', 'location'],
  publicFilter: { isPublic: true, isActive: true },
  publicSelect: '-internalContact',
  defaultSort: { name: 1 },
  populateFields: [{ path: 'associatedProjects', select: 'title slug' }],
});
