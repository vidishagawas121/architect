import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Sun, Moon, ArrowRight, Compass, Layers } from 'lucide-react';
import { EyebrowReveal, SplitTextReveal, EditorialTextFade } from './EditorialMotion';

interface MaterialSwatch {
  role: string;
  name: string;
  finish: string;
  image: string;
  hex: string;
}

interface SpatialMood {
  id: string;
  code: string;
  title: string;
  typology: string;
  description: string;
  previewImage: string;
  swatches: MaterialSwatch[];
}

const SPATIAL_MOODS: SpatialMood[] = [
  {
    id: 'travertine-walnut',
    code: 'PALETTE // 01',
    title: 'Warm Travertine & Smoked Walnut',
    typology: 'Living Volumes & Private Bungalows',
    description:
      'Linear-veined honed travertine slabs grounded by fluted smoked walnut joinery and shadow-gap plaster ceilings — tactile serenity tailored for Indian daylight.',
    previewImage: '/samples/interior-living.jpg',
    swatches: [
      {
        role: 'Primary Flooring',
        name: 'Honed Roman Travertine',
        finish: '18mm Matte Honed',
        image: '/samples/material-travertine.jpg',
        hex: '#EAE3D5',
      },
      {
        role: 'Architectural Millwork',
        name: 'Fluted Smoked Walnut',
        finish: 'Open-Grain Matte PU',
        image: '/samples/material-walnut.jpg',
        hex: '#5D402D',
      },
      {
        role: 'Illumination',
        name: '2700K Brass Linear',
        finish: 'Hairline Champagne',
        image: '/samples/material-brass-lighting.jpg',
        hex: '#C49A62',
      },
    ],
  },
  {
    id: 'terracotta-brass',
    code: 'PALETTE // 02',
    title: 'Terracotta Mineral & Brushed Brass',
    typology: 'Double-Height Foyers & Lounge Courts',
    description:
      'Hand-troweled breathable lime plaster in muted earth tones paired with warm brushed brass architectural lighting and exposed timber soffits.',
    previewImage: '/samples/hero-villa.jpg',
    swatches: [
      {
        role: 'Feature Wall',
        name: 'Terracotta Lime Plaster',
        finish: 'Hand-Troweled Velvet',
        image: '/samples/material-terracotta-plaster.jpg',
        hex: '#1E4E79',
      },
      {
        role: 'Lighting Accent',
        name: 'Linear Brass Profile',
        finish: 'CRI 95+ Warm Wash',
        image: '/samples/material-brass-lighting.jpg',
        hex: '#B88D56',
      },
      {
        role: 'Stone Plinth',
        name: 'Roman Travertine',
        finish: 'Honed Matte Cut',
        image: '/samples/material-travertine.jpg',
        hex: '#DFD6C5',
      },
    ],
  },
  {
    id: 'pietra-minimal',
    code: 'PALETTE // 03',
    title: 'Honed Pietra & Architectural Millwork',
    typology: 'Turnkey Kitchens & Executive Suites',
    description:
      'Sweeping veined Pietra quartz islands engineered for heavy daily use, contrasted against precision CNC walnut cabinetry and diffused profile lighting.',
    previewImage: '/samples/commercial-facade.jpg',
    swatches: [
      {
        role: 'Countertop & Island',
        name: 'Honed Pietra Quartz',
        finish: '20mm Satin Honed',
        image: '/samples/material-pietra-quartz.jpg',
        hex: '#EFECE6',
      },
      {
        role: 'Cabinetry Facade',
        name: 'Fluted Walnut Veneer',
        finish: 'BWP Marine Core',
        image: '/samples/material-walnut.jpg',
        hex: '#4E3525',
      },
      {
        role: 'Wall Envelope',
        name: 'Mineral Earth Plaster',
        finish: 'Low-VOC Matte',
        image: '/samples/material-terracotta-plaster.jpg',
        hex: '#9E6248',
      },
    ],
  },
];

export const DraftingGridOverlay: React.FC<{ dark?: boolean }> = ({ dark = false }) => {
  const lineClass = dark ? 'bg-white/[0.05]' : 'bg-[#162235]/[0.05]';
  const tickClass = dark ? 'text-white/25' : 'text-[#162235]/25';

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className={`absolute top-0 bottom-0 left-[8%] w-[1px] ${lineClass}`} />
      <div className={`absolute top-0 bottom-0 right-[8%] w-[1px] ${lineClass}`} />
      <div className={`hidden md:block absolute top-0 bottom-0 left-1/2 w-[1px] ${lineClass}`} />
      <div className={`absolute left-0 right-0 top-16 h-[1px] ${lineClass}`} />
      <div className={`absolute left-0 right-0 bottom-16 h-[1px] ${lineClass}`} />
      <span className={`hidden sm:block absolute top-[54px] left-[calc(8%-5px)] text-xs font-mono ${tickClass}`}>
        +
      </span>
      <span className={`hidden sm:block absolute top-[54px] right-[calc(8%-5px)] text-xs font-mono ${tickClass}`}>
        +
      </span>
    </div>
  );
};

