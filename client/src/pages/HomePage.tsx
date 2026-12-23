import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Layers, Hammer, Palette, Users, MessageCircle } from 'lucide-react';
import { PublicLayout } from '../components/layout/PublicLayout';
import { SeoHead } from '../components/common/SeoHead';
import { Reveal } from '../components/common/Reveal';
import { ProjectCard } from '../components/common/ProjectCard';
import { BeforeAfterSlider } from '../components/common/BeforeAfterSlider';
import {
  SplitTextReveal,
  EyebrowReveal,
  EditorialTextFade,
  ParallaxFrame,
  ArchitecturalMarquee,
} from '../components/common/EditorialMotion';
import { DraftingGridOverlay } from '../components/common/ArchitecturalTouch';
import { useSettings } from '../context/SettingsContext';
import { api, resolveAssetUrl } from '../services/api';
import { Project, ServiceItem, SuccessStory, TestimonialItem } from '../types';
import { getWhatsAppUrl } from '../utils/whatsapp';

export const HomePage: React.FC = () => {
  const { settings } = useSettings();
  const prefersReduced = useReducedMotion();
  const [projects, setProjects] = useState<Project[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [stories, setStories] = useState<SuccessStory[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [leadPairIdx, setLeadPairIdx] = useState(0);

  useEffect(() => {
    Promise.allSettled([
      api.get('/projects?limit=6'),
      api.get('/services'),
      api.get('/success-stories?limit=6'),
      api.get('/testimonials?featured=true&limit=4'),
    ]).then(([projRes, srvRes, storyRes, testRes]) => {
      if (projRes.status === 'fulfilled') setProjects(projRes.value.data.data || []);
      if (srvRes.status === 'fulfilled') setServices(srvRes.value.data.data || []);
      if (storyRes.status === 'fulfilled') setStories(storyRes.value.data.data || []);
      if (testRes.status === 'fulfilled') setTestimonials(testRes.value.data.data || []);
    });
  }, []);

  const featuredProjects = projects.filter((p) => p.isFeatured).slice(0, 4);
  const displayProjects = featuredProjects.length ? featuredProjects : projects.slice(0, 4);
  const hasUsableCover = (p: Project) => {
    const url = p.coverImage?.url?.trim();
    return Boolean(url && !url.startsWith('/uploads/'));
  };
  const architecturalProject =
    projects.find((p) => p.category === 'architecture' && p.isFeatured && hasUsableCover(p)) ||
    projects.find((p) => p.category === 'architecture' && hasUsableCover(p));
  const interiorProject =
    projects.find((p) => p.category === 'interior_design' && p.isFeatured && hasUsableCover(p)) ||
    projects.find((p) => p.category === 'interior_design' && hasUsableCover(p)) ||
    projects.find((p) => p.category === 'turnkey' && hasUsableCover(p));
  const leadStory = stories.find((s) => s.isFeatured) || stories[0];
  const leadPairCount = leadStory
    ? Math.max(leadStory.beforeImages?.length || 0, leadStory.afterImages?.length || 0, 1)
    : 1;
  const activeLeadPairIdx = Math.min(leadPairIdx, leadPairCount - 1);

  const ecosystemPillars = [
    {
      title: 'Architects & Designers',
      subtitle: 'Concepts, Spatial Planning & 3D Visuals',
      desc: 'In-house architects and interior designers guiding planning, Vastu alignment, and working drawings.',
      icon: Layers,
      link: '/ecosystem?tab=team',
    },
    {
      title: 'Execution Teams & Workers',
      subtitle: 'Carpenters, Civil, MEP & Finishing Crews',
      desc: 'Vetted skilled workers across civil masonry, joinery, electrical, plumbing, and surface finishes.',
      icon: Hammer,
      link: '/ecosystem?tab=workers',
    },
    {
      title: 'Material Providers',
      subtitle: 'Stone, Timber, Surfaces & Lighting',
      desc: 'Direct sourcing partnerships for travertine, veneers, quartz, architectural lighting, and hardware.',
      icon: Palette,
      link: '/ecosystem?tab=suppliers',
    },
    {
      title: 'Manufacturers & Makers',
      subtitle: 'Custom Furniture & Modular Fabrication',
      desc: 'Factory-finished modular kitchens, wardrobes, doors, and bespoke metalwork built to studio drawings.',
      icon: Users,
      link: '/ecosystem?tab=manufacturers',
    },
  ];

  return (
    <PublicLayout transparentHero>
      <SeoHead />

      {/* 1. HERO SECTION */}
      <section className="relative min-h-[85svh] md:min-h-[94vh] flex items-end bg-[#0D1B2A] text-[#F6F7F9] overflow-hidden">
        <motion.img
          src={resolveAssetUrl(settings.hero?.backgroundImage) || '/samples/hero-villa.jpg'}
          alt={settings.brandName}
          initial={prefersReduced ? undefined : { scale: 1.09, opacity: 0.4 }}
          animate={prefersReduced ? undefined : { scale: 1, opacity: 0.86 }}
          transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 w-full h-full object-cover brightness-[0.93] saturate-[0.90] contrast-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D1B2A] via-[#0D1B2A]/50 to-[#0D1B2A]/25" />
        <DraftingGridOverlay dark />

        {/* Subtle Architectural Coordinates HUD */}
        <div className="hidden lg:flex items-center justify-between absolute top-24 left-12 right-12 z-10 text-[10px] font-mono tracking-[0.22em] text-[#F6F7F9]/45 pointer-events-none">
          <span>18°31&apos;N 73°51&apos;E · PUNE OFFICE</span>
          <span>ELEV. +0.00 M // SCALE 1:50</span>
        </div>

        <div className="relative z-10 max-w-[1440px] mx-auto w-full px-5 sm:px-6 md:px-12 pb-12 sm:pb-16 md:pb-24 pt-28 md:pt-36 flex flex-col md:flex-row md:items-end justify-between gap-10">
          <div className="max-w-4xl">
            <EyebrowReveal
              immediate
              light
              text={settings.hero?.eyebrow || 'PUNE · ARCHITECTURE · INTERIORS · CONSTRUCTION'}
              className="text-[10px] sm:text-xs uppercase tracking-[0.22em] sm:tracking-[0.28em] text-[#8EB4DA] font-medium mb-4 sm:mb-5"
            />
            <SplitTextReveal
              as="h1"
              immediate
              delay={0.1}
              stagger={0.055}
              text={settings.hero?.headline || 'Spaces that inspire. Structures that last.'}
              className="font-display text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-medium tracking-tight leading-[1.06]"
            />
            <EditorialTextFade immediate delay={0.38}>
              <p className="mt-4 sm:mt-6 text-sm sm:text-base md:text-lg text-[#F6F7F9]/85 max-w-2xl leading-relaxed">
                {settings.hero?.subheadline}
              </p>
            </EditorialTextFade>
            <EditorialTextFade
              immediate
              delay={0.52}
              className="mt-8 sm:mt-10 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4"
            >
              <Link
                to="/projects"
                className="inline-flex items-center justify-center gap-3 bg-[#F6F7F9] text-[#0D1B2A] hover:bg-[#1E4E79] hover:text-white px-7 py-4 text-xs uppercase tracking-[0.2em] font-medium transition-colors duration-300"
              >
                {settings.hero?.primaryCtaLabel || 'Explore Projects'}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-3 border border-[#F6F7F9]/40 text-[#F6F7F9] hover:border-white hover:bg-white/10 px-7 py-4 text-xs uppercase tracking-[0.2em] font-medium transition-colors duration-300"
              >
                {settings.hero?.secondaryCtaLabel || 'Enquire Now'}
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </EditorialTextFade>
          </div>

          <EditorialTextFade
            immediate
            delay={0.7}
            className="hidden md:flex flex-col items-center gap-3 pb-2 shrink-0"
          >
            <span className="text-[10px] uppercase tracking-[0.28em] text-[#F6F7F9]/60 [writing-mode:vertical-rl]">
              Scroll
            </span>
            <motion.span
              animate={prefersReduced ? undefined : { scaleY: [0.3, 1, 0.3], opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              className="w-[1px] h-14 bg-[#8EB4DA] origin-top"
            />
          </EditorialTextFade>
        </div>
      </section>

      {/* KINETIC DISCIPLINE TICKER */}
      <ArchitecturalMarquee />

      {/* 2. PRACTICE DISCIPLINE GATEWAYS + EDITORIAL INTRODUCTION */}
      <section className="py-14 md:py-24 max-w-[1440px] mx-auto px-5 sm:px-6 md:px-12">
        {/* DIRECT PORTFOLIO DISCIPLINE GATEWAYS: ARCHITECTURAL & INTERIOR PROJECTS */}
        <div className="pb-14 md:pb-20 border-b border-[#162235]/10">
          <div className="flex items-center justify-between gap-4 mb-6">
            <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#59677B]">
              Browse By Practice Discipline // Direct Index
            </p>
            <span className="md:hidden text-[11px] uppercase tracking-[0.18em] text-[#1E4E79]">
              Swipe →
            </span>
          </div>

          <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar gap-5 -mx-5 px-5 pb-2 md:pb-0 md:mx-0 md:px-0 md:grid md:grid-cols-2 md:gap-8">
            {[
              {
                index: '01 // ARCHITECTURE',
                badge: 'ELEVATIONS & STRUCTURES',
                title: 'Architectural Projects',
                subtitle:
                  'Vastu-aligned private bungalows, group housing clusters, civic structures, and climate-responsive facades.',
                image:
                  resolveAssetUrl(architecturalProject?.coverImage?.url) || '/samples/hero-villa.jpg',
                fallbackImage: '/samples/hero-villa.jpg',
                cta: 'Explore Architectural Projects',
                to: '/projects?category=architecture',
              },
              {
                index: '02 // INTERIORS',
                badge: 'SPACES & TURNKEY MILLWORK',
                title: 'Interior Projects',
                subtitle:
                  'Bespoke residential & commercial interiors — travertine volumes, fluted walnut joinery, and 2700K cove lighting.',
                image:
                  resolveAssetUrl(interiorProject?.coverImage?.url) || '/samples/interior-living.jpg',
                fallbackImage: '/samples/interior-living.jpg',
                cta: 'Explore Interior Projects',
                to: '/projects?category=interior_design',
              },
            ].map((track, idx) => (
              <Reveal
                key={track.to}
                delay={idx * 0.08}
                className="shrink-0 w-[84vw] sm:w-[70vw] md:w-auto snap-start"
              >
                <Link
                  to={track.to}
                  data-cursor="OPEN"
                  className="group relative grid grid-cols-1 sm:grid-cols-12 bg-white border border-[#162235]/12 hover:border-[#1E4E79] shadow-[0_6px_28px_rgba(13,27,42,0.04)] hover:shadow-[0_14px_38px_rgba(13,27,42,0.09)] transition-all duration-300 overflow-hidden h-full"
                >
                  {/* Visual Architectural Thumbnail */}
                  <div className="sm:col-span-5 relative aspect-[16/10] sm:aspect-auto sm:min-h-[210px] overflow-hidden bg-[#0D1B2A]">
                    <img
                      src={track.image}
                      alt={track.title}
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (img.dataset.fallbackApplied) return;
                        img.dataset.fallbackApplied = '1';
                        img.src = track.fallbackImage;
                      }}
                      className="w-full h-full object-cover saturate-[0.94] contrast-[1.03] group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D1B2A]/65 via-[#0D1B2A]/15 to-transparent" />
                    <span className="absolute top-3 left-3 w-3.5 h-3.5 border-l border-t border-[#8EB4DA]/80" />
                    <span className="absolute bottom-3 left-3 bg-[#0D1B2A]/85 border border-white/15 text-[#F6F7F9] text-[10px] font-mono uppercase tracking-[0.16em] px-2.5 py-1 backdrop-blur-sm">
                      {track.badge}
                    </span>
                  </div>

                  {/* Content & Jump Action */}
                  <div className="sm:col-span-7 p-6 sm:p-7 flex flex-col justify-between gap-5">
                    <div className="space-y-2.5">
                      <span className="block text-[10px] font-mono uppercase tracking-[0.22em] text-[#1E4E79]">
                        {track.index}
                      </span>
                      <h3 className="font-display text-2xl font-medium text-[#162235] group-hover:text-[#1E4E79] transition-colors">
                        {track.title}
                      </h3>
                      <p className="text-sm text-[#59677B] leading-relaxed">{track.subtitle}</p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#162235]/10">
                      <span className="text-xs uppercase tracking-[0.18em] font-medium text-[#162235] group-hover:text-[#1E4E79] transition-colors">
                        {track.cta}
                      </span>
                      <span className="w-8 h-8 bg-[#0D1B2A] text-white group-hover:bg-[#1E4E79] flex items-center justify-center transition-colors">
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>

        {/* EDITORIAL PRACTICE INTRODUCTION */}
        <div className="pt-14 md:pt-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <div className="lg:col-span-6 space-y-6">
            <EyebrowReveal
              text={settings.aboutPreview?.eyebrow || 'THE PRACTICE'}
              className="text-xs uppercase tracking-[0.25em] text-[#1E4E79]"
            />
            <SplitTextReveal
              as="h2"
              text={
                settings.aboutPreview?.headline ||
                'Bridging architectural drawings with disciplined on-site execution.'
              }
              className="font-display text-3xl md:text-5xl font-medium leading-[1.12] text-[#162235]"
            />
            <EditorialTextFade delay={0.18}>
              <p className="text-base text-[#59677B] leading-relaxed max-w-xl">
                {settings.aboutPreview?.description}
              </p>
            </EditorialTextFade>
            <EditorialTextFade delay={0.28} className="pt-2">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#162235] border-b border-[#162235] pb-1 hover:text-[#1E4E79] hover:border-[#1E4E79] transition-colors"
              >
                Read Studio Story <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </EditorialTextFade>
          </div>

          <div className="lg:col-span-6">
            <ParallaxFrame
              src={resolveAssetUrl(settings.aboutPreview?.image) || '/samples/interior-living.jpg'}
              alt="Northway Architects & Interiors Studio"
              aspectClass="aspect-[4/3]"
            />
          </div>
        </div>
      </section>

      {/* 3. FEATURED PROJECTS (Asymmetrical Grid) */}
      <section className="py-16 md:py-28 bg-gradient-to-b from-white via-white to-[#F6F7F9] border-t border-[#162235]/10">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 md:mb-14">
            <div>
              <EyebrowReveal
                text="Selected Works"
                className="text-xs uppercase tracking-[0.25em] text-[#1E4E79]"
              />
              <SplitTextReveal
                as="h2"
                text="Architecture, Interiors & Built Environments"
                className="font-display text-3xl md:text-5xl font-medium mt-3"
              />
            </div>
            <EditorialTextFade delay={0.15}>
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] border border-[#162235]/25 px-6 py-3.5 hover:bg-[#0D1B2A] hover:text-white transition-colors self-start"
              >
                View All Projects <ArrowUpRight className="w-4 h-4" />
              </Link>
            </EditorialTextFade>
          </div>

          <div className="md:hidden mb-4 flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-[#59677B]">
            <span>Featured Works</span>
            <span className="text-[#1E4E79]">Swipe →</span>
          </div>

          <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar gap-5 -mx-5 px-5 pb-2 md:pb-0 md:mx-0 md:px-0 md:grid md:grid-cols-12 md:gap-10">
            {displayProjects.map((project, idx) => {
              const colSpan =
                idx === 0
                  ? 'md:col-span-7'
                  : idx === 1
                    ? 'md:col-span-5 md:mt-14'
                    : idx === 2
                      ? 'md:col-span-5'
                      : 'md:col-span-7 md:-mt-8';
              const aspect = idx === 0 || idx === 3 ? 'aspect-[16/10]' : 'aspect-[4/3]';
              return (
                <Reveal
                  key={project._id}
                  delay={idx * 0.08}
                  className={`shrink-0 w-[84vw] sm:w-[68vw] md:w-auto snap-start ${colSpan}`}
                >
                  <ProjectCard project={project} aspectClass={aspect} />
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. OUR EXPERTISE (Architecture, Interior Design, Construction) */}
      <section className="py-16 md:py-28 max-w-[1440px] mx-auto px-5 sm:px-6 md:px-12">
        <div className="max-w-2xl mb-12 md:mb-16">
          <EyebrowReveal
            text="Our Expertise"
            className="text-xs uppercase tracking-[0.25em] text-[#1E4E79]"
          />
          <SplitTextReveal
            as="h2"
            text="Three integrated disciplines. One cohesive studio."
            className="font-display text-3xl md:text-5xl font-medium mt-3"
          />
        </div>

        <div className="md:hidden mb-4 flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-[#59677B]">
          <span>Disciplines</span>
          <span className="text-[#1E4E79]">Swipe →</span>
        </div>

        <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar gap-5 -mx-5 px-5 pb-2 md:pb-0 md:mx-0 md:px-0 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-8 lg:gap-10">
          {services.map((srv, idx) => (
            <Reveal
              key={srv._id}
              delay={idx * 0.1}
              className="shrink-0 w-[84vw] sm:w-[68vw] md:w-auto snap-start group flex flex-col justify-between bg-white border border-[#162235]/10 shadow-[0_6px_28px_rgba(13,27,42,0.04)] hover:shadow-[0_14px_36px_rgba(13,27,42,0.08)] hover:border-[#1E4E79]/50 transition-all"
            >
              <div>
                <div className="relative aspect-[16/10] overflow-hidden bg-[#0D1B2A]">
                  <img
                    src={resolveAssetUrl(srv.coverImage) || '/samples/commercial-facade.jpg'}
                    alt={srv.title}
                    className="w-full h-full object-cover saturate-[0.93] contrast-[1.03] group-hover:scale-[1.04] transition-transform duration-700"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D1B2A]/25 via-transparent to-transparent" />
                </div>
                <div className="p-6 sm:p-8 space-y-4">
                  <span className="text-[11px] uppercase tracking-[0.22em] text-[#1E4E79]">
                    0{idx + 1} · {srv.category.replace('_', ' ')}
                  </span>
                  <h3 className="font-display text-2xl font-medium group-hover:text-[#1E4E79] transition-colors">
                    {srv.title}
                  </h3>
                  <p className="text-sm text-[#59677B] leading-relaxed">{srv.summary}</p>
                  {srv.subcategories && srv.subcategories.length > 0 && (
                    <ul className="pt-2 space-y-1.5 border-t border-[#162235]/10">
                      {srv.subcategories.slice(0, 4).map((sub, sIdx) => (
                        <li key={sIdx} className="text-xs text-[#162235]/80 flex items-center gap-2">
                          <span className="w-1 h-1 bg-[#1E4E79]" />
                          {sub.title}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
              <div className="px-6 sm:px-8 pb-7 sm:pb-8">
                <Link
                  to={`/services/${srv.category === 'interior_design' ? 'interior-design' : srv.category}`}
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#162235] hover:text-[#1E4E79] transition-colors"
                >
                  Explore Service <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 5. EVERYTHING UNDER ONE ROOF (Dark Cinematic Section) */}
      <section className="relative py-16 md:py-28 bg-[#0D1B2A] text-[#F6F7F9] overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(30,78,121,0.34),transparent_68%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#8EB4DA]/35 to-transparent" />
        <DraftingGridOverlay dark />
        <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-6 md:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-10 mb-12 md:mb-16 items-end">
            <div className="lg:col-span-7 space-y-4">
              <EyebrowReveal
                light
                text={settings.ecosystemSection?.eyebrow || 'ALL UNDER ONE ROOF'}
                className="text-xs uppercase tracking-[0.25em] text-[#8EB4DA]"
              />
              <SplitTextReveal
                as="h2"
                text={
                  settings.ecosystemSection?.headline ||
                  'Everything you need to create a space. All under one roof.'
                }
                className="font-display text-3xl md:text-5xl font-medium leading-[1.12]"
              />
            </div>
            <EditorialTextFade delay={0.2} className="lg:col-span-5 space-y-5">
              <p className="text-sm md:text-base text-[#F6F7F9]/70 leading-relaxed">
                {settings.ecosystemSection?.description}
              </p>
              <Link
                to="/ecosystem"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#8EB4DA] hover:text-white transition-colors"
              >
                Meet Our Team & Partners <ArrowRight className="w-4 h-4" />
              </Link>
            </EditorialTextFade>
          </div>

          <div className="md:hidden mb-4 flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-[#F6F7F9]/60">
            <span>4 Integrated Pillars</span>
            <span className="text-[#8EB4DA]">Swipe →</span>
          </div>

          <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar gap-4 -mx-5 px-5 pb-2 md:pb-0 md:mx-0 md:px-0 md:grid md:grid-cols-2 lg:grid-cols-4 md:gap-6">
            {ecosystemPillars.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <Reveal
                  key={pillar.title}
                  delay={idx * 0.08}
                  className="shrink-0 w-[80vw] sm:w-[60vw] md:w-auto snap-start"
                >
                  <Link
                    to={pillar.link}
                    className="block h-full bg-white/[0.04] border border-white/10 hover:border-[#8EB4DA] hover:-translate-y-1 p-7 sm:p-8 transition-all duration-300 group"
                  >
                    <Icon className="w-6 h-6 text-[#8EB4DA] mb-6" />
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#F6F7F9]/50 mb-2">
                      {pillar.subtitle}
                    </p>
                    <h3 className="font-display text-xl font-medium mb-3 group-hover:text-[#8EB4DA] transition-colors">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-[#F6F7F9]/65 leading-relaxed">{pillar.desc}</p>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. SUCCESS STORIES (Before & After Comparison) */}
      {leadStory && (
        <section className="py-16 md:py-28 max-w-[1440px] mx-auto px-5 sm:px-6 md:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 md:mb-14">
            <div>
              <EyebrowReveal
                text="From Vision to Reality"
                className="text-xs uppercase tracking-[0.25em] text-[#1E4E79]"
              />
              <SplitTextReveal
                as="h2"
                text="Success Stories & Transformations"
                className="font-display text-3xl md:text-5xl font-medium mt-3"
              />
            </div>
            <EditorialTextFade delay={0.15}>
              <Link
                to="/success-stories"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] border border-[#162235]/25 px-6 py-3.5 hover:bg-[#0D1B2A] hover:text-white transition-colors self-start"
              >
                Explore Success Stories <ArrowUpRight className="w-4 h-4" />
              </Link>
            </EditorialTextFade>
          </div>

          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center bg-white border border-[#162235]/10 shadow-[0_12px_40px_rgba(13,27,42,0.05)] p-5 sm:p-6 md:p-10">
            <div className="lg:col-span-7 space-y-3">
              <BeforeAfterSlider
                beforeUrl={
                  leadStory.beforeImages?.[activeLeadPairIdx]?.url ||
                  leadStory.beforeImages?.[0]?.url ||
                  '/samples/story-before.svg'
                }
                afterUrl={
                  leadStory.afterImages?.[activeLeadPairIdx]?.url ||
                  leadStory.afterImages?.[0]?.url ||
                  '/samples/story-after.svg'
                }
              />
              {leadPairCount > 1 && (
                <div className="flex items-center justify-end gap-1.5">
                  {Array.from({ length: leadPairCount }, (_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setLeadPairIdx(idx)}
                      className={`px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider border transition-colors ${activeLeadPairIdx === idx
                        ? 'bg-[#0D1B2A] text-white border-[#0D1B2A]'
                        : 'bg-white text-[#59677B] border-[#162235]/20 hover:border-[#1E4E79]'
                        }`}
                    >
                      View 0{idx + 1}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="lg:col-span-5 space-y-5">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#1E4E79]">
                {leadStory.category} · {leadStory.location}
              </p>
              <SplitTextReveal
                as="h3"
                text={leadStory.title}
                className="font-display text-2xl md:text-3xl font-medium leading-snug"
              />
              <EditorialTextFade delay={0.12} className="space-y-4">
                <p className="text-sm text-[#59677B] leading-relaxed">
                  <strong className="text-[#162235]">Challenge:</strong> {leadStory.challenges}
                </p>
                <p className="text-sm text-[#59677B] leading-relaxed">
                  <strong className="text-[#162235]">Outcome:</strong> {leadStory.finalOutcome}
                </p>
              </EditorialTextFade>
              <div className="pt-2">
                <Link
                  to={`/success-stories/${leadStory.slug}`}
                  className="inline-flex items-center gap-2 bg-[#0D1B2A] text-white px-6 py-3.5 text-xs uppercase tracking-[0.18em] hover:bg-[#1E4E79] transition-colors"
                >
                  Read Full Case Study <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </Reveal>
        </section>
      )}

      {/* 7. HORIZONTAL PROJECT SHOWCASE */}
      {projects.length > 0 && (
        <section className="py-12 md:py-16 bg-gradient-to-b from-[#EBEFF4]/75 via-[#F1F4F8] to-[#F6F7F9] border-t border-[#162235]/10 overflow-hidden">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-12 mb-6 md:mb-8 flex flex-wrap items-center justify-between gap-2">
            <EyebrowReveal
              text="Portfolio Reel — Swipe →"
              className="text-[11px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.25em] text-[#59677B]"
            />
            <Link to="/projects" className="text-[11px] sm:text-xs uppercase tracking-[0.18em] text-[#1E4E79] hover:underline">
              All Projects →
            </Link>
          </div>
          <div className="flex gap-4 sm:gap-6 overflow-x-auto snap-x snap-mandatory no-scrollbar px-5 sm:px-6 md:px-12 pb-4">
            {projects.map((p) => {
              const fallbackImg =
                p.category === 'interior_design'
                  ? '/samples/interior-living.jpg'
                  : '/samples/hero-villa.jpg';
              const resolvedImg = resolveAssetUrl(p.coverImage?.url);
              const imgSrc =
                resolvedImg && !resolvedImg.includes('/uploads/') ? resolvedImg : fallbackImg;
              return (
                <Link
                  key={p._id}
                  to={`/projects/${p.slug}`}
                  data-cursor="VIEW"
                  className="shrink-0 w-[82vw] sm:w-[380px] snap-start group"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-[#0D1B2A] ring-1 ring-inset ring-[#162235]/10">
                    <img
                      src={imgSrc}
                      alt={p.title}
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (img.dataset.fallbackApplied) return;
                        img.dataset.fallbackApplied = '1';
                        img.src = fallbackImg;
                      }}
                      className="w-full h-full object-cover saturate-[0.94] contrast-[1.03] group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                  <div className="pt-3 flex items-baseline justify-between gap-3">
                    <span className="font-display text-base sm:text-lg font-medium group-hover:text-[#1E4E79] truncate transition-colors">
                      {p.title}
                    </span>
                    <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-[#59677B] shrink-0">
                      {p.location}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* 8. OUR PROCESS */}
      {settings.processSteps && settings.processSteps.length > 0 && (
        <section className="py-16 md:py-28 max-w-[1440px] mx-auto px-5 sm:px-6 md:px-12">
          <div className="max-w-2xl mb-10 md:mb-16">
            <EyebrowReveal
              text="Our Process"
              className="text-xs uppercase tracking-[0.25em] text-[#1E4E79]"
            />
            <SplitTextReveal
              as="h2"
              text="From site visit to final handover."
              className="font-display text-3xl md:text-5xl font-medium mt-3"
            />
          </div>
          <div className="md:hidden mb-4 flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-[#59677B]">
            <span>5 Execution Stages</span>
            <span className="text-[#1E4E79]">Swipe →</span>
          </div>
          <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar gap-5 -mx-5 px-5 pb-2 md:pb-0 md:mx-0 md:px-0 md:grid md:grid-cols-3 lg:grid-cols-5 md:gap-6">
            {settings.processSteps.map((step, i) => (
              <motion.div
                key={i}
                initial={prefersReduced ? undefined : { opacity: 0, y: 20 }}
                whileInView={prefersReduced ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="shrink-0 w-[76vw] sm:w-[54vw] md:w-auto snap-start relative pt-6 group bg-white/60 md:bg-transparent p-5 md:p-0 border border-[#162235]/10 md:border-0"
              >
                <motion.span
                  initial={prefersReduced ? undefined : { scaleX: 0 }}
                  whileInView={prefersReduced ? undefined : { scaleX: 1 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.7, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute top-0 left-0 right-0 h-[2px] bg-[#162235]/15 group-hover:bg-[#1E4E79] origin-left transition-colors"
                />
                <span className="editorial-serif text-4xl text-[#1E4E79] block mb-4">
                  {step.stepNumber}
                </span>
                <h3 className="font-display text-lg font-medium mb-2 group-hover:text-[#1E4E79] transition-colors">
                  {step.title}
                </h3>
                <p className="text-sm text-[#59677B] leading-relaxed">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* 9. TESTIMONIALS */}
      {testimonials.length > 0 && (
        <section className="py-16 md:py-24 bg-gradient-to-b from-white to-[#F6F7F9] border-t border-[#162235]/10">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-12">
            <div className="flex items-center justify-between mb-6 md:mb-10">
              <EyebrowReveal
                text="Client Perspectives"
                className="text-xs uppercase tracking-[0.25em] text-[#1E4E79]"
              />
              <span className="md:hidden text-[11px] uppercase tracking-[0.18em] text-[#1E4E79]">
                Swipe →
              </span>
            </div>
            <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar gap-5 -mx-5 px-5 pb-2 md:pb-0 md:mx-0 md:px-0 md:grid md:grid-cols-2 md:gap-10">
              {testimonials.map((t, idx) => (
                <Reveal
                  key={t._id}
                  delay={idx * 0.1}
                  className="shrink-0 w-[85vw] sm:w-[70vw] md:w-auto snap-start bg-white border border-[#162235]/10 shadow-[0_8px_28px_rgba(13,27,42,0.04)] p-6 sm:p-8 md:p-10 space-y-5"
                >
                  <p className="editorial-serif text-2xl md:text-3xl leading-snug text-[#162235]">
                    “{t.quote}”
                  </p>
                  <div className="flex items-center justify-between pt-4 border-t border-[#162235]/10">
                    <div>
                      <p className="font-display font-medium text-sm">{t.clientName}</p>
                      <p className="text-xs text-[#59677B]">{t.designationOrLocation}</p>
                    </div>
                    {t.isSampleContent && (
                      <span className="text-[10px] uppercase tracking-[0.18em] px-2.5 py-1 bg-white text-[#59677B]">
                        Sample Placeholder
                      </span>
                    )}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 10. FINAL CTA */}
      <section className="relative py-20 md:py-32 bg-[#0D1B2A] text-[#F6F7F9] overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(30,78,121,0.28),transparent_68%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#8EB4DA]/35 to-transparent" />
        <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-6 md:px-12 text-center space-y-6 md:space-y-8">
          <EditorialTextFade>
            <p className="text-xs uppercase tracking-[0.28em] text-[#8EB4DA]">Start a Conversation</p>
          </EditorialTextFade>
          <SplitTextReveal
            as="h2"
            text="Have a space in mind? Let's create something meaningful."
            className="font-display text-3xl sm:text-5xl md:text-6xl font-medium max-w-3xl mx-auto leading-tight"
          />
          <EditorialTextFade
            delay={0.25}
            className="flex flex-col sm:flex-row flex-wrap justify-center gap-3 sm:gap-4 pt-4"
          >
            <a
              href={getWhatsAppUrl(settings.whatsappNumber, settings.whatsappDefaultMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 border border-white/30 text-white hover:border-white px-8 py-4 text-xs uppercase tracking-[0.2em] transition-colors"
            >
              <MessageCircle className="w-4 h-4" /> WhatsApp Us
            </a>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 bg-[#1E4E79] text-white hover:bg-[#163A5C] px-8 py-4 text-xs uppercase tracking-[0.2em] transition-colors"
            >
              Book a Consultation <ArrowRight className="w-4 h-4" />
            </Link>
          </EditorialTextFade>
        </div>
      </section>
    </PublicLayout>
  );
};
