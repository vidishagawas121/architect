import Project from '../models/Project.js';
import Enquiry from '../models/Enquiry.js';
import SuccessStory from '../models/SuccessStory.js';
import TeamMember from '../models/TeamMember.js';
import Worker from '../models/Worker.js';
import Supplier from '../models/Supplier.js';
import Manufacturer from '../models/Manufacturer.js';
import Material from '../models/Material.js';
import Client from '../models/Client.js';
import JobApplication from '../models/JobApplication.js';
import ActivityLog from '../models/ActivityLog.js';
import { asyncHandler } from '../middleware/errorHandler.js';

export const getDashboardStats = asyncHandler(async (_req, res) => {
  const [
    totalProjects,
    publishedProjects,
    totalEnquiries,
    newEnquiries,
    inProgressEnquiries,
    wonEnquiries,
    lostEnquiries,
    successStories,
    teamMembers,
    workers,
    suppliers,
    manufacturers,
    materials,
    clients,
    jobApplications,
    recentEnquiries,
    recentActivity,
  ] = await Promise.all([
    Project.countDocuments({ isDeleted: { $ne: true } }),
    Project.countDocuments({ isDeleted: { $ne: true }, isPublished: true }),
    Enquiry.countDocuments(),
    Enquiry.countDocuments({ status: 'NEW' }),
    Enquiry.countDocuments({
      status: {
        $in: [
          'CONTACTED',
          'MEETING SCHEDULED',
          'SITE VISIT SCHEDULED',
          'PROPOSAL SENT',
          'NEGOTIATION',
        ],
      },
    }),
    Enquiry.countDocuments({ status: 'WON' }),
    Enquiry.countDocuments({ status: 'LOST' }),
    SuccessStory.countDocuments(),
    TeamMember.countDocuments({ isActive: true }),
    Worker.countDocuments({ isActive: true }),
    Supplier.countDocuments({ isActive: true }),
    Manufacturer.countDocuments({ isActive: true }),
    Material.countDocuments(),
    Client.countDocuments({ isActive: true }),
    JobApplication.countDocuments(),
    Enquiry.find().sort({ createdAt: -1 }).limit(5).select('fullName serviceInterested status city createdAt').lean(),
    ActivityLog.find().sort({ createdAt: -1 }).limit(12).lean(),
  ]);

  res.json({
    success: true,
    data: {
      counts: {
        totalProjects,
        publishedProjects,
        totalEnquiries,
        newEnquiries,
        inProgressEnquiries,
        wonEnquiries,
        lostEnquiries,
        successStories,
        teamMembers,
        workers,
        suppliers,
        manufacturers,
        materials,
        clients,
        jobApplications,
      },
      recentEnquiries,
      recentActivity,
    },
  });
});

export const getActivityLogs = asyncHandler(async (req, res) => {
  const limit = Math.min(100, Number(req.query.limit) || 50);
  const filter = {};
  if (req.query.module && req.query.module !== 'all') {
    filter.module = req.query.module;
  }
  const logs = await ActivityLog.find(filter).sort({ createdAt: -1 }).limit(limit).lean();
  res.json({ success: true, data: logs });
});
