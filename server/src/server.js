import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';
import { connectDB } from './config/db.js';
import { configureCloudinary } from './config/cloudinary.js';

const PORT = Number(process.env.PORT || 5000);

const start = async () => {
  try {
    await connectDB();
    const hasCloudinary = configureCloudinary();
    console.log(
      hasCloudinary
        ? 'Cloudinary media storage configured.'
        : 'Cloudinary not configured; using local /uploads fallback.'
    );

    app.listen(PORT, () => {
      console.log(`Northway API Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
};

start();
