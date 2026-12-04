import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Enquiry from '../models/Enquiry.js';
import Project from '../models/Project.js';
import SuccessStory from '../models/SuccessStory.js';
import Worker from '../models/Worker.js';
import Supplier from '../models/Supplier.js';
import Manufacturer from '../models/Manufacturer.js';
import Material from '../models/Material.js';
import Testimonial from '../models/Testimonial.js';
import Media from '../models/Media.js';
import ActivityLog from '../models/ActivityLog.js';

const cleanSamples = async () => {
  await connectDB();

  const results = await Promise.all([
    Enquiry.deleteMany({ $or: [{ source: 'seed_sample' }, { email: 'verify@example.com' }] }),
    Project.deleteMany({
      $or: [{ isSampleContent: true }, { title: 'API Verification Test Pavilion' }],
    }),
    SuccessStory.deleteMany({ isSampleContent: true }),
    Worker.deleteMany({ name: /\(Sample Team\)/ }),
    Supplier.deleteMany({ name: /\(Sample Partner\)/ }),
    Manufacturer.deleteMany({ name: /\(Sample Maker\)/ }),
    Material.deleteMany({ isSampleContent: true }),
    Testimonial.deleteMany({ isSampleContent: true }),
    Media.deleteMany({ title: /^Sample / }),
    ActivityLog.deleteMany({
      targetLabel: /API Verification Test Pavilion|Verification Client/,
    }),
  ]);

  console.log('Removed dummy/sample/test records:', {
    enquiries: results[0].deletedCount,
    projects: results[1].deletedCount,
    stories: results[2].deletedCount,
    workers: results[3].deletedCount,
    suppliers: results[4].deletedCount,
    manufacturers: results[5].deletedCount,
    materials: results[6].deletedCount,
    testimonials: results[7].deletedCount,
    media: results[8].deletedCount,
    logs: results[9].deletedCount,
  });

  const remaining = {
    enquiries: await Enquiry.find().select('fullName email serviceInterested status').lean(),
    projects: await Project.countDocuments(),
    stories: await SuccessStory.countDocuments(),
    workers: await Worker.countDocuments(),
    suppliers: await Supplier.countDocuments(),
    manufacturers: await Manufacturer.countDocuments(),
    materials: await Material.countDocuments(),
    testimonials: await Testimonial.countDocuments(),
  };

  console.log('Live dynamic records remaining:', JSON.stringify(remaining, null, 2));
  await mongoose.disconnect();
};

cleanSamples().catch((err) => {
  console.error('Clean samples error:', err);
  process.exit(1);
});
