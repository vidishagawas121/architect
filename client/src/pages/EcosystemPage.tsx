import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { PublicLayout } from '../components/layout/PublicLayout';
import { SeoHead } from '../components/common/SeoHead';
import { api, resolveAssetUrl } from '../services/api';
import { TeamMember, WorkerItem, SupplierItem, ManufacturerItem } from '../types';

export const EcosystemPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'all';
  const [data, setData] = useState<{
    team: TeamMember[];
    workers: WorkerItem[];
    suppliers: SupplierItem[];
    manufacturers: ManufacturerItem[];
  }>({ team: [], workers: [], suppliers: [], manufacturers: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/ecosystem')
      .then((res) => setData(res.data.data || { team: [], workers: [], suppliers: [], manufacturers: [] }))
      .finally(() => setLoading(false));
  }, []);

  const tabs = [
    { key: 'all', label: 'All Under One Roof' },
    { key: 'team', label: `Architects & Designers (${data.team.length})` },
    { key: 'workers', label: `Execution Teams & Workers (${data.workers.length})` },
    { key: 'suppliers', label: `Material Providers (${data.suppliers.length})` },
    { key: 'manufacturers', label: `Manufacturers & Makers (${data.manufacturers.length})` },
  ];

  return (
    <PublicLayout>
      <SeoHead
        title="All Under One Roof — Team & Partners"
        description="Meet Northway's in-house architects, interior designers, skilled site workers, material suppliers, and custom furniture makers."
      />

      <section className="py-20 bg-[#0D1B2A] text-[#F6F7F9]">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 space-y-6">
          <p className="text-xs uppercase tracking-[0.25em] text-[#8EB4DA]">
            All Under One Roof
          </p>
          <h1 className="font-display text-4xl md:text-6xl font-medium max-w-4xl leading-[1.08]">
            Everything you need to create a space. All under one roof.
          </h1>
          <p className="text-base text-[#F6F7F9]/75 max-w-2xl leading-relaxed">
            From conceptual architecture to factory-finished modular fabrication and skilled on-site
            craftsmanship, Northway coordinates every specialist under single-point accountability.
          </p>
          <div className="inline-flex items-center gap-2 text-xs text-[#F6F7F9]/60 bg-white/5 border border-white/10 px-4 py-2.5">
            <ShieldCheck className="w-4 h-4 text-[#8EB4DA]" />
            <span>
              All project coordination across architects, crews, and partners is managed by Northway
              to protect privacy and guarantee quality control.
            </span>
          </div>
        </div>
      </section>

      <section className="py-12 md:py-16 max-w-[1440px] mx-auto px-5 sm:px-6 md:px-12">
        <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-2 pb-6 md:pb-10 border-b border-[#162235]/10 -mx-5 px-5 sm:mx-0 sm:px-0">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setSearchParams(tab.key === 'all' ? {} : { tab: tab.key })}
              className={`shrink-0 px-4 py-2.5 text-xs uppercase tracking-[0.16em] border transition-colors ${
                activeTab === tab.key
                  ? 'bg-[#0D1B2A] text-white border-[#0D1B2A]'
                  : 'bg-white border-[#162235]/15 hover:border-[#162235]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="py-20 text-center text-sm text-[#59677B]">Loading team & partners directory...</div>
        ) : (
          <div className="mt-12 space-y-20">
            {/* 1. Architects & Designers */}
            {(activeTab === 'all' || activeTab === 'team') && data.team.length > 0 && (
              <div>
                <h2 className="font-display text-3xl font-medium mb-8">Architects & Designers</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {data.team.map((member) => (
                    <div key={member._id} className="bg-white border border-[#162235]/10 p-8 space-y-4">
                      {member.photo && (
                        <img
                          src={resolveAssetUrl(member.photo)}
                          alt={member.name}
                          className="w-20 h-20 object-cover"
                        />
                      )}
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.2em] text-[#1E4E79]">
                          {member.designation}
                        </p>
                        <h3 className="font-display text-2xl font-medium mt-1">{member.name}</h3>
                        <p className="text-xs text-[#59677B] mt-1">{member.specialisation}</p>
                      </div>
                      {member.bio && (
                        <p className="text-sm text-[#59677B] leading-relaxed">{member.bio}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 2. Skilled Workers & Execution Teams */}
            {(activeTab === 'all' || activeTab === 'workers') && data.workers.length > 0 && (
              <div>
                <h2 className="font-display text-3xl font-medium mb-8">
                  Execution Teams & Skilled Craftspeople
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {data.workers.map((w) => (
                    <div key={w._id} className="bg-white border border-[#162235]/10 p-6 space-y-3">
                      <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em]">
                        <span className="text-[#1E4E79]">{w.category.replace(/_/g, ' ')}</span>
                        <span className="bg-[#F6F7F9] px-2 py-0.5 text-[#59677B]">
                          {w.relationshipType.replace('_', ' ')}
                        </span>
                      </div>
                      <h3 className="font-display text-xl font-medium">{w.name}</h3>
                      <p className="text-xs text-[#59677B]">{w.specialisation}</p>
                      {w.skills?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-2">
                          {w.skills.map((skill, idx) => (
                            <span key={idx} className="text-[11px] bg-[#F6F7F9] px-2.5 py-1">
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 3. Material Providers */}
            {(activeTab === 'all' || activeTab === 'suppliers') && data.suppliers.length > 0 && (
              <div>
                <h2 className="font-display text-3xl font-medium mb-8">Material Providers</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {data.suppliers.map((s) => (
                    <div key={s._id} className="bg-white border border-[#162235]/10 p-8 space-y-4">
                      <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em]">
                        <span className="text-[#1E4E79]">{s.category}</span>
                        <span className="text-[#59677B]">{s.location}</span>
                      </div>
                      <h3 className="font-display text-2xl font-medium">{s.name}</h3>
                      {s.description && (
                        <p className="text-sm text-[#59677B] leading-relaxed">{s.description}</p>
                      )}
                      {s.materialsSupplied?.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-2">
                          {s.materialsSupplied.map((m, i) => (
                            <span key={i} className="text-xs bg-[#F6F7F9] px-3 py-1">
                              {m}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4. Manufacturers & Makers */}
            {(activeTab === 'all' || activeTab === 'manufacturers') &&
              data.manufacturers.length > 0 && (
                <div>
                  <h2 className="font-display text-3xl font-medium mb-8">
                    Manufacturers & Custom Makers
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {data.manufacturers.map((m) => (
                      <div key={m._id} className="bg-white border border-[#162235]/10 p-8 space-y-4">
                        <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em]">
                          <span className="text-[#1E4E79]">{m.category.replace(/_/g, ' ')}</span>
                          <span className="text-[#59677B]">{m.location}</span>
                        </div>
                        <h3 className="font-display text-2xl font-medium">{m.name}</h3>
                        {m.description && (
                          <p className="text-sm text-[#59677B] leading-relaxed">{m.description}</p>
                        )}
                        {m.products?.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-2">
                            {m.products.map((prod, i) => (
                              <span key={i} className="text-xs bg-[#F6F7F9] px-3 py-1">
                                {prod}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
          </div>
        )}

        <div className="mt-20 bg-[#0D1B2A] text-[#F6F7F9] p-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="font-display text-2xl font-medium">
              Need an integrated team for your upcoming project?
            </h3>
            <p className="text-sm text-[#F6F7F9]/70 mt-1">
              Connect with Northway to coordinate design, materials, and execution through one team.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 bg-[#1E4E79] text-white px-7 py-3.5 text-xs uppercase tracking-[0.18em] shrink-0"
          >
            Schedule Consultation <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
};
