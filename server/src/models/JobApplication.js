import mongoose from 'mongoose';

export const APPLICATION_STATUSES = [
  'NEW',
  'REVIEWING',
  'SHORTLISTED',
  'INTERVIEWED',
  'HIRED',
  'REJECTED',
];

const jobApplicationSchema = new mongoose.Schema(
  {
    applicantName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    position: { type: String, required: true, trim: true },
    experienceYears: { type: String, trim: true, default: '' },
    portfolioUrl: { type: String, trim: true, default: '' },
    resumeUrl: { type: String, trim: true, default: '' },
    message: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: 'NEW',
      index: true,
    },
    notes: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('JobApplication', jobApplicationSchema);
