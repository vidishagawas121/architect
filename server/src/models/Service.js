import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: {
      type: String,
      enum: ['architecture', 'interior_design', 'construction'],
      required: true,
      index: true,
    },
    tagline: { type: String, trim: true, default: '' },
    summary: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, default: '' },
    coverImage: { type: String, trim: true, default: '' },
    gallery: [{ url: String, alt: String }],
    subcategories: [
      {
        title: { type: String, required: true, trim: true },
        description: { type: String, trim: true, default: '' },
        image: { type: String, trim: true, default: '' },
      },
    ],
    deliverables: [{ type: String, trim: true }],
    processHighlights: [
      {
        step: { type: String, trim: true },
        title: { type: String, trim: true },
        description: { type: String, trim: true },
      },
    ],
    displayOrder: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true, index: true },
    seo: {
      metaTitle: { type: String, trim: true, default: '' },
      metaDescription: { type: String, trim: true, default: '' },
    },
  },
  { timestamps: true }
);

export default mongoose.model('Service', serviceSchema);
