export const getWhatsAppUrl = (number: string | undefined, message: string) => {
  const fallback = import.meta.env.VITE_WHATSAPP_NUMBER || '918047680306';
  const clean = (number || fallback).replace(/[^\d]/g, '');
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
};
