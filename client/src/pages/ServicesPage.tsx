import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Check, MessageCircle } from 'lucide-react';
import { PublicLayout } from '../components/layout/PublicLayout';
import { SeoHead } from '../components/common/SeoHead';
import { useSettings } from '../context/SettingsContext';
import { api, resolveAssetUrl } from '../services/api';
import { ServiceItem } from '../types';
import { getWhatsAppUrl } from '../utils/whatsapp';

const routeSlugToCategory: Record<string, string> = {
  architecture: 'architecture',
  'interior-design': 'interior_design',
  construction: 'construction',
};

export const ServicesPage: React.FC = () => {
  const { category } = useParams<{ category?: string }>();
  const { settings } = useSettings();
  const [services, setServices] = useState<ServiceItem[]>([]);

  useEffect(() => {
    api.get('/services').then((res) => setServices(res.data.data || []));
  }, []);

  const mappedCat = category ? routeSlugToCategory[category] || category : null;
  const activeServices = mappedCat
    ? services.filter((s) => s.category === mappedCat)
    : services;

  return (
    <PublicLayout>
      <SeoHead
        title={activeServices.length === 1 ? activeServices[0].title : 'Services'}
        description="Architecture, Turnkey Interior Design, and Construction services by Northway Architects & Interiors."
      />

      <section className="py-12 md:py-20 max-w-[1440px] mx-auto px-5 sm:px-6 md:px-12">
        <p className="text-xs uppercase tracking-[0.25em] text-[#1E4E79]">Services</p>
        <h1 className="font-display text-3xl sm:text-4xl md:text-6xl font-medium mt-3 md:mt-4 max-w-4xl leading-[1.08]">
          End-to-end architecture, turnkey interiors & construction.
        </h1>

        <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-2.5 mt-8 md:mt-10 -mx-5 px-5 sm:mx-0 sm:px-0 pb-1">
          <Link
            to="/services"
            className={`shrink-0 px-5 py-2.5 text-xs uppercase tracking-[0.18em] border transition-colors ${
              !mappedCat
                ? 'bg-[#0D1B2A] text-white border-[#0D1B2A]'
                : 'border-[#162235]/20 hover:border-[#162235]'
            }`}
          >
            All Disciplines
          </Link>
          {[
            { label: 'Architecture', path: '/services/architecture', key: 'architecture' },
            { label: 'Interior Design', path: '/services/interior-design', key: 'interior_design' },
            { label: 'Construction', path: '/services/construction', key: 'construction' },
          ].map((tab) => (
            <Link
              key={tab.key}
              to={tab.path}
              className={`shrink-0 px-5 py-2.5 text-xs uppercase tracking-[0.18em] border transition-colors ${
                mappedCat === tab.key
                  ? 'bg-[#0D1B2A] text-white border-[#0D1B2A]'
                  : 'border-[#162235]/20 hover:border-[#162235]'
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </div>

        <div className="mt-16 space-y-24">
          {activeServices.map((srv, idx) => (
            <div
              key={srv._id}
              className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start bg-white border border-[#162235]/10 p-6 md:p-12"
            >
              <div className="lg:col-span-5 space-y-5">
                <span className="text-xs uppercase tracking-[0.22em] text-[#1E4E79]">
                  0{idx + 1} · {srv.category.replace('_', ' ')}
                </span>
                <h2 className="font-display text-3xl md:text-4xl font-medium">{srv.title}</h2>
                {srv.tagline && (
                  <p className="editorial-serif text-xl text-[#59677B]">{srv.tagline}</p>
                )}
                <p className="text-sm text-[#162235]/80 leading-relaxed">{srv.description}</p>
                <div className="aspect-[16/10] bg-[#0D1B2A] overflow-hidden pt-2">
                  <img
                    src={resolveAssetUrl(srv.coverImage) || '/samples/hero-villa.jpg'}
                    alt={srv.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Link
                    to={`/contact?service=${encodeURIComponent(
                      srv.category === 'interior_design'
                        ? 'Turnkey Interior'
                        : srv.category === 'construction'
                        ? 'Construction'
                        : 'Architecture'
                    )}`}
                    className="inline-flex items-center gap-2 bg-[#0D1B2A] text-white px-6 py-3.5 text-xs uppercase tracking-[0.18em] hover:bg-[#1E4E79] transition-colors"
                  >
                    Enquire for {srv.title.split(' ')[0]} <ArrowRight className="w-4 h-4" />
                  </Link>
                  <a
                    href={getWhatsAppUrl(
                      settings.whatsappNumber,
                      `Hello Northway Team, I am interested in your ${srv.title} services. I would like to discuss my project.`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 border border-[#162235]/25 px-5 py-3.5 text-xs uppercase tracking-[0.18em] hover:border-[#162235]"
                  >
                    <MessageCircle className="w-4 h-4 text-[#1E4E79]" /> WhatsApp
                  </a>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-8">
                {srv.subcategories && srv.subcategories.length > 0 && (
                  <div>
                    <h3 className="text-xs uppercase tracking-[0.22em] text-[#59677B] mb-5">
                      Scope & Capabilities
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {srv.subcategories.map((sub, sIdx) => (
                        <div key={sIdx} className="bg-[#F6F7F9] p-6 space-y-2">
                          <h4 className="font-display text-lg font-medium">{sub.title}</h4>
                          <p className="text-sm text-[#59677B] leading-relaxed">
                            {sub.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {srv.deliverables && srv.deliverables.length > 0 && (
                  <div className="border-t border-[#162235]/10 pt-6">
                    <h3 className="text-xs uppercase tracking-[0.22em] text-[#59677B] mb-4">
                      Key Deliverables
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {srv.deliverables.map((d, dIdx) => (
                        <div key={dIdx} className="flex items-center gap-2.5 text-sm">
                          <Check className="w-4 h-4 text-[#1E4E79] shrink-0" />
                          <span>{d}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </PublicLayout>
  );
};
