import mongoose from 'mongoose';

const manufacturerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: {
      type: String,
      enum: [
        'custom_furniture',
        'modular_kitchens',
        'wardrobes',
        'doors_windows',
        'lighting',
        'metal_fabrication',
        'woodwork',
        'custom_installations',
        'other',
      ],
      default: 'custom_furniture',
      index: true,
    },
    relationshipType: {
      type: String,
      enum: ['in_house', 'manufacturer', 'external_partner'],
      default: 'manufacturer',
    },
    products: [{ type: String, trim: true }],
    location: { type: String, trim: true, default: 'Pune, Maharashtra' },
    description: { type: String, trim: true, default: '' },
    images: [{ url: String, alt: String }],
    associatedProjects: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Project' }],
    internalContact: {
      contactPerson: { type: String, trim: true, default: '' },
      phone: { type: String, trim: true, default: '' },
      email: { type: String, trim: true, default: '' },
      address: { type: String, trim: true, default: '' },
      notes: { type: String, trim: true, default: '' },
    },
    isPublic: { type: Boolean, default: false, index: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export default mongoose.model('Manufacturer', manufacturerSchema);
