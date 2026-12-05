import WebsiteSettings from '../models/WebsiteSettings.js';
import Page from '../models/Page.js';
import Project from '../models/Project.js';
import Service from '../models/Service.js';
import SuccessStory from '../models/SuccessStory.js';
import Material from '../models/Material.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { logActivity } from '../services/activityLogService.js';

export const getPublicSettings = asyncHandler(async (_req, res) => {
  let settings = await WebsiteSettings.findOne({ singletonKey: 'primary' }).lean();
  if (!settings) {
    settings = await WebsiteSettings.create({ singletonKey: 'primary' });
  }
  res.json({ success: true, data: settings });
});

export const updateSettings = asyncHandler(async (req, res) => {
  const settings = await WebsiteSettings.findOneAndUpdate(
    { singletonKey: 'primary' },
    { ...req.body, singletonKey: 'primary' },
    { new: true, upsert: true, runValidators: true }
  );

  await logActivity({
    req,
    action: 'UPDATE',
    module: 'WebsiteSettings',
    targetId: settings._id,
    targetLabel: 'Global Website Settings & CMS',
  });

  res.json({ success: true, data: settings });
});

export const listPages = asyncHandler(async (req, res) => {
  const filter = req.user ? {} : { isPublished: true };
  const pages = await Page.find(filter).sort({ slug: 1 }).lean();
  res.json({ success: true, data: pages });
});

export const getPageBySlug = asyncHandler(async (req, res) => {
  const filter = { slug: req.params.slug };
  if (!req.user) filter.isPublished = true;
  const page = await Page.findOne(filter).lean();
  if (!page) throw new AppError('Page not found', 404);
  res.json({ success: true, data: page });
});

export const upsertPageBySlug = asyncHandler(async (req, res) => {
  const slug = req.params.slug.toLowerCase();
  const page = await Page.findOneAndUpdate(
    { slug },
    { ...req.body, slug },
    { new: true, upsert: true, runValidators: true }
  );

  await logActivity({
    req,
    action: 'UPSERT',
    module: 'Page',
    targetId: page._id,
    targetLabel: page.slug,
  });
  res.json({ success: true, data: page });
});

const getPublicBaseUrl = (req) => {
  const configured = (process.env.PUBLIC_SITE_URL || '').trim();
  if (configured) return configured.replace(/\/$/, '');
  const host = req?.get?.('host');
  if (host) {
    const proto = req.get('x-forwarded-proto') || req.protocol || 'https';
    return `${proto}://${host}`.replace(/\/$/, '');
  }
  return 'http://localhost:5173';
};

export const getSitemapXml = asyncHandler(async (req, res) => {
  const baseUrl = getPublicBaseUrl(req);
  const [projects, services, stories, materials] = await Promise.all([
    Project.find({ isPublished: true, isDeleted: { $ne: true } }).select('slug updatedAt').lean(),
    Service.find({ isPublished: true }).select('slug category updatedAt').lean(),
    SuccessStory.find({ isPublished: true }).select('slug updatedAt').lean(),
    Material.find({ isPublic: true }).select('slug updatedAt').lean(),
  ]);

  const staticPaths = [
    '',
    '/about',
    '/services',
    '/services/architecture',
    '/services/interior-design',
    '/services/construction',
    '/projects',
    '/success-stories',
    '/ecosystem',
    '/materials',
    '/contact',
    '/enquiry',
  ];

  const urls = [
    ...staticPaths.map((p) => ({ loc: `${baseUrl}${p}`, lastmod: new Date().toISOString() })),
    ...projects.map((p) => ({
      loc: `${baseUrl}/projects/${p.slug}`,
      lastmod: new Date(p.updatedAt).toISOString(),
    })),
    ...services.map((s) => ({
      loc: `${baseUrl}/services/${s.category}`,
      lastmod: new Date(s.updatedAt).toISOString(),
    })),
    ...stories.map((st) => ({
      loc: `${baseUrl}/success-stories/${st.slug}`,
      lastmod: new Date(st.updatedAt).toISOString(),
    })),
    ...materials.map((m) => ({
      loc: `${baseUrl}/materials/${m.slug}`,
      lastmod: new Date(m.updatedAt).toISOString(),
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
  </url>`
  )
  .join('\n')}
</urlset>`;

  res.setHeader('Content-Type', 'application/xml');
  res.send(xml);
});

export const getRobotsTxt = (req, res) => {
  const baseUrl = getPublicBaseUrl(req);
  res.setHeader('Content-Type', 'text/plain');
  res.send(`User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${baseUrl}/sitemap.xml\n`);
};
