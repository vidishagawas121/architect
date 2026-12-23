import React, { useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Briefcase,
  Sparkles,
  MessageSquare,
  Users,
  Hammer,
  Truck,
  Factory,
  Quote,
  Image as ImageIcon,
  Settings,
  Shield,
  LogOut,
  ExternalLink,
  Menu,
  X,
  UserCheck,
  UserCog,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navGroups = [
  {
    title: 'Overview & CRM',
    items: [
      { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true, perm: 'dashboard:read' },
      { to: '/admin/enquiries', label: 'Enquiries & CRM', icon: MessageSquare, perm: 'enquiries:read' },
      { to: '/admin/clients', label: 'Clients', icon: UserCheck, perm: 'clients:read' },
    ],
  },
  {
    title: 'Portfolio & Content',
    items: [
      { to: '/admin/projects', label: 'Projects', icon: Building2, perm: 'projects:read' },
      { to: '/admin/services', label: 'Services', icon: Briefcase, perm: 'services:read' },
      { to: '/admin/success-stories', label: 'Before & After Stories', icon: Sparkles, perm: 'stories:read' },
      { to: '/admin/testimonials', label: 'Testimonials', icon: Quote, perm: 'testimonials:read' },
      { to: '/admin/media', label: 'Media Library', icon: ImageIcon, perm: 'media:write' },
    ],
  },
  {
    title: 'Single-Roof Team & Partners',
    items: [
      { to: '/admin/team', label: 'Team & Architects', icon: Users, perm: 'team:read' },
      { to: '/admin/workers', label: 'Workers & Crews', icon: Hammer, perm: 'workers:read' },
      { to: '/admin/suppliers', label: 'Suppliers', icon: Truck, perm: 'suppliers:read' },
      { to: '/admin/manufacturers', label: 'Manufacturers', icon: Factory, perm: 'manufacturers:read' },
    ],
  },
  {
    title: 'CMS & Governance',
    items: [
      { to: '/admin/cms', label: 'Website CMS & SEO', icon: Settings, perm: 'cms:write' },
      { to: '/admin/users', label: 'Users & Audit Logs', icon: Shield, perm: 'users:read' },
      { to: '/admin/profile', label: 'My Profile & Password', icon: UserCog, perm: '*' },
    ],
  },
];

export const AdminLayout: React.FC = () => {
  const { user, loading, logout, hasPermission } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6F7F9] text-sm text-[#59677B]">
        Verifying session...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0D1B2A] text-[#F6F7F9]">
      <div className="p-6 border-b border-white/10 flex items-center justify-between">
        <div>
          <p className="font-display text-base tracking-[0.22em] uppercase font-semibold">
            NORTHWAY
          </p>
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#8EB4DA] mt-0.5">
            Studio Management
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden text-[#F6F7F9]/70"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        {navGroups.map((group) => {
          const visibleItems = group.items.filter(
            (i) => i.perm === '*' || hasPermission(i.perm)
          );
          if (!visibleItems.length) return null;
          return (
            <div key={group.title}>
              <p className="px-3 text-[10px] uppercase tracking-[0.2em] text-[#F6F7F9]/40 mb-2">
                {group.title}
              </p>
              <div className="space-y-1">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2.5 text-xs tracking-wide transition-colors ${
                          isActive
                            ? 'bg-[#1E4E79] text-white font-medium'
                            : 'text-[#F6F7F9]/75 hover:bg-white/5 hover:text-white'
                        }`
                      }
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-3">
        <Link
          to="/admin/profile"
          onClick={() => setSidebarOpen(false)}
          className="block px-2 py-1.5 rounded-sm hover:bg-white/5 transition-colors"
        >
          <p className="text-xs font-medium truncate">{user.name}</p>
          <p className="text-[10px] uppercase tracking-[0.16em] text-[#8EB4DA]">
            {user.role.replace(/_/g, ' ')} · Profile
          </p>
        </Link>
        <div className="flex gap-2">
          <Link
            to="/"
            target="_blank"
            className="flex-1 inline-flex items-center justify-center gap-1.5 border border-white/15 py-2 text-[11px] hover:border-white"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Public Site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-1.5 border border-white/15 px-3 py-2 text-[11px] hover:bg-red-600/20 hover:border-red-400"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F7F9] text-[#162235] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-72 h-full">{sidebarContent}</div>
          <div className="flex-1 bg-black/50" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-30 bg-[#0D1B2A] text-white px-4 py-3 flex items-center justify-between border-b border-white/10">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open admin navigation"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center -ml-2"
          >
            <Menu className="w-6 h-6" />
          </button>
          <span className="font-display text-sm tracking-[0.2em] uppercase">Northway Admin</span>
          <Link to="/" target="_blank" className="text-[10px] uppercase tracking-[0.16em] text-[#1E4E79]">
            Site
          </Link>
        </header>
        <main className="flex-1 p-4 sm:p-6 md:p-8 lg:p-10 max-w-[1500px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
