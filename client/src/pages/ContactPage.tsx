import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { Mail, Phone, MapPin, MessageCircle } from 'lucide-react';
import { PublicLayout } from '../components/layout/PublicLayout';
import { SeoHead } from '../components/common/SeoHead';
import { EnquiryForm } from '../components/common/EnquiryForm';
import { useSettings } from '../context/SettingsContext';
import { getWhatsAppUrl } from '../utils/whatsapp';

export const ContactPage: React.FC = () => {
  const { settings } = useSettings();
  const [searchParams] = useSearchParams();

  const defaultService = (searchParams.get('service') as any) || 'Architecture';
  const contextTitle =
    searchParams.get('project') || searchParams.get('material') || undefined;

  return (
    <PublicLayout>
      <SeoHead
        title="Contact & Consultation"
        description="Book an architectural, interior design, turnkey, or construction consultation with Northway Architects & Interiors in Pune."
      />

      <section className="py-12 md:py-20 max-w-[1440px] mx-auto px-5 sm:px-6 md:px-12">
        <div className="max-w-3xl mb-10 md:mb-14">
          <p className="text-xs uppercase tracking-[0.25em] text-[#1E4E79]">Consultation & Enquiry</p>
          <h1 className="font-display text-3xl sm:text-4xl md:text-6xl font-medium mt-3 md:mt-4 leading-[1.08]">
            Let’s discuss your space, timeline & execution plan.
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12 items-start">
          <div className="order-2 lg:order-1 lg:col-span-4 space-y-8 bg-[#0D1B2A] text-[#F6F7F9] p-6 sm:p-8 md:p-10">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.22em] text-[#8EB4DA]">Direct WhatsApp Contact</p>
              <h2 className="font-display text-2xl font-medium">{settings.brandName}</h2>
            </div>

            <div className="space-y-4 text-sm">
              <a href={`mailto:${settings.email}`} className="flex items-center gap-3 hover:text-[#8EB4DA]">
                <Mail className="w-4 h-4 text-[#8EB4DA]" />
                <span>{settings.email}</span>
              </a>
              <a href={`tel:${settings.phone}`} className="flex items-center gap-3 hover:text-[#8EB4DA]">
                <Phone className="w-4 h-4 text-[#8EB4DA]" />
                <span>{settings.phone}</span>
              </a>
            </div>

            <div className="space-y-5 pt-4 border-t border-white/15">
              {settings.offices?.map((office, idx) => (
                <div key={idx} className="space-y-1 text-sm">
                  <div className="flex items-center gap-2 text-[#8EB4DA] text-xs uppercase tracking-[0.18em]">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{office.label}</span>
                  </div>
                  <p className="text-[#F6F7F9]/80 leading-relaxed pl-5">
                    {office.address}, {office.city} {office.pincode}
                  </p>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-white/15">
              <a
                href={getWhatsAppUrl(settings.whatsappNumber, settings.whatsappDefaultMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-[#1E4E79] text-white py-3.5 text-xs uppercase tracking-[0.18em] hover:bg-[#163A5C] transition-colors"
              >
                <MessageCircle className="w-4 h-4" /> Start WhatsApp Chat
              </a>
            </div>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-8">
            <EnquiryForm defaultService={defaultService} contextTitle={contextTitle} />
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};
