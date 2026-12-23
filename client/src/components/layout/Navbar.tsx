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
  { label: 'Team & Partners', path: '/ecosystem' },
  { label: 'Success Stories', path: '/success-stories' },
  { label: 'Materials', path: '/materials' },
  { label: 'About', path: '/about' },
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
          ? 'bg-[#F6F7F9] border-b border-[#162235]/10 py-3.5 text-[#162235]'
          : scrolled
          ? 'bg-[#F6F7F9]/95 backdrop-blur-md border-b border-[#162235]/10 py-3 text-[#162235] shadow-[0_4px_24px_rgba(13,27,42,0.06)]'
          : transparentHero
          ? 'bg-gradient-to-b from-[#0D1B2A]/80 via-[#0D1B2A]/40 to-transparent py-4 md:py-5 text-[#F6F7F9]'
          : 'bg-[#F6F7F9]/95 backdrop-blur-sm border-b border-[#162235]/10 py-3.5 text-[#162235]'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-10 xl:px-12 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link to="/" className="group flex flex-col justify-center min-w-0 shrink-0">
          <span className="inline-flex items-center gap-2 font-display text-sm sm:text-base xl:text-lg font-semibold tracking-[0.16em] sm:tracking-[0.18em] uppercase leading-none">
            <span
              className={`w-1.5 h-1.5 rounded-full shrink-0 transition-colors ${
                isHomeActive
                  ? isLightText
                    ? 'bg-[#8EB4DA]'
                    : 'bg-[#1E4E79]'
                  : isLightText
                  ? 'bg-white/40 group-hover:bg-[#8EB4DA]'
                  : 'bg-[#162235]/25 group-hover:bg-[#1E4E79]'
              }`}
            />
            <span className="truncate">Northway Architects</span>
          </span>
          <span
            className={`pl-3.5 mt-1 text-[8.5px] sm:text-[9.5px] uppercase tracking-[0.18em] sm:tracking-[0.21em] leading-none transition-colors ${
              isLightText ? 'text-[#F6F7F9]/75' : 'text-[#59677B]'
            }`}
          >
            Architecture & Interior Design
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
                          : 'text-[#1E4E79] font-semibold bg-[#1E4E79]/[0.08]'
                        : isLightText
                        ? 'text-[#F6F7F9]/85 hover:text-white hover:bg-white/[0.08]'
                        : 'text-[#162235]/80 hover:text-[#162235] hover:bg-[#162235]/[0.04]'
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
                        className={`absolute bottom-0 left-2 right-2 h-[2px] ${isLightText ? 'bg-[#8EB4DA]' : 'bg-[#1E4E79]'}`}
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    ) : (
                      <span className={`absolute bottom-0 left-2 right-2 h-[1.5px] ${isLightText ? 'bg-[#8EB4DA]' : 'bg-[#1E4E79]'} scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300`} />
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
                        <div className="bg-white text-[#162235] border border-[#162235]/10 shadow-2xl p-2">
                          {serviceSubLinks.map((sub) => {
                            const subActive = location.pathname === sub.path;
                            return (
                              <Link
                                key={sub.path}
                                to={sub.path}
                                className={`block px-4 py-3 transition-colors border-l-2 ${
                                  subActive
                                    ? 'border-[#1E4E79] bg-[#F6F7F9] text-[#1E4E79]'
                                    : 'border-transparent hover:border-[#1E4E79]/60 hover:bg-[#F6F7F9]/60'
                                }`}
                              >
                                <p className="text-xs uppercase tracking-[0.16em] font-medium">
                                  {sub.label}
                                </p>
                                <p className="text-[11px] text-[#59677B] mt-0.5">{sub.desc}</p>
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
                      : 'text-[#1E4E79] font-semibold bg-[#1E4E79]/[0.08]'
                    : isLightText
                    ? 'text-[#F6F7F9]/85 hover:text-white hover:bg-white/[0.08]'
                    : 'text-[#162235]/80 hover:text-[#162235] hover:bg-[#162235]/[0.04]'
                }`}
              >
                {item.label}
                {active ? (
                  <motion.span
                    layoutId="navbar-active-indicator"
                    className="absolute bottom-0 left-2 right-2 h-[2px] bg-[#1E4E79]"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                ) : (
                  <span className="absolute bottom-0 left-2 right-2 h-[1.5px] bg-[#1E4E79] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300" />
                )}
              </Link>
            );
          })}

          <Link
            to="/contact"
            className={`ml-2 xl:ml-3 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] px-5 py-2.5 font-medium transition-all duration-300 shrink-0 ${
              isContactActive
                ? 'bg-[#1E4E79] text-white'
                : isLightText
                ? 'bg-white text-[#0D1B2A] hover:bg-[#1E4E79] hover:text-white'
                : 'bg-[#0D1B2A] text-[#F6F7F9] hover:bg-[#1E4E79]'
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
                ? 'bg-[#1E4E79] text-white'
                : isLightText
                ? 'bg-white text-[#0D1B2A]'
                : 'bg-[#0D1B2A] text-[#F6F7F9]'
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
              <X className="w-6 h-6 text-[#162235]" />
            ) : (
              <Menu className={`w-6 h-6 ${isLightText ? 'text-white' : 'text-[#162235]'}`} />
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
            className="lg:hidden fixed inset-x-0 top-[61px] bottom-0 bg-[#F6F7F9] text-[#162235] px-5 sm:px-6 py-6 flex flex-col justify-between overflow-y-auto border-t border-[#162235]/10 z-50"
          >
            <div className="flex flex-col">
              <Link
                to="/"
                className={`font-display text-xl font-medium tracking-tight border-b border-[#162235]/10 py-3.5 flex items-center justify-between ${
                  isHomeActive ? 'text-[#1E4E79] border-l-2 border-l-[#1E4E79] pl-3' : ''
                }`}
              >
                <span>Home</span>
                <ArrowUpRight className="w-4 h-4 text-[#59677B]" />
              </Link>
              {navItems.map((item) => {
                const active =
                  location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);
                return (
                  <div key={item.path} className="border-b border-[#162235]/10">
                    <Link
                      to={item.path}
                      className={`font-display text-xl font-medium tracking-tight py-3.5 flex items-center justify-between ${
                        active ? 'text-[#1E4E79] border-l-2 border-l-[#1E4E79] pl-3' : ''
                      }`}
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="w-4 h-4 text-[#59677B]" />
                    </Link>
                    {item.hasDropdown && (
                      <div className="flex flex-wrap gap-2 pb-3 pl-3">
                        {serviceSubLinks.slice(1).map((sub) => (
                          <Link
                            key={sub.path}
                            to={sub.path}
                            className={`text-[11px] uppercase tracking-[0.14em] px-2.5 py-1 border ${
                              location.pathname === sub.path
                                ? 'bg-[#0D1B2A] text-white border-[#0D1B2A]'
                                : 'bg-white border-[#162235]/15 text-[#59677B]'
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
                className="flex items-center justify-center gap-2 w-full text-center bg-[#0D1B2A] text-[#F6F7F9] py-4 text-xs uppercase tracking-[0.2em]"
              >
                Book a Consultation <ArrowUpRight className="w-4 h-4" />
              </Link>
              <a
                href={`tel:${settings.phone}`}
                className="flex items-center justify-center gap-2 w-full border border-[#162235]/20 py-3.5 text-xs uppercase tracking-[0.18em]"
              >
                <Phone className="w-3.5 h-3.5 text-[#1E4E79]" /> {settings.phone}
              </a>
              <p className="text-xs text-[#59677B] text-center">{settings.email}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
