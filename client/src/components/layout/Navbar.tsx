import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ArrowUpRight, Phone, ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSettings } from '../../context/SettingsContext';

const serviceSubLinks = [
  { label: 'All Disciplines', path: '/services', desc: 'Complete studio capabilities' },
  { label: 'Architecture', path: '/services/architecture', desc: 'Planning, design, Vastu & landscape' },
  { label: 'Interior Design', path: '/services/interior-design', desc: 'Turnkey interiors & custom joinery' },
  { label: 'Construction', path: '/services/construction', desc: 'Civil execution & site supervision' },
];

const navItems = [
  { label: 'Projects', path: '/projects' },
  { label: 'Services', path: '/services', hasDropdown: true },
  { label: 'Ecosystem', path: '/ecosystem' },
  { label: 'Success Stories', path: '/success-stories' },
  { label: 'Materials', path: '/materials' },
  { label: 'About', path: '/about' },
  { label: 'Careers', path: '/careers' },
];

export const Navbar: React.FC<{ transparentHero?: boolean }> = ({ transparentHero = false }) => {
  const { settings } = useSettings();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setServicesOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const isLightText = transparentHero && !scrolled && !mobileOpen;
  const isContactActive = location.pathname === '/contact' || location.pathname === '/enquiry';
  const isHomeActive = location.pathname === '/';

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        mobileOpen
          ? 'bg-[#F5F3EE] border-b border-[#202020]/10 py-3.5 text-[#202020]'
          : scrolled
          ? 'bg-[#F5F3EE]/95 backdrop-blur-md border-b border-[#202020]/10 py-3 text-[#202020] shadow-[0_1px_16px_rgba(23,23,23,0.04)]'
          : transparentHero
          ? 'bg-gradient-to-b from-black/55 via-black/25 to-transparent py-4 md:py-5 text-[#F5F3EE]'
          : 'bg-[#F5F3EE]/95 backdrop-blur-sm border-b border-[#202020]/10 py-3.5 text-[#202020]'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-10 xl:px-12 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link to="/" className="group flex items-baseline gap-2.5 min-w-0 shrink-0">
          <span className="inline-flex items-center gap-2 font-display text-base sm:text-lg xl:text-xl font-semibold tracking-[0.2em] uppercase">
            <span
              className={`w-1.5 h-1.5 rounded-full transition-colors ${
                isHomeActive ? 'bg-[#A66B50]' : isLightText ? 'bg-white/40 group-hover:bg-[#A66B50]' : 'bg-[#202020]/25 group-hover:bg-[#A66B50]'
              }`}
            />
            {settings.shortName || 'NORTHWAY'}
          </span>
          <span
            className={`hidden xl:inline text-[10px] uppercase tracking-[0.22em] transition-colors ${
              isLightText ? 'text-[#F5F3EE]/70' : 'text-[#77736C]'
            }`}
          >
            Architects & Interiors
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
          {navItems.map((item) => {
            const active =
              location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);

            if (item.hasDropdown) {
              return (
                <div
                  key={item.path}
                  className="relative"
                  onMouseEnter={() => setServicesOpen(true)}
                  onMouseLeave={() => setServicesOpen(false)}
                >
                  <Link
                    to={item.path}
                    className={`group relative inline-flex items-center gap-1 px-3 py-2 text-[11px] uppercase tracking-[0.16em] transition-all duration-200 ${
                      active
                        ? isLightText
                          ? 'text-white font-semibold bg-white/10'
                          : 'text-[#A66B50] font-semibold bg-[#A66B50]/[0.08]'
                        : isLightText
                        ? 'text-[#F5F3EE]/85 hover:text-white hover:bg-white/[0.08]'
                        : 'text-[#202020]/80 hover:text-[#202020] hover:bg-[#202020]/[0.04]'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`w-3 h-3 transition-transform duration-200 ${
                        servicesOpen ? 'rotate-180' : ''
                      }`}
                    />
                    {active ? (
                      <motion.span
                        layoutId="navbar-active-indicator"
                        className="absolute bottom-0 left-2 right-2 h-[2px] bg-[#A66B50]"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    ) : (
                      <span className="absolute bottom-0 left-2 right-2 h-[1.5px] bg-[#A66B50] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300" />
                    )}
                  </Link>

                  <AnimatePresence>
                    {servicesOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{ duration: 0.18 }}
                        className="absolute left-0 top-full pt-2 w-72 z-50"
                      >
                        <div className="bg-white text-[#202020] border border-[#202020]/10 shadow-2xl p-2">
                          {serviceSubLinks.map((sub) => {
                            const subActive = location.pathname === sub.path;
                            return (
                              <Link
                                key={sub.path}
                                to={sub.path}
                                className={`block px-4 py-3 transition-colors border-l-2 ${
                                  subActive
                                    ? 'border-[#A66B50] bg-[#F5F3EE] text-[#A66B50]'
                                    : 'border-transparent hover:border-[#A66B50]/60 hover:bg-[#F5F3EE]/60'
                                }`}
                              >
                                <p className="text-xs uppercase tracking-[0.16em] font-medium">
                                  {sub.label}
                                </p>
                                <p className="text-[11px] text-[#77736C] mt-0.5">{sub.desc}</p>
                              </Link>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            }

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`group relative px-3 py-2 text-[11px] uppercase tracking-[0.16em] transition-all duration-200 whitespace-nowrap ${
                  active
                    ? isLightText
                      ? 'text-white font-semibold bg-white/10'
                      : 'text-[#A66B50] font-semibold bg-[#A66B50]/[0.08]'
                    : isLightText
                    ? 'text-[#F5F3EE]/85 hover:text-white hover:bg-white/[0.08]'
                    : 'text-[#202020]/80 hover:text-[#202020] hover:bg-[#202020]/[0.04]'
                }`}
              >
                {item.label}
                {active ? (
                  <motion.span
                    layoutId="navbar-active-indicator"
                    className="absolute bottom-0 left-2 right-2 h-[2px] bg-[#A66B50]"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                ) : (
                  <span className="absolute bottom-0 left-2 right-2 h-[1.5px] bg-[#A66B50] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300" />
                )}
              </Link>
            );
          })}

          <Link
            to="/contact"
            className={`ml-2 xl:ml-3 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] px-5 py-2.5 font-medium transition-all duration-300 shrink-0 ${
              isContactActive
                ? 'bg-[#A66B50] text-white'
                : isLightText
                ? 'bg-white text-[#171717] hover:bg-[#A66B50] hover:text-white'
                : 'bg-[#171717] text-[#F5F3EE] hover:bg-[#A66B50]'
            }`}
          >
            Enquire <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </nav>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link
            to="/contact"
            className={`text-[11px] uppercase tracking-[0.16em] px-3.5 py-2 font-medium transition-colors ${
              isContactActive
                ? 'bg-[#A66B50] text-white'
                : isLightText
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

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden fixed inset-x-0 top-[61px] bottom-0 bg-[#F5F3EE] text-[#202020] px-5 sm:px-6 py-6 flex flex-col justify-between overflow-y-auto border-t border-[#202020]/10 z-50"
          >
            <div className="flex flex-col">
              <Link
                to="/"
                className={`font-display text-xl font-medium tracking-tight border-b border-[#202020]/10 py-3.5 flex items-center justify-between ${
                  isHomeActive ? 'text-[#A66B50] border-l-2 border-l-[#A66B50] pl-3' : ''
                }`}
              >
                <span>Home</span>
                <ArrowUpRight className="w-4 h-4 text-[#77736C]" />
              </Link>
              {navItems.map((item) => {
                const active =
                  location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);
                return (
                  <div key={item.path} className="border-b border-[#202020]/10">
                    <Link
                      to={item.path}
                      className={`font-display text-xl font-medium tracking-tight py-3.5 flex items-center justify-between ${
                        active ? 'text-[#A66B50] border-l-2 border-l-[#A66B50] pl-3' : ''
                      }`}
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="w-4 h-4 text-[#77736C]" />
                    </Link>
                    {item.hasDropdown && (
                      <div className="flex flex-wrap gap-2 pb-3 pl-3">
                        {serviceSubLinks.slice(1).map((sub) => (
                          <Link
                            key={sub.path}
                            to={sub.path}
                            className={`text-[11px] uppercase tracking-[0.14em] px-2.5 py-1 border ${
                              location.pathname === sub.path
                                ? 'bg-[#171717] text-white border-[#171717]'
                                : 'bg-white border-[#202020]/15 text-[#77736C]'
                            }`}
                          >
                            {sub.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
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