export const ArchitecturalScrollRuler: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const indicatorTop = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  if (prefersReduced) return null;

  return (
    <aside
      aria-hidden="true"
      className="hidden xl:flex fixed right-4 top-1/2 -translate-y-1/2 z-30 flex-col items-center gap-2 pointer-events-none select-none"
    >
      <span className="text-[9px] font-mono tracking-[0.2em] text-[#59677B] [writing-mode:vertical-rl]">
        EL. 00
      </span>
      <div className="relative w-[1px] h-32 bg-[#162235]/15">
        {/* Drafting scale ticks */}
        {[0, 25, 50, 75, 100].map((pct) => (
          <span
            key={pct}
            style={{ top: `${pct}%` }}
            className="absolute -left-1 w-2 h-[1px] bg-[#162235]/20"
          />
        ))}
        <motion.span
          style={{ top: indicatorTop }}
          className="absolute -left-[3px] -translate-y-1/2 w-[7px] h-[7px] bg-[#1E4E79] rotate-45"
        />
      </div>
      <span className="text-[9px] font-mono tracking-[0.2em] text-[#59677B] [writing-mode:vertical-rl]">
        SECT. A
      </span>
    </aside>
  );
};

export const MaterialAtelierSection: React.FC = () => {
  const [activeMoodIdx, setActiveMoodIdx] = useState(0);
  const [lightingMode, setLightingMode] = useState<'daylight' | 'warm'>('daylight');
  const mood = SPATIAL_MOODS[activeMoodIdx];

  return (
    <section className="relative py-16 md:py-28 bg-gradient-to-b from-[#EBEFF4]/80 via-[#F2F4F8] to-[#F6F7F9] border-t border-[#162235]/10 overflow-hidden">
      <DraftingGridOverlay />

      <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-6 md:px-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 md:mb-14">
          <div className="space-y-3 max-w-2xl">
            <EyebrowReveal
              text="Interior Design Atelier · Interactive Material Board"
              className="text-xs uppercase tracking-[0.24em] text-[#1E4E79]"
            />
            <SplitTextReveal
              as="h2"
              text="Test surface palettes & architectural light before a single wall is built."
              className="font-display text-3xl md:text-5xl font-medium leading-[1.1]"
            />
          </div>

          {/* Lighting Temperature Toggle */}
          <EditorialTextFade className="flex flex-col items-start lg:items-end gap-2">
            <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#59677B]">
              Simulate Lighting Temperature
            </span>
            <div className="inline-flex bg-white border border-[#162235]/15 p-1">
              <button
                type="button"
                onClick={() => setLightingMode('daylight')}
                className={`inline-flex items-center gap-2 px-4 py-2 text-[11px] uppercase tracking-[0.16em] transition-colors ${
                  lightingMode === 'daylight'
                    ? 'bg-[#0D1B2A] text-white'
                    : 'text-[#59677B] hover:text-[#162235]'
                }`}
              >
                <Sun className="w-3.5 h-3.5" /> 5000K Daylight
              </button>
              <button
                type="button"
                onClick={() => setLightingMode('warm')}
                className={`inline-flex items-center gap-2 px-4 py-2 text-[11px] uppercase tracking-[0.16em] transition-colors ${
                  lightingMode === 'warm'
                    ? 'bg-[#1E4E79] text-white'
                    : 'text-[#59677B] hover:text-[#162235]'
                }`}
              >
                <Moon className="w-3.5 h-3.5" /> 2700K Cove Glow
              </button>
            </div>
          </EditorialTextFade>
        </div>

        {/* Palette Selector Tabs */}
        <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar md:flex-wrap gap-2.5 mb-8 pb-1 -mx-5 px-5 md:mx-0 md:px-0">
          {SPATIAL_MOODS.map((m, idx) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setActiveMoodIdx(idx)}
              className={`shrink-0 px-5 py-3 text-left border transition-all ${
                activeMoodIdx === idx
                  ? 'bg-[#0D1B2A] text-[#F6F7F9] border-[#0D1B2A]'
                  : 'bg-white border-[#162235]/15 hover:border-[#1E4E79]'
              }`}
            >
              <span
                className={`block text-[10px] font-mono tracking-[0.2em] ${
                  activeMoodIdx === idx ? 'text-[#8EB4DA]' : 'text-[#59677B]'
                }`}
              >
                {m.code}
              </span>
              <span className="block font-display text-sm font-medium mt-0.5">{m.title}</span>
            </button>
          ))}
        </div>

        {/* Interactive Board */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-white border border-[#162235]/10 shadow-[0_12px_40px_rgba(13,27,42,0.05)] p-5 sm:p-8 md:p-10">
          {/* Spatial Lighting Preview */}
          <div className="lg:col-span-6 space-y-4">
            <div className="relative aspect-[4/3] overflow-hidden bg-[#0D1B2A] ring-1 ring-inset ring-[#162235]/10">
              <AnimatePresence mode="wait">
                <motion.img
                  key={`${mood.id}-${lightingMode}`}
                  src={mood.previewImage}
                  alt={mood.title}
                  initial={{ opacity: 0.45, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.45 }}
                  transition={{ duration: 0.45 }}
                  className="w-full h-full object-cover transition-all duration-500"
                  style={{
                    filter:
                      lightingMode === 'warm'
                        ? 'sepia(0.08) saturate(1.02) brightness(0.97)'
                        : 'contrast(1.03) brightness(1.02) saturate(0.92)',
                  }}
                />
              </AnimatePresence>

              {/* Architectural HUD Callout */}
              <div className="absolute top-3 left-3 bg-[#0D1B2A]/85 text-[#F6F7F9] px-3 py-1.5 text-[10px] font-mono tracking-[0.18em] uppercase backdrop-blur-sm flex items-center gap-2 border border-white/10">
                <Compass className="w-3 h-3 text-[#8EB4DA]" />
                <span>{lightingMode === 'warm' ? '2700K · Evening Scene' : '5000K · Natural Daylight'}</span>
              </div>

              {/* Corner Registration Marks */}
              <span className="absolute bottom-3 left-3 w-4 h-4 border-l border-b border-white/60" />
              <span className="absolute bottom-3 right-3 w-4 h-4 border-r border-b border-white/60" />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#59677B]">
              <span className="font-mono uppercase tracking-[0.16em]">
                Typology: <strong className="text-[#162235]">{mood.typology}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px]">
                <Layers className="w-3.5 h-3.5 text-[#1E4E79]" />
                {mood.swatches.length} Curated Layers
              </span>
            </div>
          </div>

          {/* Physical Swatch Board */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#1E4E79]">
                {mood.code} · Material Specification
              </p>
              <h3 className="font-display text-2xl md:text-3xl font-medium">{mood.title}</h3>
              <p className="text-sm text-[#59677B] leading-relaxed">{mood.description}</p>
            </div>

            <div className="flex items-center justify-between md:hidden text-[10px] font-mono uppercase tracking-[0.18em] text-[#59677B]">
              <span>Material Swatches</span>
              <span className="text-[#1E4E79]">Swipe →</span>
            </div>
            <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar gap-3.5 -mx-5 px-5 pb-1 md:pb-0 md:mx-0 md:px-0 md:grid md:grid-cols-3 md:gap-4">
              {mood.swatches.map((swatch) => (
                <Link
                  key={swatch.name}
                  to="/materials"
                  data-cursor="INSPECT"
                  className="shrink-0 w-[64vw] sm:w-[44vw] md:w-auto snap-start group border border-[#162235]/10 hover:border-[#1E4E79] transition-colors bg-[#F6F7F9]/50 overflow-hidden"
                >
                  <div className="aspect-[4/3] overflow-hidden relative bg-[#0D1B2A]">
                    <img
                      src={swatch.image}
                      alt={swatch.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      style={{
                        filter:
                          lightingMode === 'warm'
                            ? 'sepia(0.07) brightness(0.97)'
                            : 'contrast(1.02) saturate(0.93) brightness(1.02)',
                      }}
                    />
                    <span
                      style={{ backgroundColor: swatch.hex }}
                      className="absolute bottom-2 right-2 w-4 h-4 rounded-full border border-white shadow"
                    />
                  </div>
                  <div className="p-3 space-y-0.5">
                    <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#1E4E79]">
                      {swatch.role}
                    </p>
                    <p className="font-display text-sm font-medium leading-snug">{swatch.name}</p>
                    <p className="text-[11px] text-[#59677B]">{swatch.finish}</p>
                  </div>
                </Link>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-[#162235]/10">
              <Link
                to={`/contact?service=${encodeURIComponent('Turnkey Interior')}`}
                className="inline-flex items-center justify-center gap-2 bg-[#0D1B2A] text-white px-6 py-3.5 text-xs uppercase tracking-[0.18em] hover:bg-[#1E4E79] transition-colors"
              >
                Specify This Palette <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/materials"
                className="inline-flex items-center justify-center gap-2 border border-[#162235]/20 px-6 py-3.5 text-xs uppercase tracking-[0.18em] hover:border-[#162235]"
              >
                Open Full Material Library
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
