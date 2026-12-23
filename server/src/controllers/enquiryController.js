import crypto from 'crypto';
import Enquiry, { ENQUIRY_STATUSES } from '../models/Enquiry.js';
import Client from '../models/Client.js';
import Project from '../models/Project.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { sendEnquiryNotifications } from '../services/emailService.js';
import { uploadAsset } from '../services/mediaService.js';
import { logActivity } from '../services/activityLogService.js';
import { toCsv } from '../utils/csvHelper.js';
import { createUniqueSlug } from '../utils/slugHelper.js';

export const submitPublicEnquiry = asyncHandler(async (req, res) => {
  const data = req.validatedBody;
  const fingerprint = crypto
    .createHash('sha256')
    .update(`${(data.email || '').toLowerCase()}|${data.phone}|${data.serviceInterested}|${data.message.slice(0, 60)}`)
    .digest('hex');

  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
  const duplicate = await Enquiry.findOne({
    submissionFingerprint: fingerprint,
    createdAt: { $gte: fiveMinutesAgo },
  }).lean();

  if (duplicate) {
    throw new AppError(
      'We have already received this enquiry moments ago. Our team will contact you shortly.',
      429
    );
  }

  const attachments = [];
  if (req.files && req.files.length) {
    for (const file of req.files) {
      const uploaded = await uploadAsset(file, 'northway/enquiries');
      attachments.push({ url: uploaded.url, originalName: file.originalname });
    }
  }

  const enquiry = await Enquiry.create({
    ...data,
    attachments,
    submissionFingerprint: fingerprint,
    activityHistory: [
      {
        action: 'ENQUIRY_SUBMITTED',
        details: `Submitted via ${data.source || 'website'} for ${data.serviceInterested}`,
        performedByName: data.fullName,
      },
    ],
  });

  // Non-blocking email notification — failure never erases saved enquiry
  let emailStatus = { sent: false };
  try {
    emailStatus = await sendEnquiryNotifications(enquiry);
  } catch (err) {
    console.error('Non-fatal email notification error:', err.message);
  }

  res.status(201).json({
    success: true,
    message: 'Thank you. Your enquiry has been received by Northway Architects & Interiors.',
    data: {
      _id: enquiry._id,
      fullName: enquiry.fullName,
      serviceInterested: enquiry.serviceInterested,
      createdAt: enquiry.createdAt,
      emailStatus,
    },
  });
});

export const listAdminEnquiries = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 30));
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.status && req.query.status !== 'all') filter.status = req.query.status;
  if (req.query.service && req.query.service !== 'all') filter.serviceInterested = req.query.service;
  if (req.query.assignedTo && req.query.assignedTo !== 'all') filter.assignedTo = req.query.assignedTo;

  if (req.query.fromDate || req.query.toDate) {
    filter.createdAt = {};
    if (req.query.fromDate) filter.createdAt.$gte = new Date(req.query.fromDate);
    if (req.query.toDate) {
      const end = new Date(req.query.toDate);
      end.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = end;
    }
  }

  if (req.query.search) {
    const regex = new RegExp(req.query.search.trim(), 'i');
    filter.$or = [{ fullName: regex }, { email: regex }, { phone: regex }, { city: regex }];
  }

  const [items, total] = await Promise.all([
    Enquiry.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('assignedTo', 'name email role')
      .populate('relatedProject', 'title slug')
      .populate('relatedMaterial', 'name slug')
      .lean(),
    Enquiry.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: items,
    statuses: ENQUIRY_STATUSES,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

export const updateAdminEnquiry = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const enquiry = await Enquiry.findById(id);
  if (!enquiry) throw new AppError('Enquiry not found', 404);

  const { status, assignedTo, followUpDate, note } = req.body;
  const historyAdditions = [];

  if (status && status !== enquiry.status) {
    historyAdditions.push({
      action: 'STATUS_CHANGED',
      details: `${enquiry.status} → ${status}`,
      performedBy: req.user._id,
      performedByName: req.user.name,
    });
    enquiry.status = status;
  }

  if (assignedTo !== undefined && String(assignedTo) !== String(enquiry.assignedTo || '')) {
    enquiry.assignedTo = assignedTo || null;
    historyAdditions.push({
      action: 'ASSIGNED',
      details: assignedTo ? `Assigned to staff ID ${assignedTo}` : 'Unassigned',
      performedBy: req.user._id,
      performedByName: req.user.name,
    });
  }

  if (followUpDate !== undefined) {
    enquiry.followUpDate = followUpDate ? new Date(followUpDate) : null;
    historyAdditions.push({
      action: 'FOLLOW_UP_SET',
      details: followUpDate ? `Follow-up scheduled for ${followUpDate}` : 'Follow-up cleared',
      performedBy: req.user._id,
      performedByName: req.user.name,
    });
  }

  if (note && note.trim()) {
    enquiry.internalNotes.unshift({
      note: note.trim(),
      createdBy: req.user._id,
      createdByName: req.user.name,
    });
    historyAdditions.push({
      action: 'NOTE_ADDED',
      details: note.trim().slice(0, 120),
      performedBy: req.user._id,
      performedByName: req.user.name,
    });
  }

  enquiry.activityHistory.unshift(...historyAdditions);
  await enquiry.save();

  await logActivity({
    req,
    action: 'UPDATE',
    module: 'Enquiry',
    targetId: enquiry._id,
    targetLabel: `${enquiry.fullName} (${enquiry.status})`,
  });

  const populated = await Enquiry.findById(enquiry._id)
    .populate('assignedTo', 'name email role')
    .lean();

  res.json({ success: true, data: populated });
});

