import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';
import { WebsiteSettings } from '../types';

const defaultSettings: WebsiteSettings = {
  brandName: 'Northway Architects & Interiors',
  shortName: 'NORTHWAY',
  tagline: 'An integrated architecture, interior design and construction company that brings every stage of creating a space together.',
  email: 'info@northwayarchitects.com',
  phone: '+91 80476 80306',
  whatsappNumber: '918047680306',
  whatsappDefaultMessage: 'Hello Northway Team, I would like to discuss my project.',
  offices: [
    {
      label: 'Pune Studio',
      address: '1098/9B, Rachana Regency, Ground Floor, Near Post Office, Model Colony, Shivajinagar',
      city: 'Pune',
      pincode: '411016',
    },
  ],
  socialLinks: {},
  hero: {
    eyebrow: 'PUNE · ARCHITECTURE · INTERIORS · CONSTRUCTION',
    headline: 'Spaces that inspire. Structures that last.',
    subheadline: 'From architectural planning and turnkey interior execution to curated materials and skilled site teams — all under one roof.',
    backgroundImage: '/samples/hero-villa.jpg',
    primaryCtaLabel: 'Explore Projects',
    secondaryCtaLabel: 'Enquire Now',
  },
  aboutPreview: {
    eyebrow: 'THE PRACTICE',
    headline: 'Bridging architectural drawings with disciplined on-site execution.',
    description: 'Founded by Ar. Shriniket Shinde, Ar. Ganesh Thube, and Ar. Darshan Jadhav in Pune.',
    image: '/samples/interior-living.jpg',
  },
  ecosystemSection: {
    eyebrow: 'INTEGRATED ECOSYSTEM',
    headline: 'Everything you need to create a space. All under one roof.',
    description: 'Architects, interior designers, skilled execution teams, material providers, and manufacturers coordinated through one seamless studio.',
  },
  processSteps: [],
  careerOpenings: [],
  footer: {
    intro: 'Integrated architecture, turnkey interior design, and construction studio in Pune.',
    copyright: '© Northway Architects & Interiors. All rights reserved.',
  },
  seoDefaults: {
    metaTitle: 'Northway Architects & Interiors',
    metaDescription: 'Integrated Architecture, Interior Design & Construction Studio in Pune.',
  },
};

interface SettingsContextValue {
  settings: WebsiteSettings;
  refreshSettings: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextValue>({
  settings: defaultSettings,
  refreshSettings: async () => {},
});

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<WebsiteSettings>(defaultSettings);

  const refreshSettings = async () => {
    try {
      const res = await api.get('/settings');
      if (res.data?.data) {
        setSettings((prev) => ({ ...prev, ...res.data.data }));
      }
    } catch {
      // Fallback to default settings silently if server is offline
    }
  };

  useEffect(() => {
    refreshSettings();
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, refreshSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);
