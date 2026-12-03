import React, { useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';

interface SeoHeadProps {
  title?: string;
  description?: string;
  ogImage?: string;
}

export const SeoHead: React.FC<SeoHeadProps> = ({ title, description, ogImage }) => {
  const { settings } = useSettings();
  const resolvedTitle = title
    ? `${title} — ${settings.brandName}`
    : settings.seoDefaults?.metaTitle || settings.brandName;
  const resolvedDesc = description || settings.seoDefaults?.metaDescription || settings.tagline;

  useEffect(() => {
    document.title = resolvedTitle;
    const updateMeta = (name: string, content: string, attr = 'name') => {
      if (!content) return;
      let el = document.querySelector(`meta[${attr}="${name}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, name);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };
    updateMeta('description', resolvedDesc);
    updateMeta('og:title', resolvedTitle, 'property');
    updateMeta('og:description', resolvedDesc, 'property');
    if (ogImage) updateMeta('og:image', ogImage, 'property');
  }, [resolvedTitle, resolvedDesc, ogImage]);

  return null;
};
