import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SettingsProvider } from './context/SettingsContext';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServicesPage } from './pages/ServicesPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { SuccessStoriesPage, SuccessStoryDetailPage } from './pages/SuccessStoriesPage';
import { EcosystemPage } from './pages/EcosystemPage';
import { MaterialsPage, MaterialDetailPage } from './pages/MaterialsPage';
import { ContactPage } from './pages/ContactPage';
import { CareersPage } from './pages/CareersPage';

const AdminLayout = lazy(() => import('./admin/AdminLayout').then((m) => ({ default: m.AdminLayout })));
const AdminLoginPage = lazy(() => import('./admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })));
const AdminDashboardPage = lazy(() => import('./admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })));
const AdminProjectsPage = lazy(() => import('./admin/AdminProjectsPage').then((m) => ({ default: m.AdminProjectsPage })));
const AdminEnquiriesPage = lazy(() => import('./admin/AdminEnquiriesPage').then((m) => ({ default: m.AdminEnquiriesPage })));
const AdminMediaPage = lazy(() => import('./admin/AdminMediaPage').then((m) => ({ default: m.AdminMediaPage })));
const AdminCareersPage = lazy(() => import('./admin/AdminCareersPage').then((m) => ({ default: m.AdminCareersPage })));
const AdminCmsPage = lazy(() => import('./admin/AdminCmsPage').then((m) => ({ default: m.AdminCmsPage })));
const AdminUsersPage = lazy(() => import('./admin/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage })));
const AdminResourcePage = lazy(() => import('./admin/AdminResourcePage').then((m) => ({ default: m.AdminResourcePage })));

const RouteFallback = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#F5F3EE] text-xs uppercase tracking-[0.2em] text-[#77736C]">
    Loading Northway Studio...
  </div>
);

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname]);
  return null;
};

export function App() {
  return (
    <AuthProvider>
      <SettingsProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              {/* Public Website */}
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/services/:category" element={<ServicesPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/:slug" element={<ProjectDetailPage />} />
              <Route path="/success-stories" element={<SuccessStoriesPage />} />
              <Route path="/success-stories/:slug" element={<SuccessStoryDetailPage />} />
              <Route path="/ecosystem" element={<EcosystemPage />} />
              <Route path="/materials" element={<MaterialsPage />} />
              <Route path="/materials/:slug" element={<MaterialDetailPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/enquiry" element={<ContactPage />} />
              <Route path="/careers" element={<CareersPage />} />

              {/* Private Admin Application */}
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboardPage />} />
                <Route path="projects" element={<AdminProjectsPage />} />
                <Route path="enquiries" element={<AdminEnquiriesPage />} />
                <Route path="services" element={<AdminResourcePage resourceKey="services" />} />
                <Route path="success-stories" element={<AdminResourcePage resourceKey="success-stories" />} />
                <Route path="clients" element={<AdminResourcePage resourceKey="clients" />} />
                <Route path="team" element={<AdminResourcePage resourceKey="team" />} />
                <Route path="workers" element={<AdminResourcePage resourceKey="workers" />} />
                <Route path="suppliers" element={<AdminResourcePage resourceKey="suppliers" />} />
                <Route path="manufacturers" element={<AdminResourcePage resourceKey="manufacturers" />} />
                <Route path="materials" element={<AdminResourcePage resourceKey="materials" />} />
                <Route path="testimonials" element={<AdminResourcePage resourceKey="testimonials" />} />
                <Route path="careers" element={<AdminCareersPage />} />
                <Route path="media" element={<AdminMediaPage />} />
                <Route path="cms" element={<AdminCmsPage />} />
                <Route path="users" element={<AdminUsersPage />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </SettingsProvider>
    </AuthProvider>
  );
}

export default App;
