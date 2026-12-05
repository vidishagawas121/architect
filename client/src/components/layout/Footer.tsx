import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Mail, Phone, MapPin } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { getWhatsAppUrl } from '../../utils/whatsapp';

export const Footer: React.FC = () => {
  const { settings } = useSettings();

  return (
    <footer className="bg-[#091526] text-[#F3F7FC] border-t border-white/10 pb-16 sm:pb-0">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-12 py-14 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-12 pb-12 md:pb-16 border-b border-white/10">
          <div className="md:col-span-5 space-y-5">
            <div>
              <p className="font-display text-xl tracking-[0.22em] uppercase font-semibold">
                {settings.shortName || 'NORTHWAY'}
              </p>
              <p className="text-xs uppercase tracking-[0.2em] text-[#60A5FA] mt-1">
                {settings.brandName}
              </p>
            </div>
            <p className="text-sm text-[#F3F7FC]/70 leading-relaxed max-w-md">
              {settings.footer?.intro || settings.tagline}
            </p>
            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-2 bg-[#2563EB] text-white px-5 py-3 text-xs uppercase tracking-[0.18em] hover:bg-[#1D4ED8] transition-colors"
              >
                Book Consultation <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
              <a
                href={getWhatsAppUrl(settings.whatsappNumber, settings.whatsappDefaultMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 border border-white/25 px-5 py-3 text-xs uppercase tracking-[0.18em] hover:border-white transition-colors"
              >
                WhatsApp Studio
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 md:col-span-4">
            <div className="space-y-3">
              <h4 className="text-[11px] uppercase tracking-[0.22em] text-[#F3F7FC]/50 mb-4">
                Explore
              </h4>
              <ul className="space-y-2.5 text-sm text-[#F3F7FC]/80">
                <li><Link to="/projects" className="hover:text-[#60A5FA] transition-colors">Projects</Link></li>
                <li><Link to="/services" className="hover:text-[#60A5FA] transition-colors">Services</Link></li>
                <li><Link to="/ecosystem" className="hover:text-[#60A5FA] transition-colors">Our Ecosystem</Link></li>
                <li><Link to="/success-stories" className="hover:text-[#60A5FA] transition-colors">Success Stories</Link></li>
                <li><Link to="/materials" className="hover:text-[#60A5FA] transition-colors">Material Library</Link></li>
                <li><Link to="/about" className="hover:text-[#60A5FA] transition-colors">About Studio</Link></li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="text-[11px] uppercase tracking-[0.22em] text-[#F3F7FC]/50 mb-4">
                Disciplines
              </h4>
              <ul className="space-y-2.5 text-sm text-[#F3F7FC]/80">
                <li><Link to="/services/architecture" className="hover:text-[#60A5FA] transition-colors">Architecture</Link></li>
                <li><Link to="/services/interior-design" className="hover:text-[#60A5FA] transition-colors">Turnkey Interiors</Link></li>
                <li><Link to="/services/construction" className="hover:text-[#60A5FA] transition-colors">Construction</Link></li>
                <li><Link to="/enquiry" className="hover:text-[#60A5FA] transition-colors">Project Enquiry</Link></li>
              </ul>
            </div>
          </div>

          <div className="md:col-span-3 space-y-4">
            <h4 className="text-[11px] uppercase tracking-[0.22em] text-[#F3F7FC]/50 mb-4">
              Studios & Contact
            </h4>
            <div className="space-y-3 text-sm text-[#F3F7FC]/80">
              <a href={`mailto:${settings.email}`} className="flex items-center gap-2.5 hover:text-[#60A5FA] break-all">
                <Mail className="w-4 h-4 text-[#60A5FA] shrink-0" />
                <span>{settings.email}</span>
              </a>
              <a href={`tel:${settings.phone}`} className="flex items-center gap-2.5 hover:text-[#60A5FA]">
                <Phone className="w-4 h-4 text-[#60A5FA] shrink-0" />
                <span>{settings.phone}</span>
              </a>
              {settings.offices?.map((office, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-xs text-[#F3F7FC]/65 leading-relaxed pt-1">
                  <MapPin className="w-4 h-4 text-[#60A5FA] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[#F3F7FC]/90 font-medium">{office.label}</p>
                    <p>{office.address}, {office.city} {office.pincode}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#F3F7FC]/50 text-center md:text-left">
          <div className="space-y-1">
            <p>{settings.footer?.copyright}</p>
            <p>
              Developed and owned by{' '}
              <a
                href="https://fouriseindia.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#F3F7FC]/80 hover:text-[#2563EB] underline underline-offset-4 transition-colors"
              >
                Fourise Software Solutions Private Limited
              </a>
            </p>
          </div>
          <div className="flex items-center gap-6">
            {settings.socialLinks?.instagram && (
              <a href={settings.socialLinks.instagram} target="_blank" rel="noreferrer" className="hover:text-white">
                Instagram
              </a>
            )}
            {settings.socialLinks?.linkedin && (
              <a href={settings.socialLinks.linkedin} target="_blank" rel="noreferrer" className="hover:text-white">
                LinkedIn
              </a>
            )}
            <Link to="/admin" className="hover:text-white">
              Studio Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
