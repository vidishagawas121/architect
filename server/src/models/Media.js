import mongoose from 'mongoose';

const mediaSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    publicId: { type: String, trim: true, default: '' },
    storageProvider: {
      type: String,
      enum: ['cloudinary', 'mongodb', 'local', 'external'],
      default: 'mongodb',
    },
    mimeType: { type: String, trim: true, default: '' },
    resourceType: {
      type: String,
      enum: ['image', 'video', 'document'],
      default: 'image',
    },
    category: {
      type: String,
      enum: ['project', 'interior', 'material', 'team', 'ecosystem', 'success_story', 'cms', 'other'],
      default: 'other',
      index: true,
    },
    altText: { type: String, trim: true, default: '' },
    format: { type: String, trim: true, default: '' },
    size: { type: Number, default: 0 },
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
    associatedProjects: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Project' }],
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export default mongoose.model('Media', mediaSchema);
