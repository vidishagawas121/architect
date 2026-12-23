export interface MediaRef {
  url: string;
  alt?: string;
  caption?: string;
}

export interface OfficeLocation {
  label: string;
  address: string;
  city: string;
  pincode?: string;
  mapUrl?: string;
}

export interface ProcessStep {
  stepNumber: string;
  title: string;
  description: string;
}

export interface CareerOpening {
  title: string;
  department: string;
  location: string;
  type: string;
  description: string;
  isOpen: boolean;
}

export interface WebsiteSettings {
  brandName: string;
  shortName: string;
  tagline: string;
  logoUrl?: string;
  email: string;
  phone: string;
  alternatePhone?: string;
  whatsappNumber: string;
  whatsappDefaultMessage: string;
  offices: OfficeLocation[];
  socialLinks: {
    instagram?: string;
    linkedin?: string;
    facebook?: string;
    youtube?: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    backgroundImage: string;
    videoUrl?: string;
    primaryCtaLabel: string;
    secondaryCtaLabel: string;
  };
  aboutPreview: {
    eyebrow: string;
    headline: string;
    description: string;
    image: string;
  };
  ecosystemSection: {
    eyebrow: string;
    headline: string;
    description: string;
  };
  processSteps: ProcessStep[];
  careerOpenings: CareerOpening[];
  footer: {
    intro: string;
    copyright: string;
  };
  seoDefaults: {
    metaTitle: string;
    metaDescription: string;
    ogImage?: string;
  };
}

export interface Project {
  _id: string;
  title: string;
  slug: string;
  category: 'architecture' | 'interior_design' | 'construction' | 'turnkey' | 'landscape';
  typology: string;
  location: string;
  status: 'completed' | 'ongoing' | 'concept';
  completionYear?: string;
  areaSqFt?: string;
  clientNamePublic?: string;
  showClientName?: boolean;
  coverImage?: MediaRef;
  gallery?: MediaRef[];
  videos?: { title?: string; url: string; thumbnail?: string }[];
  summary: string;
  description: string;
  designConcept?: string;
  challenges?: string;
  executionApproach?: string;
  services?: ServiceItem[];
  teamMembers?: TeamMember[];
  workers?: WorkerItem[];
  suppliers?: SupplierItem[];
  manufacturers?: ManufacturerItem[];
  materials?: MaterialItem[];
  seo?: { metaTitle?: string; metaDescription?: string };
  isFeatured: boolean;
  isPublished: boolean;
  isSampleContent?: boolean;
}

export interface ServiceItem {
  _id: string;
  title: string;
  slug: string;
  category: 'architecture' | 'interior_design' | 'construction';
  tagline?: string;
  summary: string;
  description: string;
  coverImage?: string;
  subcategories?: { title: string; description: string; image?: string }[];
  deliverables?: string[];
  displayOrder: number;
  isFeatured: boolean;
  isPublished: boolean;
}

export interface SuccessStory {
  _id: string;
  title: string;
  slug: string;
  project?: Partial<Project>;
  clientName?: string;
  location: string;
  category: string;
  initialRequirements: string;
  challenges: string;
  designSolution: string;
  executionStrategy: string;
  beforeImages: MediaRef[];
  afterImages: MediaRef[];
  videoUrl?: string;
  materialsUsed?: MaterialItem[];
  teamInvolved?: TeamMember[];
  finalOutcome: string;
  clientTestimonial?: { quote?: string; author?: string; designation?: string };
  isFeatured: boolean;
  isPublished: boolean;
  isSampleContent?: boolean;
}

export interface TeamMember {
  _id: string;
  name: string;
  slug: string;
  designation: string;
  roleCategory: string;
  specialisation: string;
  experienceYears?: string;
  bio?: string;
  photo?: string;
  socialLinks?: { linkedin?: string; instagram?: string };
  associatedProjects?: Partial<Project>[];
  isFounder?: boolean;
  isPublic: boolean;
  isActive: boolean;
}

export interface WorkerItem {
  _id: string;
  name: string;
  category: string;
  relationshipType: 'employee' | 'contractor' | 'external_partner';
  specialisation: string;
  skills: string[];
  photo?: string;
  description?: string;
  city?: string;
  associatedProjects?: Partial<Project>[];
  internalContact?: { phone?: string; alternatePhone?: string; address?: string; rateNote?: string };
  isPublic: boolean;
  isActive: boolean;
}

export interface SupplierItem {
  _id: string;
  name: string;
  slug: string;
  category: string;
  relationshipType: string;
  materialsSupplied: string[];
  brands: string[];
  location: string;
  description?: string;
  images?: MediaRef[];
  associatedProjects?: Partial<Project>[];
  internalContact?: { contactPerson?: string; phone?: string; email?: string; address?: string; notes?: string };
  isPublic: boolean;
  isActive: boolean;
}

export interface ManufacturerItem {
  _id: string;
  name: string;
  slug: string;
  category: string;
  relationshipType: string;
  products: string[];
  location: string;
  description?: string;
  images?: MediaRef[];
  associatedProjects?: Partial<Project>[];
  internalContact?: { contactPerson?: string; phone?: string; email?: string; address?: string; notes?: string };
  isPublic: boolean;
  isActive: boolean;
}

export interface MaterialCategory {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
}

export interface MaterialItem {
  _id: string;
  name: string;
  slug: string;
  category: MaterialCategory | string;
  brand?: string;
  manufacturer?: ManufacturerItem;
  supplier?: SupplierItem;
  images?: MediaRef[];
  description?: string;
  colour?: string;
  finish?: string;
  specifications?: Record<string, string>;
  technicalDetails?: string;
  associatedProjects?: Partial<Project>[];
  availabilityStatus: string;
  isPublic: boolean;
  isFeatured: boolean;
  isSampleContent?: boolean;
}

export interface TestimonialItem {
  _id: string;
  clientName: string;
  designationOrLocation?: string;
  photo?: string;
  quote: string;
  rating: number;
  project?: Partial<Project>;
  isApproved: boolean;
  isFeatured: boolean;
  isSampleContent?: boolean;
}

export interface AuthUser {
  _id: string;
  name: string;
  email: string;
  role: string;
  designation?: string;
  phone?: string;
  lastLoginAt?: string;
  createdAt?: string;
  permissions: string[];
}
