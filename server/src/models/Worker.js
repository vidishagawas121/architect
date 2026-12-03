import mongoose from 'mongoose';

const workerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: [
        'carpenter',
        'electrician',
        'plumber',
        'painter',
        'civil_worker',
        'tile_installer',
        'pop_false_ceiling',
        'fabricator',
        'execution_partner',
        'other',
      ],
      required: true,
      index: true,
    },
    relationshipType: {
      type: String,
      enum: ['employee', 'contractor', 'external_partner'],
      default: 'contractor',
    },
    specialisation: { type: String, trim: true, default: '' },
    skills: [{ type: String, trim: true }],
    photo: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, default: '' },
    city: { type: String, trim: true, default: 'Pune' },
    associatedProjects: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Project' }],
    internalContact: {
      phone: { type: String, trim: true, default: '' },
      alternatePhone: { type: String, trim: true, default: '' },
      address: { type: String, trim: true, default: '' },
      rateNote: { type: String, trim: true, default: '' },
    },
    isPublic: { type: Boolean, default: false, index: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export default mongoose.model('Worker', workerSchema);
