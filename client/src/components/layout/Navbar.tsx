import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ArrowUpRight, Phone } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSettings } from '../../context/SettingsContext';

const navItems = [
  { label: 'Projects', path: '/projects' },
  { label: 'Services', path: '/services' },
  { label: 'Ecosystem', path: '/ecosystem' },
  { label: 'Success Stories', path: '/success-stories' },
  { label: 'Materials', path: '/materials' },
  { label: 'About', path: '/about' },
];

export const Navbar: React.FC<{ transparentHero?: boolean }> = ({ transparentHero = false }) => {
  const { settings } = useSettings();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const isLightText = transparentHero && !scrolled && !mobileOpen;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        mobileOpen
          ? 'bg-[#F5F3EE] border-b border-[#202020]/10 py-3.5 text-[#202020]'
          : scrolled
          ? 'bg-[#F5F3EE]/95 backdrop-blur-md border-b border-[#202020]/10 py-3.5 md:py-4 text-[#202020]'
          : transparentHero
          ? 'bg-gradient-to-b from-black/45 to-transparent py-4 md:py-6 text-[#F5F3EE]'
          : 'bg-[#F5F3EE]/95 backdrop-blur-sm border-b border-[#202020]/10 py-3.5 md:py-4 text-[#202020]'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-12 flex items-center justify-between">
        <Link to="/" className="group flex items-baseline gap-2.5 min-w-0">
          <span className="font-display text-base sm:text-lg md:text-xl font-semibold tracking-[0.18em] sm:tracking-[0.2em] uppercase">
            {settings.shortName || 'NORTHWAY'}
          </span>
          <span
            className={`hidden sm:inline text-[11px] uppercase tracking-[0.22em] transition-colors truncate ${
              isLightText ? 'text-[#F5F3EE]/70' : 'text-[#77736C]'
            }`}
          >
            Architects & Interiors
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-8">
          {navItems.map((item) => {
            const active =
              location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`text-xs uppercase tracking-[0.18em] transition-colors relative py-1 ${
                  active
                    ? isLightText
                      ? 'text-white font-medium'
                      : 'text-[#A66B50] font-medium'
                    : isLightText
                    ? 'text-[#F5F3EE]/85 hover:text-white'
                    : 'text-[#202020]/80 hover:text-[#202020]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            to="/contact"
            className={`inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] px-5 py-2.5 transition-all duration-300 ${
              isLightText
                ? 'bg-white text-[#171717] hover:bg-[#A66B50] hover:text-white'
                : 'bg-[#171717] text-[#F5F3EE] hover:bg-[#A66B50]'
            }`}
          >
            Enquire <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </nav>

        <div className="flex items-center gap-2 lg:hidden">
          <Link
            to="/contact"
            className={`text-[11px] uppercase tracking-[0.16em] px-3.5 py-2 font-medium transition-colors ${
              isLightText
                ? 'bg-white text-[#171717]'
                : 'bg-[#171717] text-[#F5F3EE]'
            }`}
          >
            Enquire
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center -mr-2"
          >
            {mobileOpen ? (
              <X className="w-6 h-6 text-[#202020]" />
            ) : (
              <Menu className={`w-6 h-6 ${isLightText ? 'text-white' : 'text-[#202020]'}`} />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden fixed inset-x-0 top-[61px] bottom-0 bg-[#F5F3EE] text-[#202020] px-5 sm:px-6 py-7 flex flex-col justify-between overflow-y-auto border-t border-[#202020]/10 z-50"
          >
            <div className="flex flex-col">
              <Link
                to="/"
                className="font-display text-xl font-medium tracking-tight border-b border-[#202020]/10 py-3.5 flex items-center justify-between"
              >
                <span>Home</span>
                <ArrowUpRight className="w-4 h-4 text-[#77736C]" />
              </Link>
              {navItems.map((item) => {
                const active =
                  location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`font-display text-xl font-medium tracking-tight border-b border-[#202020]/10 py-3.5 flex items-center justify-between ${
                      active ? 'text-[#A66B50]' : ''
                    }`}
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="w-4 h-4 text-[#77736C]" />
                  </Link>
                );
              })}
              <Link
                to="/careers"
                className="font-display text-xl font-medium tracking-tight border-b border-[#202020]/10 py-3.5 flex items-center justify-between"
              >
                <span>Careers</span>
                <ArrowUpRight className="w-4 h-4 text-[#77736C]" />
              </Link>
            </div>

            <div className="pt-8 pb-6 space-y-4">
              <Link
                to="/contact"
                className="flex items-center justify-center gap-2 w-full text-center bg-[#171717] text-[#F5F3EE] py-4 text-xs uppercase tracking-[0.2em]"
              >
                Book a Consultation <ArrowUpRight className="w-4 h-4" />
              </Link>
              <a
                href={`tel:${settings.phone}`}
                className="flex items-center justify-center gap-2 w-full border border-[#202020]/20 py-3.5 text-xs uppercase tracking-[0.18em]"
              >
                <Phone className="w-3.5 h-3.5 text-[#A66B50]" /> {settings.phone}
              </a>
              <p className="text-xs text-[#77736C] text-center">{settings.email}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
