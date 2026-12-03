import mongoose from 'mongoose';

const successStorySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
    clientName: { type: String, trim: true, default: '' },
    location: { type: String, trim: true, default: '' },
    category: { type: String, trim: true, default: 'Turnkey Transformation' },
    initialRequirements: { type: String, trim: true, default: '' },
    challenges: { type: String, trim: true, default: '' },
    designSolution: { type: String, trim: true, default: '' },
    executionStrategy: { type: String, trim: true, default: '' },
    beforeImages: [{ url: { type: String, required: true }, alt: String, caption: String }],
    afterImages: [{ url: { type: String, required: true }, alt: String, caption: String }],
    videoUrl: { type: String, trim: true, default: '' },
    materialsUsed: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Material' }],
    teamInvolved: [{ type: mongoose.Schema.Types.ObjectId, ref: 'TeamMember' }],
    finalOutcome: { type: String, trim: true, default: '' },
    clientTestimonial: {
      quote: { type: String, trim: true, default: '' },
      author: { type: String, trim: true, default: '' },
      designation: { type: String, trim: true, default: '' },
    },
    isFeatured: { type: Boolean, default: false, index: true },
    isPublished: { type: Boolean, default: false, index: true },
    isSampleContent: { type: Boolean, default: false },
    seo: {
      metaTitle: { type: String, trim: true, default: '' },
      metaDescription: { type: String, trim: true, default: '' },
    },
  },
  { timestamps: true }
);

export default mongoose.model('SuccessStory', successStorySchema);
