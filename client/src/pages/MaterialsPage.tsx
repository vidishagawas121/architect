import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Search, ArrowLeft, ArrowRight } from 'lucide-react';
import { PublicLayout } from '../components/layout/PublicLayout';
import { SeoHead } from '../components/common/SeoHead';
import { ProjectCard } from '../components/common/ProjectCard';
import { api, resolveAssetUrl } from '../services/api';
import { MaterialCategory, MaterialItem, Project } from '../types';

export const MaterialsPage: React.FC = () => {
  const [categories, setCategories] = useState<MaterialCategory[]>([]);
  const [materials, setMaterials] = useState<MaterialItem[]>([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/material-categories').then((res) => setCategories(res.data.data || []));
  }, []);

  const loadMaterials = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (activeCategory !== 'all') params.set('category', activeCategory);
    if (search.trim()) params.set('search', search.trim());

    api
      .get(`/materials?${params.toString()}`)
      .then((res) => setMaterials(res.data.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadMaterials();
  }, [activeCategory]);

  return (
    <PublicLayout>
      <SeoHead
        title="Material Library"
        description="Curated architectural and interior materials, natural stone, veneers, surfaces, and modular finishes by Northway Architects & Interiors."
      />

      <section className="py-12 md:py-20 max-w-[1440px] mx-auto px-5 sm:px-6 md:px-12">
        <p className="text-xs uppercase tracking-[0.25em] text-[#A66B50]">Material Library</p>
        <h1 className="font-display text-3xl sm:text-4xl md:text-6xl font-medium mt-3 md:mt-4 max-w-4xl">
          Curated Surfaces, Stone, Timber & Finishes
        </h1>

        <div className="mt-8 md:mt-10 pb-6 md:pb-8 border-b border-[#202020]/10 flex flex-col lg:flex-row gap-4 justify-between">
          <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-2 -mx-5 px-5 sm:mx-0 sm:px-0 pb-1">
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className={`shrink-0 px-4 py-2.5 text-xs uppercase tracking-[0.16em] border ${
                activeCategory === 'all'
                  ? 'bg-[#171717] text-white border-[#171717]'
                  : 'bg-white border-[#202020]/15'
              }`}
            >
              All Materials
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id}
                type="button"
                onClick={() => setActiveCategory(cat.slug)}
                className={`shrink-0 px-4 py-2.5 text-xs uppercase tracking-[0.16em] border ${
                  activeCategory === cat.slug
                    ? 'bg-[#171717] text-white border-[#171717]'
                    : 'bg-white border-[#202020]/15'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadMaterials();
            }}
            className="flex border border-[#202020]/15 bg-white w-full sm:w-auto sm:self-start"
          >
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search material, brand, finish..."
              className="px-3 py-2.5 text-xs focus:outline-none flex-1 sm:w-56"
            />
            <button type="submit" className="px-3 text-[#77736C] hover:text-[#202020]">
              <Search className="w-4 h-4" />
            </button>
          </form>
        </div>

        {loading ? (
          <div className="py-24 text-center text-sm text-[#77736C]">Loading materials...</div>
        ) : materials.length === 0 ? (
          <div className="py-24 text-center text-sm text-[#77736C]">
            No materials found for the selected filter.
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {materials.map((m) => (
              <Link
                key={m._id}
                to={`/materials/${m.slug}`}
                data-cursor="INSPECT"
                className="group bg-white border border-[#202020]/10 hover:border-[#A66B50] transition-colors flex flex-col"
              >
                <div className="aspect-[4/3] bg-[#171717] overflow-hidden">
                  <img
                    src={resolveAssetUrl(m.images?.[0]?.url) || '/samples/interior-living.jpg'}
                    alt={m.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <div className="p-6 space-y-2 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[#A66B50]">
                      <span>{typeof m.category === 'object' ? m.category.name : 'Material'}</span>
                      <span className="text-[#77736C]">{m.availabilityStatus.replace(/_/g, ' ')}</span>
                    </div>
                    <h2 className="font-display text-xl font-medium mt-2 group-hover:text-[#A66B50]">
                      {m.name}
                    </h2>
                    <p className="text-xs text-[#77736C] mt-1">
                      {m.brand} {m.finish ? `· ${m.finish}` : ''} {m.colour ? `· ${m.colour}` : ''}
                    </p>
                  </div>
                  <span className="pt-4 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#202020]">
                    View Specifications <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </PublicLayout>
  );
};

export const MaterialDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [material, setMaterial] = useState<MaterialItem | null>(null);
  const [related, setRelated] = useState<MaterialItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/materials/${slug}`)
      .then((res) => {
        setMaterial(res.data.data);
        setRelated(res.data.relatedMaterials || []);
      })
      .catch(() => setMaterial(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <PublicLayout>
        <div className="py-36 text-center text-sm text-[#77736C]">Loading material...</div>
      </PublicLayout>
    );
  }
  if (!material) {
    return (
      <PublicLayout>
        <div className="py-36 text-center space-y-4">
          <h1 className="font-display text-3xl">Material not found</h1>
          <Link to="/materials" className="text-xs uppercase tracking-[0.2em] text-[#A66B50] underline">
            Back to Material Library
          </Link>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <SeoHead title={material.name} description={material.description} />

      <section className="py-14 max-w-[1440px] mx-auto px-6 md:px-12 space-y-14">
        <Link
          to="/materials"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#77736C] hover:text-[#202020]"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Material Library
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-6 aspect-[4/3] bg-[#171717] overflow-hidden">
            <img
              src={resolveAssetUrl(material.images?.[0]?.url) || '/samples/interior-living.jpg'}
              alt={material.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs uppercase tracking-[0.22em] text-[#A66B50]">
              {typeof material.category === 'object' ? material.category.name : 'Material'}
            </p>
            <h1 className="font-display text-3xl md:text-5xl font-medium">{material.name}</h1>
            <p className="text-base text-[#77736C] leading-relaxed">{material.description}</p>

            <div className="bg-white border border-[#202020]/10 p-6 space-y-3 text-sm">
              <div className="flex justify-between border-b border-[#202020]/10 pb-2">
                <span className="text-[#77736C]">Brand</span>
                <span className="font-medium">{material.brand || '—'}</span>
              </div>
              <div className="flex justify-between border-b border-[#202020]/10 pb-2">
                <span className="text-[#77736C]">Finish</span>
                <span className="font-medium">{material.finish || '—'}</span>
              </div>
              <div className="flex justify-between border-b border-[#202020]/10 pb-2">
                <span className="text-[#77736C]">Colour</span>
                <span className="font-medium">{material.colour || '—'}</span>
              </div>
              {material.specifications &&
                Object.entries(material.specifications).map(([k, v]) => (
                  <div key={k} className="flex justify-between border-b border-[#202020]/10 pb-2">
                    <span className="text-[#77736C]">{k}</span>
                    <span className="font-medium">{v}</span>
                  </div>
                ))}
              {material.supplier && (
                <div className="flex justify-between border-b border-[#202020]/10 pb-2">
                  <span className="text-[#77736C]">Approved Supplier</span>
                  <span className="font-medium">{material.supplier.name}</span>
                </div>
              )}
              {material.manufacturer && (
                <div className="flex justify-between">
                  <span className="text-[#77736C]">Manufacturer</span>
                  <span className="font-medium">{material.manufacturer.name}</span>
                </div>
              )}
            </div>

            <Link
              to={`/contact?service=${encodeURIComponent('Material Enquiry')}&material=${encodeURIComponent(
                material.name
              )}`}
              className="inline-flex items-center gap-2 bg-[#171717] text-white px-7 py-4 text-xs uppercase tracking-[0.2em] hover:bg-[#A66B50] transition-colors"
            >
              Enquire About This Material <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {material.associatedProjects && material.associatedProjects.length > 0 && (
          <div className="pt-12 border-t border-[#202020]/10">
            <h2 className="font-display text-2xl font-medium mb-8">Used In Projects</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {material.associatedProjects.map((p) => (
                <ProjectCard key={p._id} project={p as Project} />
              ))}
            </div>
          </div>
        )}

        {related.length > 0 && (
          <div className="pt-12 border-t border-[#202020]/10">
            <h2 className="font-display text-2xl font-medium mb-8">Related Materials</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {related.map((rm) => (
                <Link
                  key={rm._id}
                  to={`/materials/${rm.slug}`}
                  className="bg-white border border-[#202020]/10 p-4 hover:border-[#A66B50]"
                >
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#A66B50]">{rm.brand}</p>
                  <p className="font-display font-medium mt-1">{rm.name}</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </PublicLayout>
  );
};
