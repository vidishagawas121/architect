import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    userName: { type: String, trim: true, default: 'System' },
    userRole: { type: String, trim: true, default: '' },
    action: { type: String, required: true, trim: true },
    module: { type: String, required: true, trim: true, index: true },
    targetId: { type: String, trim: true, default: '' },
    targetLabel: { type: String, trim: true, default: '' },
    details: { type: String, trim: true, default: '' },
    ipAddress: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

activityLogSchema.index({ createdAt: -1 });

export default mongoose.model('ActivityLog', activityLogSchema);
