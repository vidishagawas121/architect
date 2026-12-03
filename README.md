# Northway Architects & Interiors — Full-Stack MERN Platform

An integrated architecture, interior design, turnkey execution, and construction digital platform built with the **MERN** stack (**MongoDB, Express.js, React + TypeScript + Vite, Node.js**).

## Key Capabilities

### Public Editorial Website (`/`)
- **Homepage**: Full-screen architectural hero, studio introduction, asymmetrical featured projects grid, three-discipline expertise overview, dark cinematic *Everything Under One Roof* ecosystem showcase, interactive *Before & After* success story comparison, horizontal portfolio reel, 5-step process, verified/sample testimonials, and consultation CTAs.
- **About Studio (`/about`)**: Company story, vision, mission, philosophy, founders (Ar. Shriniket Shinde, Ar. Ganesh Thube, Ar. Darshan Jadhav), and team.
- **Services (`/services`, `/services/:category`)**: Architecture, Interior Design & Turnkey Execution, and Construction & Project Management.
- **Project Portfolio (`/projects`, `/projects/:slug`)**: Category, typology, location, and search filters; rich project dossiers with galleries, video walkthroughs, linked materials, team, and publicly approved suppliers/manufacturers.
- **Success Stories (`/success-stories`, `/success-stories/:slug`)**: Interactive before/after comparison slider and full case study narratives.
- **Integrated Ecosystem (`/ecosystem`)**: Architects & designers, skilled execution crews, material providers, and manufacturers (strictly hiding private internal contacts).
- **Material Library (`/materials`, `/materials/:slug`)**: Filterable material catalog linked to suppliers, manufacturers, and completed projects.
- **Consultation & Enquiry (`/contact`, `/enquiry`)**: Validated enquiry form with file attachments, duplicate submission guard, rate limiting, and contextual WhatsApp actions.
- **Careers (`/careers`)**: Open roles managed from CMS + application submission with CV/portfolio upload.

### Private Admin Dashboard (`/admin`)
- **Role-Based Access Control (RBAC)**: `super_admin`, `admin`, `project_manager`, `enquiry_manager`, `content_manager`, `staff`.
- **Dashboard Overview**: Live MongoDB statistics, recent enquiries, and audit activity logs.
- **CRM & Enquiry Management**: 8-stage lead pipeline (`NEW` → `WON` / `LOST`), staff assignment, internal notes, follow-up reminders, WhatsApp/Email/Call quick actions, CSV export, and **one-click Convert to Client & Draft Project**.
- **Full Content Modules**: Projects, Services, Success Stories, Clients, Team, Workers, Suppliers, Manufacturers, Material Library, Testimonials, Careers (with CSV export), Media Library (Cloudinary + local fallback), Dynamic CMS/SEO Settings, and Users & Audit Logs.

---

## Project Structure

```
northway/
├── client/                 # React + Vite + TypeScript + Tailwind CSS
│   ├── public/samples/     # Sample architectural SVG visuals (replaceable in Admin)
│   └── src/
│       ├── admin/          # Protected Admin CRM/CMS dashboard modules
│       ├── components/     # Layout, Navbar, Footer, BeforeAfterSlider, EnquiryForm
│       ├── context/        # AuthContext & SettingsContext
│       ├── pages/          # Public editorial pages
│       ├── services/       # Axios API client & asset URL resolver
│       └── types/          # TypeScript interfaces
├── server/                 # Node.js + Express + Mongoose REST API
│   └── src/
│       ├── config/         # MongoDB & Cloudinary configuration
│       ├── controllers/    # Modular route controllers + CRUD factory
│       ├── middleware/     # JWT auth, RBAC, Zod validation, Multer, sanitizer
│       ├── models/         # 18 Mongoose schemas
│       ├── routes/         # Public & protected REST API routes
│       ├── scripts/        # Database seed script (npm run seed)
│       ├── services/       # Email (Nodemailer), WhatsApp, Media, ActivityLog
│       └── validators/     # Zod request schemas
├── DEVELOPMENT_PROGRESS.md
└── README.md
```

---

## Installation & Local Setup

### 1. Prerequisites
- **Node.js** v18+ (tested with Node v24)
- **MongoDB** 6+ running locally (`mongodb://127.0.0.1:27017`) or MongoDB Atlas URI

### 2. Environment Variables
Copy the example environment files and configure your values:
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```
Key variables in `server/.env`:
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Strong random secret (32+ characters)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: Optional in local dev (falls back to `server/uploads/` if empty; recommended for production)
- `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`: Optional Nodemailer SMTP settings (enquiries always persist to MongoDB even if SMTP is not configured)
- `WHATSAPP_API_ENABLED`, `WHATSAPP_API_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`: Optional official WhatsApp Business Platform API credentials (click-to-chat works out of the box via `WHATSAPP_DEFAULT_BUSINESS_NUMBER`)

### 3. Install Dependencies
```bash
cd server && npm install
cd ../client && npm install
```

### 4. Seed Initial Data & Super Admin
```bash
cd server
npm run seed
```
Default seeded Super Admin (configurable via `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` in `server/.env`):
- **Login URL**: `http://localhost:5173/admin/login`
- **Email**: `admin@northwayarchitects.com` (or your configured `SEED_ADMIN_EMAIL`)
- **Password**: Change immediately after first login or set `SEED_ADMIN_PASSWORD` before seeding.

### 5. Run Development Servers
In two terminals:
```bash
# Terminal 1 — Backend API (http://localhost:5000)
cd server
npm run dev

# Terminal 2 — Frontend Vite App (http://localhost:5173)
cd client
npm run dev
```

---

## Production Build & Deployment Notes

1. **Build Frontend**:
   ```bash
   cd client
   npm run build
   ```
   Outputs static assets to `client/dist/`.
2. **Environment & Security**:
   - Set `NODE_ENV=production`, a strong `JWT_SECRET`, and exact `CLIENT_URL` / `PUBLIC_SITE_URL` origins.
   - Configure Cloudinary credentials so uploaded images/videos are stored persistently outside ephemeral container disks.
   - Configure automated daily MongoDB backups (`mongodump` or MongoDB Atlas automated snapshots).
3. **SEO Endpoints**:
   - Dynamic XML sitemap: `GET /sitemap.xml`
   - Robots directives: `GET /robots.txt`
