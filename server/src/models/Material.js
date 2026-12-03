import mongoose from 'mongoose';

const materialSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MaterialCategory',
      required: true,
      index: true,
    },
    brand: { type: String, trim: true, default: '' },
    manufacturer: { type: mongoose.Schema.Types.ObjectId, ref: 'Manufacturer' },
    supplier: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier' },
    images: [{ url: String, alt: String }],
    description: { type: String, trim: true, default: '' },
    colour: { type: String, trim: true, default: '' },
    finish: { type: String, trim: true, default: '' },
    specifications: { type: Map, of: String, default: () => ({}) },
    technicalDetails: { type: String, trim: true, default: '' },
    associatedProjects: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Project' }],
    availabilityStatus: {
      type: String,
      enum: ['available', 'made_to_order', 'limited', 'unavailable'],
      default: 'available',
    },
    isPublic: { type: Boolean, default: true, index: true },
    isFeatured: { type: Boolean, default: false },
    isSampleContent: { type: Boolean, default: false },
  },
  { timestamps: true }
);

materialSchema.index({ name: 'text', brand: 'text', description: 'text', finish: 'text' });

export default mongoose.model('Material', materialSchema);
