import JobApplication, { APPLICATION_STATUSES } from '../models/JobApplication.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { uploadAsset } from '../services/mediaService.js';
import { logActivity } from '../services/activityLogService.js';
import { toCsv } from '../utils/csvHelper.js';

export const submitJobApplication = asyncHandler(async (req, res) => {
  const data = req.validatedBody;
  let resumeUrl = data.resumeUrl || '';

  if (req.file) {
    const uploaded = await uploadAsset(req.file, 'northway/resumes');
    resumeUrl = uploaded.url;
  }

  const application = await JobApplication.create({
    ...data,
    resumeUrl,
  });

  res.status(201).json({
    success: true,
    message: 'Application submitted successfully. Our studio team will review your portfolio.',
    data: { _id: application._id, applicantName: application.applicantName, position: application.position },
  });
});

export const listJobApplications = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status && req.query.status !== 'all') filter.status = req.query.status;
  if (req.query.search) {
    const regex = new RegExp(req.query.search.trim(), 'i');
    filter.$or = [{ applicantName: regex }, { email: regex }, { position: regex }];
  }
  const items = await JobApplication.find(filter).sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: items, statuses: APPLICATION_STATUSES });
});

export const updateJobApplication = asyncHandler(async (req, res) => {
  const application = await JobApplication.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status, notes: req.body.notes },
    { new: true, runValidators: true }
  );
  if (!application) throw new AppError('Application not found', 404);

  await logActivity({
    req,
    action: 'UPDATE',
    module: 'Careers',
    targetId: application._id,
    targetLabel: `${application.applicantName} (${application.status})`,
  });
  res.json({ success: true, data: application });
});

export const exportApplicationsCsv = asyncHandler(async (_req, res) => {
  const rows = await JobApplication.find().sort({ createdAt: -1 }).lean();
  const csv = toCsv(rows, [
    { label: 'Applicant Name', accessor: 'applicantName' },
    { label: 'Email', accessor: 'email' },
    { label: 'Phone', accessor: 'phone' },
    { label: 'Position', accessor: 'position' },
    { label: 'Experience', accessor: 'experienceYears' },
    { label: 'Portfolio URL', accessor: 'portfolioUrl' },
    { label: 'Resume URL', accessor: 'resumeUrl' },
    { label: 'Status', accessor: 'status' },
    { label: 'Applied At', accessor: (r) => new Date(r.createdAt).toISOString() },
  ]);

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="northway-job-applications.csv"');
  res.send(csv);
});
