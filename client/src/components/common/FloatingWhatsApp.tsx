import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { getWhatsAppUrl } from '../../utils/whatsapp';

export const FloatingWhatsApp: React.FC = () => {
  const { settings } = useSettings();
  const href = getWhatsAppUrl(settings.whatsappNumber, settings.whatsappDefaultMessage);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Northway on WhatsApp"
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 inline-flex items-center justify-center gap-2.5 bg-[#091526] text-[#F3F7FC] hover:bg-[#2563EB] border border-white/15 w-12 h-12 sm:w-auto sm:h-auto sm:px-4 sm:py-3 rounded-full sm:rounded-none shadow-2xl transition-all duration-300 group"
    >
      <MessageCircle className="w-5 h-5 sm:w-4 sm:h-4 text-[#2563EB] group-hover:text-white transition-colors" />
      <span className="text-xs uppercase tracking-[0.18em] font-medium hidden sm:inline">
        WhatsApp Studio
      </span>
    </a>
  );
};
