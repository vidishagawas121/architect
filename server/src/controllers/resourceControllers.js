import Service from '../models/Service.js';
import SuccessStory from '../models/SuccessStory.js';
import Client from '../models/Client.js';
import Testimonial from '../models/Testimonial.js';
import { buildCrudController } from './crudFactory.js';

export const serviceCrud = buildCrudController({
  Model: Service,
  moduleName: 'Service',
  slugSourceField: 'title',
  labelField: 'title',
  searchFields: ['title', 'tagline', 'summary'],
  publicFilter: { isPublished: true },
  defaultSort: { displayOrder: 1, createdAt: 1 },
});

export const successStoryCrud = buildCrudController({
  Model: SuccessStory,
  moduleName: 'SuccessStory',
  slugSourceField: 'title',
  labelField: 'title',
  searchFields: ['title', 'location', 'category'],
  publicFilter: { isPublished: true },
  defaultSort: { isFeatured: -1, createdAt: -1 },
  populateFields: [
    { path: 'project', select: 'title slug category location coverImage' },
    { path: 'materialsUsed', select: 'name slug brand finish images' },
    { path: 'teamInvolved', select: 'name slug designation photo' },
  ],
});

export const clientCrud = buildCrudController({
  Model: Client,
  moduleName: 'Client',
  labelField: 'name',
  searchFields: ['name', 'email', 'phone', 'city', 'company'],
  publicFilter: { _id: null }, // Clients are strictly admin-only
  defaultSort: { createdAt: -1 },
  populateFields: [{ path: 'associatedProjects', select: 'title slug status' }],
});

export const testimonialCrud = buildCrudController({
  Model: Testimonial,
  moduleName: 'Testimonial',
  labelField: 'clientName',
  searchFields: ['clientName', 'designationOrLocation', 'quote'],
  publicFilter: { isApproved: true },
  defaultSort: { isFeatured: -1, createdAt: -1 },
  populateFields: [{ path: 'project', select: 'title slug location' }],
});
