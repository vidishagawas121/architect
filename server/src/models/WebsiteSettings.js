import mongoose from 'mongoose';

const websiteSettingsSchema = new mongoose.Schema(
  {
    singletonKey: { type: String, default: 'primary', unique: true },
    brandName: { type: String, default: 'Northway Architects & Interiors' },
    shortName: { type: String, default: 'NORTHWAY' },
    tagline: {
      type: String,
      default: 'An integrated architecture, interior design and construction company that brings every stage of creating a space together.',
    },
    logoUrl: { type: String, default: '' },
    email: { type: String, default: 'info@northwayarchitects.com' },
    phone: { type: String, default: '+91 80476 80306' },
    alternatePhone: { type: String, default: '' },
    whatsappNumber: { type: String, default: '918047680306' },
    whatsappDefaultMessage: {
      type: String,
      default: 'Hello Northway Team, I would like to discuss an architecture or interior design project.',
    },
    whatsappApiEnabled: { type: Boolean, default: false },
    offices: [
      {
        label: String,
        address: String,
        city: String,
        pincode: String,
        mapUrl: String,
      },
    ],
    socialLinks: {
      instagram: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      facebook: { type: String, default: '' },
      youtube: { type: String, default: '' },
    },
    hero: {
      eyebrow: { type: String, default: 'PUNE · ARCHITECTURE · INTERIORS · CONSTRUCTION' },
      headline: { type: String, default: 'Spaces that inspire. Structures that last.' },
      subheadline: {
        type: String,
        default: 'From architectural planning and turnkey interior execution to curated materials, manufacturers, and skilled site teams — everything under one roof.',
      },
      backgroundImage: { type: String, default: '' },
      videoUrl: { type: String, default: '' },
      primaryCtaLabel: { type: String, default: 'Explore Projects' },
      secondaryCtaLabel: { type: String, default: 'Enquire Now' },
    },
    aboutPreview: {
      eyebrow: { type: String, default: 'THE STUDIO' },
      headline: { type: String, default: 'Bridging design vision with site-level precision since 2020.' },
      description: {
        type: String,
        default: 'Founded by Ar. Shriniket Shinde, Ar. Ganesh Thube, and Ar. Darshan Jadhav, Northway Architects & Interiors unites architectural clarity, material intelligence, and turnkey construction execution.',
      },
      image: { type: String, default: '' },
    },
    ecosystemSection: {
      eyebrow: { type: String, default: 'INTEGRATED ECOSYSTEM' },
      headline: { type: String, default: 'Everything you need to create a space. All under one roof.' },
      description: {
        type: String,
        default: 'Unlike fragmented studios that stop at drawings, Northway coordinates architects, interior designers, skilled execution teams, material providers, and bespoke manufacturers through one unified workflow.',
      },
    },
    processSteps: [
      {
        stepNumber: String,
        title: String,
        description: String,
      },
    ],
    navigationLinks: [
      {
        label: String,
        path: String,
        isVisible: { type: Boolean, default: true },
      },
    ],
    careerOpenings: [
      new mongoose.Schema(
        {
          title: { type: String },
          department: { type: String },
          location: { type: String },
          type: { type: String },
          description: { type: String },
          isOpen: { type: Boolean, default: true },
        },
        { _id: false }
      ),
    ],
    footer: {
      intro: {
        type: String,
        default: 'Integrated architecture, turnkey interior design, and construction execution across Pune and Maharashtra.',
      },
      copyright: { type: String, default: '© Northway Architects & Interiors. All rights reserved.' },
    },
    seoDefaults: {
      metaTitle: { type: String, default: 'Northway Architects & Interiors | Architecture, Turnkey Interiors & Construction' },
      metaDescription: {
        type: String,
        default: 'Northway Architects & Interiors in Pune brings architectural design, turnkey interior execution, construction, material suppliers, and manufacturers under one roof.',
      },
      ogImage: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

export default mongoose.model('WebsiteSettings', websiteSettingsSchema);
