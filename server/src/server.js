import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import app from './app.js';
import { connectDB } from './config/db.js';
import { configureCloudinary } from './config/cloudinary.js';

const PORT = Number(process.env.PORT || 5000);
const HOST = process.env.HOST || '0.0.0.0';

const start = async () => {
  try {
    if (!process.env.JWT_SECRET && process.env.NODE_ENV === 'production') {
      throw new Error('JWT_SECRET environment variable is required in production.');
    }

    await connectDB();
    const hasCloudinary = configureCloudinary();
    console.log(
      hasCloudinary
        ? 'Cloudinary media storage configured.'
        : 'Cloudinary not configured; using persistent MongoDB GridFS media storage.'
    );

    const server = app.listen(PORT, HOST, () => {
      console.log(`Northway API Server running on http://${HOST}:${PORT}`);
    });

    const shutdown = async (signal) => {
      console.log(`${signal} received. Shutting down Northway API Server gracefully...`);
      server.close(async () => {
        try {
          await mongoose.connection.close();
        } catch {
          // Ignore close error on exit
        }
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
};

start();
