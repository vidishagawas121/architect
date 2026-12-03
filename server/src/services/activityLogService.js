import ActivityLog from '../models/ActivityLog.js';

export const logActivity = async ({
  req = null,
  user = null,
  action,
  module,
  targetId = '',
  targetLabel = '',
  details = '',
}) => {
  try {
    const actor = user || req?.user;
    await ActivityLog.create({
      user: actor?._id,
      userName: actor?.name || 'System',
      userRole: actor?.role || '',
      action,
      module,
      targetId: targetId ? String(targetId) : '',
      targetLabel,
      details,
      ipAddress: req?.ip || '',
    });
  } catch (err) {
    console.error('ActivityLog error:', err.message);
  }
};
