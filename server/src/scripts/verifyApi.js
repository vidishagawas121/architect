import dotenv from 'dotenv';
dotenv.config();

import assert from 'node:assert/strict';
import app from '../app.js';
import { connectDB } from '../config/db.js';
import mongoose from 'mongoose';

const runTests = async () => {
  await connectDB();
  const server = app.listen(0);
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  try {
    // 1. Health & SEO endpoints
    const health = await fetch(`${base}/api/health`).then((r) => r.json());
    assert.equal(health.success, true);

    const sitemap = await fetch(`${base}/sitemap.xml`);
    assert.equal(sitemap.status, 200);
    const sitemapText = await sitemap.text();
    assert.ok(sitemapText.includes('<urlset'));
    assert.ok(sitemapText.includes('/projects/zaware-bungalow'));

    const robots = await fetch(`${base}/robots.txt`);
    assert.equal(robots.status, 200);
    const robotsText = await robots.text();
    assert.ok(robotsText.includes('Disallow: /admin'));

    // 2. Public endpoints & privacy enforcement
    const projectsRes = await fetch(`${base}/api/projects`).then((r) => r.json());
    assert.equal(projectsRes.success, true);
    assert.ok(projectsRes.data.length >= 4);

    const ecoRes = await fetch(`${base}/api/ecosystem`).then((r) => r.json());
    assert.equal(ecoRes.success, true);
    assert.ok(ecoRes.data.team.length >= 3);
    assert.ok(ecoRes.data.workers.length >= 4);
    assert.ok(ecoRes.data.suppliers.length >= 2);
    assert.ok(ecoRes.data.manufacturers.length >= 2);
    // Ensure internalContact is NEVER exposed publicly
    ecoRes.data.workers.forEach((w) => assert.equal(w.internalContact, undefined));
    ecoRes.data.suppliers.forEach((s) => assert.equal(s.internalContact, undefined));
    ecoRes.data.manufacturers.forEach((m) => assert.equal(m.internalContact, undefined));

    const matRes = await fetch(`${base}/api/materials`).then((r) => r.json());
    assert.equal(matRes.success, true);
    assert.ok(matRes.data.length >= 4);

    // 3. Protected admin route rejects unauthenticated access
    const unauthDash = await fetch(`${base}/api/dashboard/stats`);
    assert.equal(unauthDash.status, 401);

    // 4. Admin login
    const loginRes = await fetch(`${base}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: process.env.SEED_ADMIN_EMAIL || 'admin@northwayarchitects.com',
        password: process.env.SEED_ADMIN_PASSWORD || 'NorthwayAdmin@2026',
      }),
    }).then((r) => r.json());
    assert.equal(loginRes.success, true);
    assert.ok(loginRes.token);
    const authHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${loginRes.token}`,
    };

    // 5. Dashboard live stats
    const statsRes = await fetch(`${base}/api/dashboard/stats`, { headers: authHeaders }).then((r) =>
      r.json()
    );
    assert.equal(statsRes.success, true);
    assert.ok(statsRes.data.counts.totalProjects >= 4);

    // 6. Project Create -> Update -> Delete lifecycle
    const createdProj = await fetch(`${base}/api/projects`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        title: 'API Verification Test Pavilion',
        category: 'architecture',
        typology: 'residential',
        location: 'Pune',
        summary: 'Automated verification test project.',
        isPublished: false,
      }),
    }).then((r) => r.json());
    assert.equal(createdProj.success, true);
    const projId = createdProj.data._id;

    const updatedProj = await fetch(`${base}/api/projects/${projId}`, {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({ location: 'Shivajinagar, Pune' }),
    }).then((r) => r.json());
    assert.equal(updatedProj.data.location, 'Shivajinagar, Pune');

    const deletedProj = await fetch(`${base}/api/projects/${projId}`, {
      method: 'DELETE',
      headers: authHeaders,
    }).then((r) => r.json());
    assert.equal(deletedProj.success, true);

    // 7. Public Enquiry Submission -> Admin Update -> CSV Export
    const uniqueMsg = `Test enquiry ${Date.now()}`;
    const enqSubmit = await fetch(`${base}/api/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Verification Client',
        phone: '+91 98220 11223',
        email: 'verify@example.com',
        city: 'Pune',
        serviceInterested: 'Architecture',
        projectType: 'Residential Bungalow',
        preferredContactMethod: 'Phone',
        message: uniqueMsg,
      }),
    }).then((r) => r.json());
    assert.equal(enqSubmit.success, true);

    const enqPatch = await fetch(`${base}/api/enquiries/${enqSubmit.data._id}`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ status: 'CONTACTED', note: 'Verified via automated check' }),
    }).then((r) => r.json());
    assert.equal(enqPatch.data.status, 'CONTACTED');

    const csvRes = await fetch(`${base}/api/enquiries/export/csv`, { headers: authHeaders });
    assert.equal(csvRes.status, 200);
    const csvText = await csvRes.text();
    assert.ok(csvText.includes('Verification Client'));

    // Clean up temporary test artifacts so database stays clean
    const { default: Project } = await import('../models/Project.js');
    const { default: Enquiry } = await import('../models/Enquiry.js');
    const { default: ActivityLog } = await import('../models/ActivityLog.js');
    await Project.deleteOne({ _id: projId });
    await Enquiry.deleteOne({ _id: enqSubmit.data._id });
    await ActivityLog.deleteMany({
      targetLabel: /API Verification Test Pavilion|Verification Client/,
    });

    console.log('ALL END-TO-END API VERIFICATION TESTS PASSED.');
  } finally {
    server.close();
    await mongoose.disconnect();
  }
};

runTests().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});
