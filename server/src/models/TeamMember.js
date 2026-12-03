import mongoose from 'mongoose';

const teamMemberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    designation: { type: String, required: true, trim: true },
    roleCategory: {
      type: String,
      enum: ['architect', 'interior_designer', 'engineer', 'project_manager', 'staff'],
      default: 'architect',
      index: true,
    },
    specialisation: { type: String, trim: true, default: '' },
    experienceYears: { type: String, trim: true, default: '' },
    bio: { type: String, trim: true, default: '' },
    photo: { type: String, trim: true, default: '' },
    internalContact: {
      email: { type: String, trim: true, default: '' },
      phone: { type: String, trim: true, default: '' },
    },
    socialLinks: {
      linkedin: { type: String, trim: true, default: '' },
      instagram: { type: String, trim: true, default: '' },
    },
    associatedProjects: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Project' }],
    isFounder: { type: Boolean, default: false },
    isPublic: { type: Boolean, default: true, index: true },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export default mongoose.model('TeamMember', teamMemberSchema);
