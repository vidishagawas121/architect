import app from '../server/src/app.js';
import { configureCloudinary } from '../server/src/config/cloudinary.js';

configureCloudinary();

export default function handler(req, res) {
  try {
    return app(req, res);
  } catch (err) {
    console.error('[Vercel Root Handler Error]', err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          success: false,
          message: 'Server initialization error. Verify environment variables and database connectivity.',
        })
      );
    }
  }
}
