import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const createUserSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Valid email is required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum([
    'super_admin',
    'admin',
    'project_manager',
    'enquiry_manager',
    'content_manager',
    'staff',
  ]),
  designation: z.string().optional(),
  phone: z.string().optional(),
  isActive: z.boolean().optional(),
});

export const updateProfileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(120),
  email: z.string().email('Valid email is required'),
  designation: z.string().max(120).optional().default(''),
  phone: z.string().max(30).optional().default(''),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters').max(128),
});

export const enquiryPublicSchema = z.object({
  fullName: z.string().min(2, 'Full name is required').max(120),
  phone: z.string().min(7, 'Valid phone number is required').max(25),
  email: z.string().email('Valid email is required').optional().or(z.literal('')).default(''),
  city: z.string().max(100).optional().default(''),
  serviceInterested: z
    .enum([
      'Architecture',
      'Interior Design',
      'Turnkey Interior',
      'Construction',
      'Renovation',
      'Material Enquiry',
      'General Consultation',
    ])
    .default('General Consultation'),
  projectType: z.string().max(100).optional().default(''),
  approximateArea: z.string().max(100).optional().default(''),
  budgetRange: z.string().max(100).optional().default(''),
  preferredContactMethod: z.enum(['Phone', 'WhatsApp', 'Email']).optional().default('Phone'),
  message: z.string().min(5, 'Please share brief project details').max(3000),
  relatedProject: z.string().optional(),
  relatedMaterial: z.string().optional(),
  source: z.string().optional().default('website'),
});

export const jobApplicationPublicSchema = z.object({
  applicantName: z.string().min(2, 'Full name is required').max(120),
  email: z.string().email('Valid email is required'),
  phone: z.string().min(7, 'Valid phone number is required').max(25),
  position: z.string().min(2, 'Position is required').max(150),
  experienceYears: z.string().max(50).optional().default(''),
  portfolioUrl: z.string().max(500).optional().default(''),
  resumeUrl: z.string().max(500).optional().default(''),
  message: z.string().max(3000).optional().default(''),
});
