# Deployment Guide (Vercel & PuTTY Linux VPS)

This repository is configured cleanly via environment variables so zero URLs, hosts, or credentials are hardcoded.

---

## Option A — Full-Stack Monorepo on Vercel (Single Project)

1. Import the repository root (`architect`) into **Vercel**.
2. Leave **Root Directory** empty (`.` — repo root uses `vercel.json` + `api/index.js`).
3. Add **Environment Variables** in Vercel Project Settings:
   - `NODE_ENV` = `production`
   - `MONGODB_URI` = your MongoDB Atlas connection string (`mongodb+srv://...`)
   - `JWT_SECRET` = long random secret (`32+` chars)
   - `PUBLIC_SITE_URL` = `https://your-project.vercel.app` (or your custom domain)
   - `CLIENT_URL` = `https://your-project.vercel.app` (comma-separated if you have multiple domains)
   - `ALLOW_VERCEL_PREVIEWS` = `true` (optional, allows `*.vercel.app` preview URLs)
   - `VITE_API_URL` = `/api` (or leave unset — production frontend automatically uses `/api`)
   - `VITE_WHATSAPP_NUMBER` = `918047680306`
   - **Media storage (recommended for Vercel):**
     - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
     *(Vercel serverless disk `/tmp` is ephemeral; configure Cloudinary for persistent uploads.)*
4. Redeploy. Verify `GET https://your-project.vercel.app/api/health`.

> **Why `(index):1 500` happened previously:**
> The repo previously had no `vercel.json` or serverless `api/index.js` entrypoint, `upload.js` attempted `fs.mkdirSync('/var/task/uploads')` on Vercel's read-only filesystem at import time, and `app.js` lacked `trust proxy` for `express-rate-limit`. All of those are now resolved.

---

## Option B — Split Vercel Deploy (Frontend on Vercel + Backend on Vercel or VPS)

### Frontend Vercel Project (`Root Directory = client`)
- Uses `client/vercel.json` for React Router SPA rewrites.
- Environment Variables:
  - `VITE_API_URL` = `https://your-backend-domain.com/api`
  - `VITE_SITE_URL` = `https://your-frontend-domain.vercel.app`
  - `VITE_WHATSAPP_NUMBER` = `918047680306`

### Backend Vercel Project (`Root Directory = server`)
- Uses `server/vercel.json` + `server/api/index.js`.
- Environment Variables:
  - `NODE_ENV` = `production`
  - `MONGODB_URI` = `mongodb+srv://...`
  - `JWT_SECRET` = `...`
  - `CLIENT_URL` = `https://your-frontend-domain.vercel.app`
  - `PUBLIC_SITE_URL` = `https://your-frontend-domain.vercel.app`
  - `COOKIE_SAME_SITE` = `none` (required only if frontend & backend are on different domains and using cookies)
  - `COOKIE_SECURE` = `true`

---

## Option C — Linux VPS Deployment via PuTTY (Ubuntu 22.04/24.04 + PM2 + Nginx)

1. Connect to your VPS via **PuTTY** (`ssh root@YOUR_VPS_IP`).
2. Install Node.js 20+, Nginx, Git, and PM2:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt-get install -y nodejs nginx git
   sudo npm install -g pm2
   ```
3. Clone repository and install dependencies:
   ```bash
   sudo mkdir -p /var/www/architect
   sudo chown -R $USER:$USER /var/www/architect
   git clone https://github.com/vidishagawas121/architect.git /var/www/architect
   cd /var/www/architect
   npm run install:all
   ```
4. Configure backend `.env`:
   ```bash
   cp server/.env.example server/.env
   nano server/.env
   ```
   Set at minimum:
   - `NODE_ENV=production`
   - `PORT=5000`
   - `HOST=127.0.0.1`
   - `MONGODB_URI=mongodb+srv://...`
   - `JWT_SECRET=<strong-64-char-secret>`
   - `CLIENT_URL=https://yourdomain.com` (or `http://YOUR_VPS_IP` before SSL)
   - `PUBLIC_SITE_URL=https://yourdomain.com` (or `http://YOUR_VPS_IP`)
   - `COOKIE_SECURE=false` *(temporarily ONLY if accessing over plain `http://YOUR_VPS_IP` without HTTPS; set `true` once Certbot SSL is active)*
5. Build frontend (`client/.env` optional when served by Nginx on same domain):
   ```bash
   cp client/.env.example client/.env
   nano client/.env   # Set VITE_API_URL=/api for same-domain Nginx proxy
   npm run build --prefix client
   ```
6. Start backend with PM2 and enable startup on reboot:
   ```bash
   cd /var/www/architect
   pm2 start ecosystem.config.cjs
   pm2 save
   pm2 startup
   ```
7. Configure Nginx:
   ```bash
   sudo cp /var/www/architect/deploy/nginx.northway.conf /etc/nginx/sites-available/northway
   sudo nano /etc/nginx/sites-available/northway   # Replace YOUR_DOMAIN_OR_IP
   sudo ln -s /etc/nginx/sites-available/northway /etc/nginx/sites-enabled/northway
   sudo rm -f /etc/nginx/sites-enabled/default
   sudo nginx -t && sudo systemctl reload nginx
   ```
8. Optional SSL with Certbot (after pointing DNS A-record to your VPS IP):
   ```bash
   sudo apt install -y certbot python3-certbot-nginx
   sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
   ```
   *(Then set `COOKIE_SECURE=true` and `PUBLIC_SITE_URL=https://yourdomain.com` in `server/.env` and run `pm2 restart northway-api --update-env`.)*
