import dotenv from 'dotenv';
dotenv.config();

import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import WebsiteSettings from '../models/WebsiteSettings.js';
import Page from '../models/Page.js';
import Service from '../models/Service.js';
import TeamMember from '../models/TeamMember.js';
import Worker from '../models/Worker.js';
import Supplier from '../models/Supplier.js';
import Manufacturer from '../models/Manufacturer.js';
import MaterialCategory from '../models/MaterialCategory.js';
import Material from '../models/Material.js';
import Project from '../models/Project.js';
import SuccessStory from '../models/SuccessStory.js';
import Testimonial from '../models/Testimonial.js';
import Enquiry from '../models/Enquiry.js';
import Media from '../models/Media.js';

const seed = async () => {
  await connectDB();

  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@northwayarchitects.com';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'NorthwayAdmin@2026';

  // 1. Super Admin User
  let superAdmin = await User.findOne({ email: adminEmail });
  if (!superAdmin) {
    superAdmin = await User.create({
      name: 'Northway Super Admin',
      email: adminEmail,
      password: adminPassword,
      role: 'super_admin',
      designation: 'Managing Director',
      isActive: true,
    });
    console.log(`Created Super Admin: ${adminEmail}`);
  } else {
    console.log(`Super Admin already exists: ${adminEmail}`);
  }

  // 2. Website Settings (Verified Northway info + editable CMS defaults)
  await WebsiteSettings.findOneAndUpdate(
    { singletonKey: 'primary' },
    {
      singletonKey: 'primary',
      brandName: 'Northway Architects & Interiors',
      shortName: 'NORTHWAY',
      tagline:
        'An integrated architecture, interior design and construction company that brings every stage of creating a space together.',
      email: 'info@northwayarchitects.com',
      phone: '+91 80476 80306',
      whatsappNumber: process.env.WHATSAPP_DEFAULT_BUSINESS_NUMBER || '918047680306',
      whatsappDefaultMessage:
        'Hello Northway Team, I would like to discuss an architecture, interior design, or construction project.',
      offices: [
        {
          label: 'Pune Studio (Primary)',
          address: '1098/9B, Rachana Regency, Ground Floor, Near Post Office, Model Colony, Shivajinagar',
          city: 'Pune',
          pincode: '411016',
          mapUrl: 'https://maps.google.com/?q=Model+Colony+Shivajinagar+Pune+411016',
        },
        {
          label: 'Parner Branch Office',
          address: 'Shop No. 227, Opposite Patil Cafe, Mahaveer Complex, Takali Dhokeshwer Bus Stand',
          city: 'Parner',
          pincode: '414304',
          mapUrl: 'https://maps.google.com/?q=Takali+Dhokeshwer+Parner+414304',
        },
      ],
      socialLinks: {
        instagram: 'https://instagram.com',
        linkedin: 'https://linkedin.com',
        facebook: 'https://facebook.com',
        youtube: 'https://youtube.com',
      },
      hero: {
        eyebrow: 'PUNE · ARCHITECTURE · INTERIORS · CONSTRUCTION',
        headline: 'Spaces that inspire. Structures that last.',
        subheadline:
          'Founded in 2020 in Pune, Northway unites architectural planning, turnkey interior execution, material sourcing, manufacturers, and skilled execution teams under one roof.',
        backgroundImage: '/samples/hero-villa.jpg',
        primaryCtaLabel: 'Explore Projects',
        secondaryCtaLabel: 'Enquire Now',
      },
      aboutPreview: {
        eyebrow: 'THE PRACTICE',
        headline: 'Bridging architectural drawings with disciplined on-site execution.',
        description:
          'Founded by Ar. Shriniket Shinde, Ar. Ganesh Thube, and Ar. Darshan Jadhav, Northway Architects & Interiors delivers holistic architecture, interior design, and construction solutions across Pune and Maharashtra.',
        image: '/samples/interior-living.jpg',
      },
      ecosystemSection: {
        eyebrow: 'EVERYTHING UNDER ONE ROOF',
        headline: 'Everything you need to create a space. All under one roof.',
        description:
          'We eliminate fragmented vendor coordination by connecting architects, interior designers, skilled execution teams, material providers, and bespoke manufacturers inside one transparent workflow.',
      },
      processSteps: [
        {
          stepNumber: '01',
          title: 'Consultation & Site Visit',
          description:
            'Understanding your lifestyle, functional brief, site topography, climate orientation, and project budget through an in-depth site assessment.',
        },
        {
          stepNumber: '02',
          title: 'Planning & Initial Drawings',
          description:
            'Translating requirements into spatial zoning, Vastu-aligned layouts, circulation logic, and architectural concept plans.',
        },
        {
          stepNumber: '03',
          title: 'Detailed Design & 3D Visualisation',
          description:
            'Crafting photorealistic 3D views, working drawings, structural details, and coordinated MEP schedules before execution begins.',
        },
        {
          stepNumber: '04',
          title: 'Material Selection & Manufacturing',
          description:
            'Curating stone, timber, surfaces, lighting, and custom modular fabrication directly with our vetted material suppliers and manufacturers.',
        },
        {
          stepNumber: '05',
          title: 'Project Execution & Final Handover',
          description:
            'Disciplined site supervision across civil works, carpentry, finishing, and quality checks until final turnkey handover.',
        },
      ],
      careerOpenings: [
        {
          title: 'Junior / Mid-Level Architect',
          department: 'Architecture',
          location: 'Model Colony, Pune',
          type: 'Full-Time',
          description:
            'Concept design, municipal/sanctioning drawings, working drawings, and site coordination for residential bungalows and mixed-use buildings.',
          isOpen: true,
        },
        {
          title: 'Interior Designer (Turnkey Execution)',
          department: 'Interior Design',
          location: 'Model Colony, Pune',
          type: 'Full-Time',
          description:
            'Space planning, 3D visualization, material specification, vendor coordination, and site execution follow-ups.',
          isOpen: true,
        },
        {
          title: 'Site Engineer / Project Coordinator',
          department: 'Construction',
          location: 'Pune & Parner',
          type: 'Full-Time',
          description:
            'On-site civil and interior execution supervision, BOQ tracking, quality control, and contractor scheduling.',
          isOpen: true,
        },
      ],
      footer: {
        intro:
          'Integrated architecture, turnkey interior design, and construction practice based in Model Colony, Pune.',
        copyright: '© Northway Architects & Interiors. All rights reserved.',
      },
    },
    { upsert: true, new: true }
  );

  // 3. CMS Pages
  await Page.findOneAndUpdate(
    { slug: 'about' },
    {
      slug: 'about',
      title: 'About Northway Architects & Interiors',
      subtitle: 'Integrated Architecture, Interior Design & Construction Studio — Pune',
      sections: {
        story:
          'Established in 2020 by Ar. Shriniket Shinde, Ar. Ganesh Thube, and Ar. Darshan Jadhav, Northway Architects & Interiors was built to bridge the gap between architectural vision on paper and real-world construction quality.',
        vision:
          'To deliver thoughtful, contemporary spaces across residential, commercial, and institutional typologies where design integrity and on-site execution move in complete harmony.',
        mission:
          'To simplify building and interior creation for clients by bringing architectural design, turnkey interiors, material procurement, manufacturing, and skilled site execution under one accountable roof.',
        philosophy:
          'Every structure responds to climate, light, proportion, and the daily rhythm of its occupants. We favour honest materials, clean spatial volumes, and transparent execution.',
        whyChooseUs: [
          {
            title: 'Single-Roof Accountability',
            description:
              'Designers, material providers, manufacturers, and execution crews operate as one coordinated unit.',
          },
          {
            title: 'Timely & Budget-Disciplined Execution',
            description:
              'Clear BOQs, pre-vetted material specifications, and active site supervision minimise surprises.',
          },
          {
            title: 'Modern Architectural Outlook',
            description:
              'Contemporary spatial planning balanced with practical local climate response and Vastu consultancy when requested.',
          },
        ],
      },
      isPublished: true,
    },
    { upsert: true }
  );

  // 4. Services (Architecture, Interior Design, Construction)
  const existingServices = await Service.countDocuments();
  if (existingServices === 0) {
    await Service.insertMany([
      {
        title: 'Architectural Design & Planning',
        slug: 'architecture',
        category: 'architecture',
        tagline: 'Climate-responsive forms, functional layouts, and disciplined spatial planning.',
        summary:
          'Complete architectural services from initial site feasibility and building planning to landscape integration, Vastu consultancy, and 3D visualisation.',
        description:
          'Our architectural practice handles residential bungalows, row housing, mixed-use developments, commercial buildings, and institutional spaces. We guide every project from conceptual massing and sanctioning drawings through structural coordination and execution.',
        coverImage: '/samples/hero-villa.jpg',
        subcategories: [
          {
            title: 'Building Planning & Space Strategy',
            description:
              'Site analysis, zoning, natural ventilation, daylighting, and functional floor-plan optimization.',
          },
          {
            title: 'Building Designing & 3D Visualisation',
            description:
              'Contemporary elevation concepts, volumetric studies, and photorealistic 3D architectural renders.',
          },
          {
            title: 'Landscape Design',
            description:
              'Courtyards, terrace gardens, hardscape/softscape integration, and outdoor living extensions.',
          },
          {
            title: 'Vastu Consultancy',
            description:
              'Thoughtful spatial orientation and Vastu alignment integrated seamlessly with modern architectural aesthetics.',
          },
          {
            title: 'Project Management & Sanctioning',
            description:
              'Working drawings, structural/MEP coordination, and site-stage architectural reviews.',
          },
        ],
        deliverables: [
          'Site Survey & Feasibility Brief',
          'Concept Plans & Vastu Alignment',
          '3D Exterior Visualisations',
          'Municipal & Working Drawings',
          'Structural & MEP Coordination',
        ],
        displayOrder: 1,
        isFeatured: true,
        isPublished: true,
      },
      {
        title: 'Interior Design & Turnkey Execution',
        slug: 'interior-design',
        category: 'interior_design',
        tagline: 'Tailored living spaces executed end-to-end with material & manufacturing control.',
        summary:
          'Both bespoke interior design execution and complete turnkey interior designing (with material), supported by our integrated suppliers, makers, and craftsmen.',
        description:
          'Whether designing a private residence, clinical facility, or corporate office, our interior division manages spatial styling, working drawings, material procurement, custom furniture fabrication, lighting, and final handover.',
        coverImage: '/samples/interior-living.jpg',
        subcategories: [
          {
            title: 'Turnkey Interior Designing (With Material)',
            description:
              'Single-contract interior delivery covering design, material sourcing, factory-finished carpentry, electrical, plumbing, painting, and styling.',
          },
          {
            title: 'Interior Design Execution',
            description:
              'Detailed working drawings, false ceiling layouts, lighting plans, and site supervision for client-selected or studio-curated builds.',
          },
          {
            title: 'Custom Furniture & Modular Kitchens',
            description:
              'Bespoke wardrobes, modular kitchens, dining tables, and architectural millwork built with verified manufacturers.',
          },
          {
            title: 'Material Selection & Surface Curation',
            description:
              'Guided curation of flooring, natural stone, veneers, laminates, architectural lighting, and hardware from our Material Library.',
          },
        ],
        deliverables: [
          'Space Planning & Furniture Layouts',
          '3D Interior Renders & Mood Boards',
          'Electrical, Lighting & False Ceiling Drawings',
          'Curated Material & Finish Schedule',
          'Turnkey Site Execution & Handover',
        ],
        displayOrder: 2,
        isFeatured: true,
        isPublished: true,
      },
      {
        title: 'Construction & Project Management',
        slug: 'construction',
        category: 'construction',
        tagline: 'Structurally sound civil construction and transparent site supervision.',
        summary:
          'End-to-end home and commercial structure construction combining architectural accuracy with disciplined engineering execution.',
        description:
          'Northway bridges the common divide between architects and contractors. Our construction and project management teams execute RCC frameworks, masonry, waterproofing, services, and finishing to strict quality benchmarks.',
        coverImage: '/samples/commercial-facade.jpg',
        subcategories: [
          {
            title: 'Residential & Bungalow Construction',
            description:
              'Turnkey civil and structural construction for independent bungalows, villas, and row housing.',
          },
          {
            title: 'Commercial & Institutional Construction',
            description:
              'Mixed-use buildings, clinics, hospitals, and office structures built to schedule.',
          },
          {
            title: 'Site Supervision & Quality Control',
            description:
              'Stage-by-stage structural inspections, material testing, and contractor coordination.',
          },
          {
            title: 'Project Management',
            description:
              'Milestone scheduling, BOQ management, vendor billing verification, and progress reporting.',
          },
        ],
        deliverables: [
          'BOQ & Cost Estimation',
          'RCC & Structural Execution',
          'Quality & Curing Audits',
          'Contractor & Trade Coordination',
          'Final Structural Handover',
        ],
        displayOrder: 3,
        isFeatured: true,
        isPublished: true,
      },
    ]);
  }

  // 5. Team Members (Founders verified from northwayarchitects.com)
  const existingTeam = await TeamMember.countDocuments();
  let teamDocs = [];
  if (existingTeam === 0) {
    teamDocs = await TeamMember.insertMany([
      {
        name: 'Ar. Shriniket Shinde',
        slug: 'ar-shriniket-shinde',
        designation: 'Co-Founder & Principal Architect',
        roleCategory: 'architect',
        specialisation: 'Architectural Planning, Bungalows & Mixed-Use Design',
        experienceYears: 'Co-Founder (Est. 2020)',
        bio: 'Co-founder of Northway Architects & Interiors, leading architectural concept development, spatial planning, and client advisory across residential and commercial projects in Pune.',
        isFounder: true,
        isPublic: true,
        displayOrder: 1,
        isActive: true,
      },
      {
        name: 'Ar. Ganesh Thube',
        slug: 'ar-ganesh-thube',
        designation: 'Co-Founder & Principal Architect',
        roleCategory: 'architect',
        specialisation: 'Structural Coordination, Site Execution & Turnkey Delivery',
        experienceYears: 'Co-Founder (Est. 2020)',
        bio: 'Co-founder overseeing technical working drawings, construction methodology, and disciplined on-site execution across Pune and Parner projects.',
        isFounder: true,
        isPublic: true,
        displayOrder: 2,
        isActive: true,
      },
      {
        name: 'Ar. Darshan Jadhav',
        slug: 'ar-darshan-jadhav',
        designation: 'Co-Founder & Interior Architecture Lead',
        roleCategory: 'interior_designer',
        specialisation: 'Turnkey Interiors, 3D Visualisation & Material Curation',
        experienceYears: 'Co-Founder (Est. 2020)',
        bio: 'Co-founder directing interior architecture, material curation, custom furniture systems, and turnkey lifestyle environments.',
        isFounder: true,
        isPublic: true,
        displayOrder: 3,
        isActive: true,
      },
    ]);
  } else {
    teamDocs = await TeamMember.find().lean();
  }

  // 6. Ecosystem: Workers, Suppliers, Manufacturers (Sample structure clearly marked)
  if ((await Worker.countDocuments()) === 0) {
    await Worker.insertMany([
      {
        name: 'Precision Joinery & Carpentry Crew (Sample Team)',
        category: 'carpenter',
        relationshipType: 'contractor',
        specialisation: 'Architectural woodwork, veneer paneling, bespoke wardrobes & site joinery',
        skills: ['Flush Doors', 'Fluted Paneling', 'Modular Assembly', 'Veneer Pressing'],
        description:
          'Dedicated site carpentry team integrated with Northway interior designers for tight-tolerance millwork.',
        city: 'Pune',
        internalContact: { phone: '+91-90000-00001 (Internal Only)', rateNote: 'Contracted per sq.ft' },
        isPublic: true,
        isActive: true,
      },
      {
        name: 'MEP & Architectural Lighting Execution Team (Sample Team)',
        category: 'electrician',
        relationshipType: 'contractor',
        specialisation: 'Concealed architectural lighting, home automation & DB planning',
        skills: ['Cove & Profile Lighting', 'Smart Switches', '3-Phase Distribution'],
        description:
          'Licensed electrical and automation execution crew working directly from Northway lighting schedules.',
        city: 'Pune',
        internalContact: { phone: '+91-90000-00002 (Internal Only)' },
        isPublic: true,
        isActive: true,
      },
      {
        name: 'Civil, Masonry & Stone Craft Crew (Sample Team)',
        category: 'civil_worker',
        relationshipType: 'contractor',
        specialisation: 'RCC framing, Italian marble laying, waterproofing & architectural plaster',
        skills: ['RCC Formwork', 'Large-Format Tile Laying', 'Natural Stone Cladding'],
        description:
          'Experienced civil and stone installation specialists supporting residential bungalows and commercial builds.',
        city: 'Pune & Parner',
        internalContact: { phone: '+91-90000-00003 (Internal Only)' },
        isPublic: true,
        isActive: true,
      },
      {
        name: 'Architectural Surfaces & Paint Finishers (Sample Team)',
        category: 'painter',
        relationshipType: 'contractor',
        specialisation: 'Lime plaster, PU polish, textured mineral walls & matte interior finishes',
        skills: ['PU Wood Polish', 'Lime Wash', 'Duco Finish', 'Airless Spray'],
        description:
          'Specialist finishing artisans ensuring consistent matte textures and wood polish quality.',
        city: 'Pune',
        internalContact: { phone: '+91-90000-00004 (Internal Only)' },
        isPublic: true,
        isActive: true,
      },
    ]);
  }

  let supplierDocs = [];
  if ((await Supplier.countDocuments()) === 0) {
    supplierDocs = await Supplier.insertMany([
      {
        name: 'Deccan Stone & Surface Gallery (Sample Partner)',
        slug: 'deccan-stone-surface-gallery',
        category: 'Marble, Stone & Flooring',
        relationshipType: 'supplier',
        materialsSupplied: ['Travertine', 'Statuario Quartz', 'Large-Format Porcelain', 'Kota & Basalt'],
        brands: ['Curated Natural Stone', 'Architectural Porcelain'],
        location: 'Pune, Maharashtra',
        description:
          'Verified stone and tile supply partner providing architectural-grade slabs and custom edge profiling.',
        internalContact: {
          contactPerson: 'Internal Trade Desk',
          phone: '+91-90000-10001 (Internal Only)',
          notes: 'Trade pricing confidential',
        },
        isPublic: true,
        isActive: true,
      },
      {
        name: 'Sahyadri Timber & Architectural Hardware (Sample Partner)',
        slug: 'sahyadri-timber-hardware',
        category: 'Timber, Veneers & Hardware',
        relationshipType: 'supplier',
        materialsSupplied: ['Teak Veneers', 'BWP Marine Plywood', 'Fluted Panels', 'Soft-Close Hardware'],
        brands: ['Architectural Veneer Studio', 'European Hardware Systems'],
        location: 'Pune, Maharashtra',
        description:
          'Sourcing partner for moisture-resistant structural plywood, natural wood veneers, and concealed hinges.',
        internalContact: {
          contactPerson: 'Internal Trade Desk',
          phone: '+91-90000-10002 (Internal Only)',
        },
        isPublic: true,
        isActive: true,
      },
    ]);
  } else {
    supplierDocs = await Supplier.find().lean();
  }

  let manufacturerDocs = [];
  if ((await Manufacturer.countDocuments()) === 0) {
    manufacturerDocs = await Manufacturer.insertMany([
      {
        name: 'Northway Precision Modular Studio (Sample Maker)',
        slug: 'northway-precision-modular-studio',
        category: 'modular_kitchens',
        relationshipType: 'manufacturer',
        products: ['Modular Kitchens', 'Floor-to-Ceiling Wardrobes', 'Vanity Units', 'TV Consoles'],
        location: 'Pune, Maharashtra',
        description:
          'Factory-finished CNC cutting and edge-banded modular cabinetry manufactured directly from studio 3D models.',
        internalContact: {
          contactPerson: 'Factory Production Lead',
          phone: '+91-90000-20001 (Internal Only)',
        },
        isPublic: true,
        isActive: true,
      },
      {
        name: 'Studio Metal & Bespoke Furniture Workshop (Sample Maker)',
        slug: 'studio-metal-bespoke-furniture',
        category: 'custom_furniture',
        relationshipType: 'external_partner',
        products: ['Custom Sofas', 'Dining Tables', 'MS & Brass Partitions', 'Architectural Pergolas'],
        location: 'Pune, Maharashtra',
        description:
          'Custom furniture and architectural metal fabrication unit delivering bespoke pieces tailored to project proportions.',
        internalContact: {
          contactPerson: 'Workshop Lead',
          phone: '+91-90000-20002 (Internal Only)',
        },
        isPublic: true,
        isActive: true,
      },
    ]);
  } else {
    manufacturerDocs = await Manufacturer.find().lean();
  }

  // 7. Material Categories & Sample Materials
  let catDocs = [];
  if ((await MaterialCategory.countDocuments()) === 0) {
    catDocs = await MaterialCategory.insertMany([
      { name: 'Tiles & Natural Stone', slug: 'tiles-stone', description: 'Travertine, marble, basalt, and large-format porcelain slabs.', displayOrder: 1 },
      { name: 'Wood & Veneers', slug: 'wood-veneers', description: 'Natural teak, walnut veneers, fluted timber panels, and engineered wood.', displayOrder: 2 },
      { name: 'Kitchen Materials', slug: 'kitchen-materials', description: 'Honed quartz countertops, matte acrylics, and BWP carcass systems.', displayOrder: 3 },
      { name: 'Paints & Wall Finishes', slug: 'paints-finishes', description: 'Lime wash, micro-cement, and architectural matte coatings.', displayOrder: 4 },
      { name: 'Lighting & Hardware', slug: 'lighting-hardware', description: 'Warm LED architectural profiles, brass handles, and concealed hinges.', displayOrder: 5 },
    ]);
  } else {
    catDocs = await MaterialCategory.find().lean();
  }

  let materialDocs = [];
  if ((await Material.countDocuments()) === 0) {
    materialDocs = await Material.insertMany([
      {
        name: 'Honed Roman Travertine Slab (Sample Specification)',
        slug: 'honed-roman-travertine-slab',
        category: catDocs[0]._id,
        brand: 'Curated Natural Stone',
        supplier: supplierDocs[0]?._id,
        images: [{ url: '/samples/material-travertine.jpg', alt: 'Honed Roman Travertine stone slab sample' }],
        description:
          'Warm ivory natural travertine with subtle linear veining, selected for main living spaces and double-height foyers.',
        colour: 'Warm Ivory / Sand',
        finish: 'Matte Honed',
        specifications: { Thickness: '18 mm', Application: 'Living Floor & Feature Walls', SlipResistance: 'R10' },
        availabilityStatus: 'available',
        isPublic: true,
        isFeatured: true,
        isSampleContent: true,
      },
      {
        name: 'Fluted Smoked Walnut Veneer Panel (Sample Specification)',
        slug: 'fluted-smoked-walnut-veneer',
        category: catDocs[1]._id,
        brand: 'Architectural Veneer Studio',
        supplier: supplierDocs[1]?._id,
        manufacturer: manufacturerDocs[0]?._id,
        images: [{ url: '/samples/material-walnut.jpg', alt: 'Fluted smoked walnut veneer panel sample' }],
        description:
          'Precision-grooved walnut veneer mounted on BWP marine ply, finished with natural matte PU coating.',
        colour: 'Smoked Walnut',
        finish: 'Open-Grain Matte PU',
        specifications: { Core: '18 mm BWP Marine Ply', Finish: 'Low-VOC Matte PU', Width: '1220 mm' },
        availabilityStatus: 'made_to_order',
        isPublic: true,
        isFeatured: true,
        isSampleContent: true,
      },
      {
        name: 'Terracotta Mineral Lime Plaster (Sample Specification)',
        slug: 'terracotta-mineral-lime-plaster',
        category: catDocs[3]._id,
        brand: 'Mineral Surfaces',
        supplier: supplierDocs[0]?._id,
        images: [{ url: '/samples/material-terracotta-plaster.jpg', alt: 'Hand-troweled terracotta mineral lime plaster sample' }],
        description:
          'Breathable mineral lime plaster offering tactile depth and warm earthy undertones for accent walls and exterior sheltered soffits.',
        colour: 'Muted Terracotta / Earth',
        finish: 'Hand-Troweled Velvet Matte',
        specifications: { Breathability: 'High Vapour Permeability', Application: 'Interior & Sheltered Exterior' },
        availabilityStatus: 'available',
        isPublic: true,
        isFeatured: false,
        isSampleContent: true,
      },
      {
        name: 'Honed Pietra Quartz Countertop (Sample Specification)',
        slug: 'honed-pietra-quartz-countertop',
        category: catDocs[2]._id,
        brand: 'Studio Quartz Collection',
        manufacturer: manufacturerDocs[0]?._id,
        images: [{ url: '/samples/material-pietra-quartz.jpg', alt: 'Honed Pietra quartz countertop slab sample' }],
        description:
          'Non-porous engineered quartz island surface designed for heavy Indian culinary use with refined architectural veining.',
        colour: 'Warm Chalk & Taupe Vein',
        finish: 'Satin Honed',
        specifications: { Thickness: '20 mm', StainResistance: 'High (Non-Porous)', Application: 'Kitchen Islands & Vanities' },
        availabilityStatus: 'available',
        isPublic: true,
        isFeatured: true,
        isSampleContent: true,
      },
      {
        name: 'Architectural Linear Brass Profile (Sample Specification)',
        slug: 'architectural-linear-brass-profile',
        category: catDocs[4]._id,
        brand: 'Studio Illumination Systems',
        manufacturer: manufacturerDocs[1]?._id,
        images: [{ url: '/samples/material-brass-lighting.jpg', alt: 'Brushed architectural brass linear LED lighting profile' }],
        description:
          'Extruded brushed brass linear suspension and architectural cove lighting profile engineered for warm 2700K glare-free residential illumination.',
        colour: 'Brushed Champagne Brass',
        finish: 'Hairline Satin Brass',
        specifications: { ColorTemp: '2700K Warm White', CRI: '95+', Dimming: 'DALI / Triac' },
        availabilityStatus: 'made_to_order',
        isPublic: true,
        isFeatured: true,
        isSampleContent: true,
      },
    ]);
  } else {
    materialDocs = await Material.find().lean();
  }

  // 8. Projects (Verified Northway project names + clearly marked sample descriptions/visuals)
  const serviceDocs = await Service.find().lean();
  const workerDocs = await Worker.find().lean();
  let projectDocs = [];

  if ((await Project.countDocuments()) === 0) {
    projectDocs = await Project.insertMany([
      {
        title: 'Zaware Bungalow',
        slug: 'zaware-bungalow',
        category: 'architecture',
        typology: 'residential',
        location: 'Pune, Maharashtra',
        status: 'completed',
        completionYear: '2024',
        areaSqFt: '4,200 sq.ft (Sample Placeholder)',
        coverImage: {
          url: '/samples/hero-villa.jpg',
          alt: 'Zaware Bungalow — Sample architectural visualisation',
        },
        gallery: [
          { url: '/samples/hero-villa.jpg', alt: 'Exterior twilight view (sample visual)', caption: 'Cantilevered concrete and warm timber soffits (sample visual)' },
          { url: '/samples/interior-living.jpg', alt: 'Living room interior (sample visual)', caption: 'Double-height travertine living volume (sample visual)' },
        ],
        summary:
          'Independent contemporary bungalow balancing cantilevered architectural massing, natural cross-ventilation, and warm courtyard living.',
        description:
          'Listed on Northway Architects’ portfolio, Zaware Bungalow exemplifies clean architectural proportions tailored for multi-generational residential living. Note: Photography and area figures shown here are sample placeholders ready for replacement in Admin.',
        designConcept:
          'Deep overhangs shade large east-north glazing while creating sheltered semi-open sit-outs connected to a tranquil water court.',
        challenges:
          'Managing western solar heat gain while keeping the social living core bright and visually open.',
        executionApproach:
          'Integrated architectural design, structural RCC coordination, custom woodwork, and stone masonry under Northway’s unified supervision.',
        services: serviceDocs.map((s) => s._id),
        teamMembers: teamDocs.map((t) => t._id),
        workers: workerDocs.map((w) => w._id),
        suppliers: supplierDocs.map((s) => s._id),
        manufacturers: manufacturerDocs.map((m) => m._id),
        materials: materialDocs.slice(0, 3).map((m) => m._id),
        isFeatured: true,
        isPublished: true,
        isSampleContent: true,
        displayOrder: 1,
      },
      {
        title: 'Walunj Bungalow — Turnkey Residence',
        slug: 'walunj-bungalow',
        category: 'interior_design',
        typology: 'residential',
        location: 'Pune Region, Maharashtra',
        status: 'completed',
        completionYear: '2024',
        areaSqFt: '3,600 sq.ft (Sample Placeholder)',
        coverImage: {
          url: '/samples/interior-living.jpg',
          alt: 'Walunj Bungalow living space — Sample visual',
        },
        gallery: [
          { url: '/samples/interior-living.jpg', alt: 'Warm ivory living interior (sample)', caption: 'Travertine and fluted walnut living room (sample visual)' },
          { url: '/samples/eghe-residence-after.jpg', alt: 'Turnkey suite joinery (sample)', caption: 'Bespoke floor-to-ceiling modular joinery & lighting (sample visual)' },
        ],
        summary:
          'A calm, tactile residential interior crafted with natural travertine, fluted walnut joinery, and factory-finished modular systems.',
        description:
          'Referenced in Northway’s residential bungalow portfolio, this turnkey interior showcases seamless coordination between interior designers, material suppliers, and modular manufacturers. Sample placeholder imagery and specs can be updated directly from the Admin dashboard.',
        designConcept:
          'Monochromatic warm ivory plaster paired with smoked walnut accents and concealed architectural cove lighting.',
        challenges:
          'Executing seamless flush-wall storage and monolithic stone flooring within a tight handover schedule.',
        executionApproach:
          'Turnkey interior execution with material sourcing, CNC factory joinery, and dedicated site carpenters.',
        services: serviceDocs.filter((s) => s.category !== 'construction').map((s) => s._id),
        teamMembers: teamDocs.map((t) => t._id),
        workers: workerDocs.slice(0, 2).map((w) => w._id),
        suppliers: supplierDocs.map((s) => s._id),
        manufacturers: manufacturerDocs.map((m) => m._id),
        materials: materialDocs.map((m) => m._id),
        isFeatured: true,
        isPublished: true,
        isSampleContent: true,
        displayOrder: 2,
      },
      {
        title: 'Lakudzode Mix-Used Development',
        slug: 'lakudzode-mix-used-project',
        category: 'construction',
        typology: 'mixed_use',
        location: 'Pune / Parner Corridor, Maharashtra',
        status: 'completed',
        completionYear: '2023',
        areaSqFt: '18,500 sq.ft (Sample Placeholder)',
        coverImage: {
          url: '/samples/commercial-facade.jpg',
          alt: 'Lakudzode Mixed-Use Facade — Sample visual',
        },
        gallery: [
          { url: '/samples/commercial-facade.jpg', alt: 'Commercial facade louvers (sample)', caption: 'Climate-responsive screen elevation (sample visual)' },
        ],
        summary:
          'Mixed-use commercial and residential structure combining retail frontage with shaded upper-level workspaces and residences.',
        description:
          'Featured in Northway’s commercial/mixed-use portfolio, this building integrates clean structural grids with solar-shading facade articulation. Sample visual and technical placeholders can be updated via Admin.',
        designConcept:
          'Vertical architectural fins break solar glare while establishing a disciplined urban rhythm along the street front.',
        challenges:
          'Separating retail public footfall from private upper-floor circulation on a compact urban plot.',
        executionApproach:
          'End-to-end architectural planning, structural engineering coordination, and staged site management.',
        services: serviceDocs.map((s) => s._id),
        teamMembers: teamDocs.slice(0, 2).map((t) => t._id),
        suppliers: supplierDocs.slice(0, 1).map((s) => s._id),
        materials: materialDocs.slice(0, 2).map((m) => m._id),
        isFeatured: true,
        isPublished: true,
        isSampleContent: true,
        displayOrder: 3,
      },
      {
        title: 'PMRDA Sanctioned Row Housing — Uruli Kanchan',
        slug: 'pmrda-row-housing-uruli-kanchan',
        category: 'turnkey',
        typology: 'housing',
        location: 'Uruli Kanchan, Pune',
        status: 'ongoing',
        completionYear: '2025',
        areaSqFt: 'Master Planned Cluster (Sample Placeholder)',
        coverImage: {
          url: '/samples/row-housing-after.jpg',
          alt: 'Uruli Kanchan Row Housing — Sample street elevation visual',
        },
        gallery: [
          { url: '/samples/row-housing-after.jpg', alt: 'Cluster elevation concept (sample)', caption: 'Staggered row housing elevation with stone plinths (sample visual)' },
          { url: '/samples/courtyard-bungalow-after.jpg', alt: 'Model interior dining & courtyard (sample)', caption: 'Turnkey model residence courtyard dining (sample visual)' },
        ],
        summary:
          'Group housing cluster designed for daylight, privacy, and cost-disciplined turnkey construction.',
        description:
          'Referenced on Northway’s official project portfolio, this PMRDA-sanctioned row housing development integrates efficient modular planning with durable finishes. Sample imagery and placeholder details are provided for admin replacement.',
        designConcept:
          'Staggered front setbacks create intimate arrival courts and natural breeze corridors between units.',
        challenges:
          'Maintaining architectural individuality across repeated housing modules while optimising construction cost.',
        executionApproach:
          'Standardized structural bays paired with integrated supplier procurement and batch-manufactured modular interiors.',
        services: serviceDocs.map((s) => s._id),
        teamMembers: teamDocs.map((t) => t._id),
        manufacturers: manufacturerDocs.map((m) => m._id),
        materials: materialDocs.slice(1, 4).map((m) => m._id),
        isFeatured: true,
        isPublished: true,
        isSampleContent: true,
        displayOrder: 4,
      },
    ]);
  } else {
    projectDocs = await Project.find().lean();
  }

  // 9. Success Stories (6 Sample Case Studies referencing real Northway portfolio names)
  const sampleStories = [
    {
      title: 'Walunj Residence — Bare RCC Shell to Turnkey Minimalist Home (Sample Case Study)',
      slug: 'bare-rcc-shell-to-turnkey-residence',
      project: projectDocs[1]?._id,
      clientName: 'Mr. Walunj Residence (Sample Case Study)',
      location: 'Pune Region, Maharashtra',
      category: 'Turnkey Interior Transformation',
      initialRequirements:
        'Transform a raw unfinished RCC residence into a serene, clutter-free home with concealed storage, acoustic comfort, and warm natural materials under one contract.',
      challenges:
        'Exposed structural beams reduced clear ceiling height in the living-dining zone, and fragmented contractor coordination risked timeline delays.',
      designSolution:
        'Designed stepped perimeter cove ceilings that celebrate the central volume, integrated flush walnut paneling to conceal storage, and used continuous honed travertine flooring to expand visual depth.',
      executionStrategy:
        'Northway deployed our single-roof ecosystem: CNC modular cabinetry from our manufacturing partner, direct stone supply, licensed electrical/cove teams, and daily architect supervision.',
      beforeImages: [
        {
          url: '/samples/interior-living-before.jpg',
          alt: 'Unfinished bare concrete and brick interior shell before transformation (sample)',
          caption: 'Initial site condition — raw masonry & exposed RCC framing (Sample)',
        },
      ],
      afterImages: [
        {
          url: '/samples/interior-living.jpg',
          alt: 'Completed warm minimalist residential interior (sample)',
          caption: 'Final turnkey handover — travertine flooring, fluted walnut & cove lighting (Sample)',
        },
      ],
      materialsUsed: materialDocs.map((m) => m._id),
      teamInvolved: teamDocs.map((t) => t._id),
      finalOutcome:
        'Delivered as a ready-to-move-in turnkey residence with cohesive lighting, zero visible wiring, and seamless alignment between 3D renders and built reality.',
      clientTestimonial: {
        quote:
          'Sample placeholder testimonial — Replace with verified client feedback in the Admin Dashboard once approved for publication.',
        author: 'Sample Client Placeholder',
        designation: 'Homeowner, Pune',
      },
      isFeatured: true,
      isPublished: true,
      isSampleContent: true,
    },
    {
      title: 'Zaware Bungalow — Vastu-Aligned Contemporary Family Villa (Sample Case Study)',
      slug: 'zaware-bungalow-vastu-villa-transformation',
      project: projectDocs[0]?._id,
      clientName: 'Mr. Zaware Residence (Sample Case Study)',
      location: 'Pune, Maharashtra',
      category: 'Architecture & Turnkey Construction',
      initialRequirements:
        'Design and build a multi-generational independent bungalow with strict Vastu orientation, shaded sit-outs, and contemporary cantilevered elevations.',
      challenges:
        'Balancing deep solar overhangs and west-side heat protection with generous natural daylight across the ground and first floors.',
      designSolution:
        'Shifted service cores to the western edge, introduced warm teakwood-clad cantilevered slabs, and anchored the social living zone beside a shaded courtyard.',
      executionStrategy:
        'Unified architectural drawings, structural RCC supervision, natural stone cladding, and interior millwork under Northway’s integrated team.',
      beforeImages: [
        {
          url: '/samples/hero-villa-before.jpg',
          alt: 'Early structural stage before architectural finishing (sample)',
          caption: 'Early RCC & masonry stage during site execution (Sample)',
        },
      ],
      afterImages: [
        {
          url: '/samples/hero-villa.jpg',
          alt: 'Completed contemporary twilight bungalow exterior (sample)',
          caption: 'Completed cantilevered elevation & warm illuminated facade (Sample)',
        },
      ],
      materialsUsed: materialDocs.slice(0, 3).map((m) => m._id),
      teamInvolved: teamDocs.map((t) => t._id),
      finalOutcome:
        'A thermally comfortable, Vastu-aligned family residence uniting architectural character with durable low-maintenance finishes.',
      clientTestimonial: {
        quote:
          'Sample placeholder testimonial — Replace with verified client feedback from the Zaware Bungalow project in Admin.',
        author: 'Sample Client Placeholder',
        designation: 'Bungalow Client, Pune',
      },
      isFeatured: true,
      isPublished: true,
      isSampleContent: true,
    },
    {
      title: 'VG Thube Bungalow — Daylight & Courtyard Spatial Planning (Sample Case Study)',
      slug: 'vg-thube-bungalow-courtyard-home',
      clientName: 'Mr. VG Thube Residence (Sample Case Study)',
      location: 'Pune / Parner Region, Maharashtra',
      category: 'Residential Architecture & Interiors',
      initialRequirements:
        'Create an airy, dignified family home with warm timber accents, seamless living-dining flow, and custom modular kitchen storage.',
      challenges:
        'Maximising cross-ventilation and perceived spatial openness within a compact residential plot footprint.',
      designSolution:
        'Opened up internal partitions between living and dining, introduced vertical fluted walnut wall planes, and specified light-reflecting honed travertine flooring.',
      executionStrategy:
        'Coordinated 3D visualisation sign-off, direct stone procurement, and bespoke carpentry execution with Northway’s on-site crew.',
      beforeImages: [
        {
          url: '/samples/courtyard-bungalow-before.jpg',
          alt: 'Raw brick and RCC courtyard bungalow shell before finishing (sample)',
          caption: 'Pre-finishing RCC column, skylight well & masonry frame on site (Sample)',
        },
      ],
      afterImages: [
        {
          url: '/samples/courtyard-bungalow-after.jpg',
          alt: 'Completed courtyard bungalow dining & living pavilion with teak rafters (sample)',
          caption: 'Finished open-courtyard dining pavilion with travertine, teak & fluted walnut (Sample)',
        },
      ],
      materialsUsed: materialDocs.slice(0, 4).map((m) => m._id),
      teamInvolved: teamDocs.map((t) => t._id),
      finalOutcome:
        'Delivered an inviting, daylight-rich residential interior with cohesive material continuity from entry foyer to family kitchen.',
      clientTestimonial: {
        quote:
          'Sample placeholder testimonial — Replace with verified feedback from the VG Thube Bungalow project in Admin.',
        author: 'Sample Client Placeholder',
        designation: 'Residential Client',
      },
      isFeatured: false,
      isPublished: true,
      isSampleContent: true,
    },
    {
      title: 'Lakudzode Mix-Used Project — Climate-Responsive Urban Facade (Sample Case Study)',
      slug: 'lakudzode-mix-used-urban-transformation',
      project: projectDocs[2]?._id,
      clientName: 'Mr. Lakudzode Development (Sample Case Study)',
      location: 'Pune / Parner Corridor, Maharashtra',
      category: 'Commercial & Mixed-Use Architecture',
      initialRequirements:
        'Develop a high-visibility ground-floor retail frontage paired with shaded upper-level commercial offices and residential units.',
      challenges:
        'Controlling harsh western sun exposure on upper glazing while maintaining strong street presence and clear circulation separation.',
      designSolution:
        'Articulated the elevation with rhythmic terracotta vertical sun-shading louvers set between clean exposed concrete floor bands and a double-height retail plinth.',
      executionStrategy:
        'Staged civil structural execution, facade fabrication coordination, and MEP integration managed end-to-end by Northway.',
      beforeImages: [
        {
          url: '/samples/commercial-facade-before.jpg',
          alt: 'Raw concrete elevation prior to terracotta louver cladding (sample)',
          caption: 'Structural RCC framework before facade louver assembly (Sample)',
        },
      ],
      afterImages: [
        {
          url: '/samples/commercial-facade.jpg',
          alt: 'Completed mixed-use building with terracotta vertical louvers (sample)',
          caption: 'Completed golden-hour elevation with solar louvers & glazed retail front (Sample)',
        },
      ],
      materialsUsed: materialDocs.slice(2, 5).map((m) => m._id),
      teamInvolved: teamDocs.slice(0, 2).map((t) => t._id),
      finalOutcome:
        'Established a landmark contemporary commercial-residential facade reducing daytime glare while boosting ground-floor retail visibility.',
      clientTestimonial: {
        quote:
          'Sample placeholder testimonial — Replace with verified feedback from the Lakudzode Mix-used Project in Admin.',
        author: 'Sample Client Placeholder',
        designation: 'Mixed-Use Developer',
      },
      isFeatured: false,
      isPublished: true,
      isSampleContent: true,
    },
    {
      title: 'PMRDA Row Housing, Uruli Kanchan — Master Planning to Model Homes (Sample Case Study)',
      slug: 'uruli-kanchan-row-housing-cluster-delivery',
      project: projectDocs[3]?._id,
      clientName: 'Uruli Kanchan Housing Development (Sample Case Study)',
      location: 'Uruli Kanchan, Pune',
      category: 'Group Housing & Turnkey Planning',
      initialRequirements:
        'Deliver a PMRDA-sanctioned row housing layout balancing construction cost discipline, private arrival courts, and contemporary curb appeal.',
      challenges:
        'Avoiding repetitive box-like massing across row units while keeping structural grids standardized and economical.',
      designSolution:
        'Introduced staggered front setbacks, recessed balcony pockets, and unified stone-and-timber material palettes across the street elevation.',
      executionStrategy:
        'Standardized BOQ scheduling, batch material sourcing from approved suppliers, and factory-finished modular kitchens for model residences.',
      beforeImages: [
        {
          url: '/samples/row-housing-before.jpg',
          alt: 'Row housing structural RCC frames and bare brick infill during construction (sample)',
          caption: 'Row housing street cluster at raw RCC & brickwork stage (Sample)',
        },
      ],
      afterImages: [
        {
          url: '/samples/row-housing-after.jpg',
          alt: 'Completed staggered row housing street elevation with recessed balconies & warm lighting (sample)',
          caption: 'Completed contemporary row housing elevation with stone plinths & teak soffits (Sample)',
        },
      ],
      materialsUsed: materialDocs.slice(0, 3).map((m) => m._id),
      teamInvolved: teamDocs.map((t) => t._id),
      finalOutcome:
        'Achieved streamlined municipal sanctioning and repeatable, high-quality turnkey execution across the housing cluster.',
      clientTestimonial: {
        quote:
          'Sample placeholder testimonial — Replace with verified project outcome notes in Admin.',
        author: 'Sample Client Placeholder',
        designation: 'Housing Partner, Pune',
      },
      isFeatured: false,
      isPublished: true,
      isSampleContent: true,
    },
    {
      title: 'Eghe Mix-Used Residence & Interiors — Compact Space Optimization (Sample Case Study)',
      slug: 'eghe-mix-used-spatial-optimization',
      clientName: 'Mr. Eghe Project (Sample Case Study)',
      location: 'Pune District, Maharashtra',
      category: 'Architecture & Interior Execution',
      initialRequirements:
        'Integrate commercial utility below with a calm, low-maintenance family residence above, featuring bespoke storage and architectural lighting.',
      challenges:
        'Accommodating acoustic privacy and crisp daylighting above an active ground-floor commercial frontage.',
      designSolution:
        'Used layered mineral plaster finishes, warm 2700K linear LED cove illumination, and floor-to-ceiling modular wardrobes manufactured to exact site dimensions.',
      executionStrategy:
        'Coordinated Northway’s lighting, carpentry, and plastering crews under a single schedule for predictable handover.',
      beforeImages: [
        {
          url: '/samples/eghe-residence-before.jpg',
          alt: 'Raw brick and concrete upper-level residential room before interior fit-out (sample)',
          caption: 'Upper-level raw brick & RCC beam shell before fit-out (Sample)',
        },
      ],
      afterImages: [
        {
          url: '/samples/eghe-residence-after.jpg',
          alt: 'Completed compact upper-level bedroom sanctuary with modular wardrobe & LED cove (sample)',
          caption: 'Completed upper residence suite with floor-to-ceiling wardrobe & cove lighting (Sample)',
        },
      ],
      materialsUsed: materialDocs.slice(1, 5).map((m) => m._id),
      teamInvolved: teamDocs.map((t) => t._id),
      finalOutcome:
        'Delivered a quiet, refined upper-level living sanctuary paired with functional commercial spaces below.',
      clientTestimonial: {
        quote:
          'Sample placeholder testimonial — Replace with verified feedback from the Eghe Mix-used Project in Admin.',
        author: 'Sample Client Placeholder',
        designation: 'Project Client',
      },
      isFeatured: false,
      isPublished: true,
      isSampleContent: true,
    },
  ];

  for (const story of sampleStories) {
    const exists = await SuccessStory.findOne({ slug: story.slug }).select('_id').lean();
    if (!exists) {
      await SuccessStory.create(story);
    }
  }

  // 10. Testimonials (Clearly marked sample placeholders until verified)
  if ((await Testimonial.countDocuments()) === 0) {
    await Testimonial.insertMany([
      {
        clientName: 'Sample Client — Bungalow Residence',
        designationOrLocation: 'Pune (Placeholder for Verified Testimonial)',
        quote:
          'Having architecture, material selection, custom furniture makers, and site execution under Northway’s single team made the entire build remarkably transparent and stress-free.',
        rating: 5,
        project: projectDocs[0]?._id,
        isApproved: true,
        isFeatured: true,
        isSampleContent: true,
      },
      {
        clientName: 'Sample Client — Turnkey Interiors',
        designationOrLocation: 'Shivajinagar, Pune (Placeholder for Verified Testimonial)',
        quote:
          'From the initial 3D concepts to the final modular kitchen and lighting handover, Northway maintained impressive attention to detail and schedule discipline.',
        rating: 5,
        project: projectDocs[1]?._id,
        isApproved: true,
        isFeatured: true,
        isSampleContent: true,
      },
    ]);
  }

  // 11. Media Library entries for seeded samples
  if ((await Media.countDocuments()) === 0) {
    await Media.insertMany([
      { title: 'Sample Bungalow Twilight Exterior', url: '/samples/hero-villa.jpg', storageProvider: 'local', resourceType: 'image', category: 'project', altText: 'Contemporary Indian bungalow exterior sample' },
      { title: 'Sample Minimalist Living Interior', url: '/samples/interior-living.jpg', storageProvider: 'local', resourceType: 'image', category: 'interior', altText: 'Warm ivory and walnut living room sample' },
      { title: 'Sample Mixed-Use Commercial Facade', url: '/samples/commercial-facade.jpg', storageProvider: 'local', resourceType: 'image', category: 'project', altText: 'Contemporary commercial architecture facade sample' },
      { title: 'Sample Turnkey Modular Kitchen', url: '/samples/interior-living.jpg', storageProvider: 'local', resourceType: 'image', category: 'material', altText: 'Walnut and honed quartz kitchen sample' },
      { title: 'Sample Transformation Before', url: '/samples/story-before.svg', storageProvider: 'local', resourceType: 'image', category: 'success_story', altText: 'Raw concrete and brick interior before renovation' },
      { title: 'Sample Transformation After', url: '/samples/story-after.svg', storageProvider: 'local', resourceType: 'image', category: 'success_story', altText: 'Completed turnkey interior after renovation' },
    ]);
  }

  // 12. Sample Initial Enquiry so Dashboard CRM is immediately testable
  if ((await Enquiry.countDocuments()) === 0) {
    await Enquiry.create({
      fullName: 'Sample Lead — Rohan Deshmukh',
      phone: '+91 98220 00000',
      email: 'sample.lead@example.com',
      city: 'Pune',
      serviceInterested: 'Turnkey Interior',
      projectType: 'Residential Bungalow',
      approximateArea: '3,200 sq.ft',
      budgetRange: '₹45L – ₹65L',
      preferredContactMethod: 'WhatsApp',
      message:
        'Sample enquiry created by seed script to demonstrate the Enquiry CRM workflow, status pipeline, WhatsApp action, and client conversion.',
      status: 'NEW',
      source: 'seed_sample',
      activityHistory: [
        {
          action: 'ENQUIRY_SUBMITTED',
          details: 'Seeded sample enquiry for CRM testing',
          performedByName: 'Seed Script',
        },
      ],
    });
  }

  console.log('Database seeded successfully.');
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
