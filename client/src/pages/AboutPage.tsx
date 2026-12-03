import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PublicLayout } from '../components/layout/PublicLayout';
import { SeoHead } from '../components/common/SeoHead';
import { Reveal } from '../components/common/Reveal';
import { useSettings } from '../context/SettingsContext';
import { api, resolveAssetUrl } from '../services/api';
import { TeamMember } from '../types';

export const AboutPage: React.FC = () => {
  const { settings } = useSettings();
  const [pageData, setPageData] = useState<any>(null);
  const [team, setTeam] = useState<TeamMember[]>([]);

  useEffect(() => {
    Promise.allSettled([api.get('/pages/about'), api.get('/team')]).then(([pRes, tRes]) => {
      if (pRes.status === 'fulfilled') setPageData(pRes.value.data.data);
      if (tRes.status === 'fulfilled') setTeam(tRes.value.data.data || []);
    });
  }, []);

  const sections = pageData?.sections || {};

  return (
    <PublicLayout>
      <SeoHead title="About Us" description={sections.story || settings.tagline} />

      <section className="py-20 md:py-28 max-w-[1440px] mx-auto px-6 md:px-12">
        <p className="text-xs uppercase tracking-[0.25em] text-[#A66B50]">About Northway</p>
        <h1 className="font-display text-4xl md:text-6xl font-medium mt-4 max-w-4xl leading-[1.08]">
          {pageData?.title || 'Northway Architects & Interiors'}
        </h1>
        <p className="mt-6 text-lg text-[#77736C] max-w-2xl leading-relaxed">
          {sections.story ||
            'Established in 2020 by Ar. Shriniket Shinde, Ar. Ganesh Thube, and Ar. Darshan Jadhav, Northway delivers integrated architecture, interior design, and turnkey construction.'}
        </p>

        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 aspect-[16/10] bg-[#171717] overflow-hidden">
            <img
              src={resolveAssetUrl(settings.aboutPreview?.image) || '/samples/interior-living.jpg'}
              alt="Northway Studio"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-5 space-y-8">
            <div className="border-t border-[#202020]/15 pt-6">
              <h2 className="text-xs uppercase tracking-[0.22em] text-[#A66B50] mb-2">Vision</h2>
              <p className="text-base text-[#202020] leading-relaxed">{sections.vision}</p>
            </div>
            <div className="border-t border-[#202020]/15 pt-6">
              <h2 className="text-xs uppercase tracking-[0.22em] text-[#A66B50] mb-2">Mission</h2>
              <p className="text-base text-[#202020] leading-relaxed">{sections.mission}</p>
            </div>
            <div className="border-t border-[#202020]/15 pt-6">
              <h2 className="text-xs uppercase tracking-[0.22em] text-[#A66B50] mb-2">
                Design Philosophy
              </h2>
              <p className="text-base text-[#77736C] leading-relaxed">{sections.philosophy}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Northway */}
      {sections.whyChooseUs && (
        <section className="py-20 bg-[#171717] text-[#F5F3EE]">
          <div className="max-w-[1440px] mx-auto px-6 md:px-12">
            <p className="text-xs uppercase tracking-[0.25em] text-[#A66B50] mb-10">
              Why Choose Northway
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {sections.whyChooseUs.map((item: any, idx: number) => (
                <Reveal key={idx} delay={idx * 0.08} className="border-t border-white/15 pt-6 space-y-3">
                  <span className="editorial-serif text-3xl text-[#A66B50]">0{idx + 1}</span>
                  <h3 className="font-display text-xl font-medium">{item.title}</h3>
                  <p className="text-sm text-[#F5F3EE]/70 leading-relaxed">{item.description}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Leadership & Team */}
      <section className="py-24 max-w-[1440px] mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-[#A66B50]">Leadership & Team</p>
            <h2 className="font-display text-3xl md:text-5xl font-medium mt-3">
              The architects driving design and execution.
            </h2>
          </div>
          <Link
            to="/ecosystem"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] border border-[#202020]/25 px-6 py-3.5 hover:bg-[#171717] hover:text-white transition-colors"
          >
            View Full Ecosystem <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {team.map((member) => (
            <div key={member._id} className="bg-white border border-[#202020]/10 p-8 space-y-4">
              {member.photo ? (
                <img
                  src={resolveAssetUrl(member.photo)}
                  alt={member.name}
                  className="w-20 h-20 object-cover"
                />
              ) : (
                <div className="w-16 h-16 bg-[#171717] text-[#F5F3EE] flex items-center justify-center font-display text-lg">
                  {member.name
                    .split(' ')
                    .slice(0, 2)
                    .map((n) => n[0])
                    .join('')}
                </div>
              )}
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#A66B50]">
                  {member.designation}
                </p>
                <h3 className="font-display text-2xl font-medium mt-1">{member.name}</h3>
                {member.specialisation && (
                  <p className="text-xs text-[#77736C] mt-1">{member.specialisation}</p>
                )}
              </div>
              {member.bio && (
                <p className="text-sm text-[#77736C] leading-relaxed">{member.bio}</p>
              )}
            </div>
          ))}
        </div>
      </section>
    </PublicLayout>
  );
};
