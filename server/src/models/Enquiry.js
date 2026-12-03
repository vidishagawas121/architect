import mongoose from 'mongoose';

export const ENQUIRY_STATUSES = [
  'NEW',
  'CONTACTED',
  'MEETING SCHEDULED',
  'SITE VISIT SCHEDULED',
  'PROPOSAL SENT',
  'NEGOTIATION',
  'WON',
  'LOST',
];

const enquirySchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    city: { type: String, trim: true, default: '' },
    serviceInterested: {
      type: String,
      enum: [
        'Architecture',
        'Interior Design',
        'Turnkey Interior',
        'Construction',
        'Renovation',
        'Material Enquiry',
        'General Consultation',
      ],
      default: 'General Consultation',
    },
    projectType: { type: String, trim: true, default: 'Residential' },
    approximateArea: { type: String, trim: true, default: '' },
    budgetRange: { type: String, trim: true, default: '' },
    preferredContactMethod: {
      type: String,
      enum: ['Phone', 'WhatsApp', 'Email'],
      default: 'Phone',
    },
    message: { type: String, required: true, trim: true },
    attachments: [{ url: String, originalName: String }],
    status: {
      type: String,
      enum: ENQUIRY_STATUSES,
      default: 'NEW',
      index: true,
    },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    followUpDate: { type: Date },
    internalNotes: [
      {
        note: { type: String, required: true, trim: true },
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        createdByName: { type: String, trim: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    activityHistory: [
      {
        action: { type: String, required: true },
        details: { type: String, default: '' },
        performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        performedByName: { type: String, default: 'System' },
        timestamp: { type: Date, default: Date.now },
      },
    ],
    relatedProject: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
    relatedMaterial: { type: mongoose.Schema.Types.ObjectId, ref: 'Material' },
    convertedClient: { type: mongoose.Schema.Types.ObjectId, ref: 'Client' },
    convertedProject: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
    source: { type: String, trim: true, default: 'website' },
    submissionFingerprint: { type: String, index: true },
  },
  { timestamps: true }
);

enquirySchema.index({ createdAt: -1 });

export default mongoose.model('Enquiry', enquirySchema);
