import mongoose from 'mongoose';

const seoSchema = new mongoose.Schema(
  {
    metaTitle: { type: String, trim: true, default: '' },
    metaDescription: { type: String, trim: true, default: '' },
    metaKeywords: [{ type: String, trim: true }],
    ogImage: { type: String, trim: true, default: '' },
    canonicalUrl: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const mediaItemSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    alt: { type: String, trim: true, default: '' },
    caption: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: {
      type: String,
      enum: ['architecture', 'interior_design', 'construction', 'turnkey', 'landscape'],
      required: true,
      index: true,
    },
    typology: {
      type: String,
      enum: ['residential', 'commercial', 'institutional', 'hospitality', 'mixed_use', 'housing', 'other'],
      default: 'residential',
      index: true,
    },
    location: { type: String, trim: true, default: 'Pune, Maharashtra', index: true },
    status: {
      type: String,
      enum: ['completed', 'ongoing', 'concept'],
      default: 'completed',
    },
    completionYear: { type: String, trim: true, default: '' },
    areaSqFt: { type: String, trim: true, default: '' },
    clientNamePublic: { type: String, trim: true, default: '' },
    showClientName: { type: Boolean, default: false },
    coverImage: {
      url: { type: String, trim: true, default: '' },
      alt: { type: String, trim: true, default: '' },
    },
    gallery: [mediaItemSchema],
    videos: [
      {
        title: { type: String, trim: true, default: '' },
        url: { type: String, trim: true, required: true },
        thumbnail: { type: String, trim: true, default: '' },
      },
    ],
    summary: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, default: '' },
    designConcept: { type: String, trim: true, default: '' },
    challenges: { type: String, trim: true, default: '' },
    executionApproach: { type: String, trim: true, default: '' },
    services: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Service' }],
    teamMembers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'TeamMember' }],
    workers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Worker' }],
    suppliers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Supplier' }],
    manufacturers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Manufacturer' }],
    materials: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Material' }],
    seo: { type: seoSchema, default: () => ({}) },
    isFeatured: { type: Boolean, default: false, index: true },
    isPublished: { type: Boolean, default: false, index: true },
    isSampleContent: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false, index: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

projectSchema.index({ title: 'text', location: 'text', summary: 'text', description: 'text' });

export default mongoose.model('Project', projectSchema);