export const convertEnquiryToClientProject = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const enquiry = await Enquiry.findById(id);
  if (!enquiry) throw new AppError('Enquiry not found', 404);

  let client = await Client.findOne({ email: enquiry.email });
  if (!client) {
    client = await Client.create({
      name: enquiry.fullName,
      email: enquiry.email,
      phone: enquiry.phone,
      city: enquiry.city,
      sourceEnquiry: enquiry._id,
      notes: `Converted from ${enquiry.serviceInterested} enquiry.`,
    });
  }

  let project = null;
  if (req.body.createProject !== false) {
    const projectTitle =
      req.body.projectTitle?.trim() || `${enquiry.fullName} — ${enquiry.serviceInterested}`;
    const slug = await createUniqueSlug(Project, projectTitle);
    const categoryMap = {
      Architecture: 'architecture',
      'Interior Design': 'interior_design',
      'Turnkey Interior': 'turnkey',
      Construction: 'construction',
      Renovation: 'interior_design',
    };

    project = await Project.create({
      title: projectTitle,
      slug,
      category: categoryMap[enquiry.serviceInterested] || 'architecture',
      typology: 'residential',
      location: enquiry.city || 'Pune, Maharashtra',
      status: 'ongoing',
      clientNamePublic: enquiry.fullName,
      showClientName: false,
      summary: enquiry.message.slice(0, 220),
      description: enquiry.message,
      isPublished: false,
    });

    client.associatedProjects.addToSet(project._id);
    await client.save();
    enquiry.convertedProject = project._id;
  }

  enquiry.convertedClient = client._id;
  enquiry.status = 'WON';
  enquiry.activityHistory.unshift({
    action: 'CONVERTED_TO_CLIENT',
    details: project
      ? `Converted to Client (${client.name}) & Draft Project (${project.title})`
      : `Converted to Client (${client.name})`,
    performedBy: req.user._id,
    performedByName: req.user.name,
  });
  await enquiry.save();

  await logActivity({
    req,
    action: 'CONVERT',
    module: 'Enquiry',
    targetId: enquiry._id,
    targetLabel: enquiry.fullName,
    details: 'Converted enquiry to client/project',
  });

  res.json({
    success: true,
    message: 'Enquiry converted successfully',
    data: { enquiry, client, project },
  });
});

export const exportEnquiriesCsv = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status && req.query.status !== 'all') filter.status = req.query.status;
  const rows = await Enquiry.find(filter).sort({ createdAt: -1 }).lean();

  const csv = toCsv(rows, [
    { label: 'Name', accessor: 'fullName' },
    { label: 'Phone', accessor: 'phone' },
    { label: 'Email', accessor: 'email' },
    { label: 'City', accessor: 'city' },
    { label: 'Service', accessor: 'serviceInterested' },
    { label: 'Project Type', accessor: 'projectType' },
    { label: 'Area', accessor: 'approximateArea' },
    { label: 'Budget', accessor: 'budgetRange' },
    { label: 'Status', accessor: 'status' },
    { label: 'Message', accessor: 'message' },
    { label: 'Created At', accessor: (r) => new Date(r.createdAt).toISOString() },
  ]);

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="northway-enquiries.csv"');
  res.send(csv);
});
