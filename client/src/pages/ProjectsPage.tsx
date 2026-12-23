import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { PublicLayout } from '../components/layout/PublicLayout';
import { SeoHead } from '../components/common/SeoHead';
import { ProjectCard } from '../components/common/ProjectCard';
import { Reveal } from '../components/common/Reveal';
import { api } from '../services/api';
import { Project } from '../types';

export const ProjectsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlCategory = searchParams.get('category') || 'all';
  const urlTypology = searchParams.get('typology') || 'all';
  const [projects, setProjects] = useState<Project[]>([]);
  const [locations, setLocations] = useState<string[]>([]);
  const [category, setCategory] = useState(urlCategory);
  const [typology, setTypology] = useState(urlTypology);
  const [locationFilter, setLocationFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setCategory(urlCategory);
  }, [urlCategory]);

  useEffect(() => {
    setTypology(urlTypology);
  }, [urlTypology]);

  const selectCategory = (nextCat: string) => {
    setCategory(nextCat);
    const next = new URLSearchParams(searchParams);
    if (nextCat === 'all') next.delete('category');
    else next.set('category', nextCat);
    setSearchParams(next);
  };

  const selectTypology = (nextTyp: string) => {
    setTypology(nextTyp);
    const next = new URLSearchParams(searchParams);
    if (nextTyp === 'all') next.delete('typology');
    else next.set('typology', nextTyp);
    setSearchParams(next);
  };

  const fetchProjects = async (nextPage = 1, append = false) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(nextPage),
        limit: '9',
      });
      if (category !== 'all') params.set('category', category);
      if (typology !== 'all') params.set('typology', typology);
      if (locationFilter !== 'all') params.set('location', locationFilter);
      if (search.trim()) params.set('search', search.trim());

      const res = await api.get(`/projects?${params.toString()}`);
      const list = res.data.data || [];
      setProjects((prev) => (append ? [...prev, ...list] : list));
      setLocations(res.data.locations || []);
      setTotalPages(res.data.pagination?.pages || 1);
      setPage(nextPage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects(1, false);
  }, [category, typology, locationFilter]);

  return (
    <PublicLayout>
      <SeoHead
        title="Projects Portfolio"
        description="Explore architectural, interior design, turnkey, and construction projects by Northway Architects & Interiors."
      />

      <section className="py-12 md:py-20 max-w-[1440px] mx-auto px-5 sm:px-6 md:px-12">
        <p className="text-xs uppercase tracking-[0.25em] text-[#1E4E79]">Portfolio</p>
        <h1 className="font-display text-3xl sm:text-4xl md:text-6xl font-medium mt-3 md:mt-4 max-w-4xl">
          Selected Architecture, Interior & Construction Works
        </h1>

        {/* Filters */}
        <div className="mt-8 md:mt-12 pb-6 md:pb-8 border-b border-[#162235]/10 flex flex-col lg:flex-row gap-4 justify-between">
          <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-2 -mx-5 px-5 sm:mx-0 sm:px-0 pb-1">
            {[
              { key: 'all', label: 'All Projects' },
              { key: 'architecture', label: 'Architecture' },
              { key: 'interior_design', label: 'Interior Design' },
              { key: 'construction', label: 'Construction' },
              { key: 'turnkey', label: 'Turnkey' },
            ].map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => selectCategory(cat.key)}
                className={`shrink-0 px-4 py-2.5 text-xs uppercase tracking-[0.16em] border transition-colors ${
                  category === cat.key
                    ? 'bg-[#0D1B2A] text-white border-[#0D1B2A]'
                    : 'bg-white border-[#162235]/15 hover:border-[#162235]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5 sm:gap-3">
            <select
              value={typology}
              onChange={(e) => selectTypology(e.target.value)}
              className="bg-white border border-[#162235]/15 px-3 py-2.5 text-xs uppercase tracking-[0.14em]"
            >
              <option value="all">All Typologies</option>
              <option value="residential">Residential</option>
              <option value="commercial">Commercial</option>
              <option value="mixed_use">Mixed-Use</option>
              <option value="housing">Housing</option>
              <option value="institutional">Institutional</option>
            </select>

            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="bg-white border border-[#162235]/15 px-3 py-2.5 text-xs uppercase tracking-[0.14em]"
            >
              <option value="all">All Locations</option>
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                fetchProjects(1, false);
              }}
              className="col-span-2 flex border border-[#162235]/15 bg-white"
            >
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search projects..."
                className="px-3 py-2.5 text-xs focus:outline-none flex-1 sm:w-44"
              />
              <button type="submit" className="px-3 text-[#59677B] hover:text-[#162235]">
                <Search className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Asymmetrical Grid */}
        {loading && projects.length === 0 ? (
          <div className="py-24 text-center text-sm text-[#59677B]">Loading projects...</div>
        ) : projects.length === 0 ? (
          <div className="py-24 text-center space-y-3">
            <p className="font-display text-2xl">No projects match the selected filters.</p>
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setTypology('all');
                setLocationFilter('all');
                setSearch('');
              }}
              className="text-xs uppercase tracking-[0.18em] text-[#1E4E79] underline"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-14 grid grid-cols-1 md:grid-cols-12 gap-10">
            {projects.map((p, idx) => {
              const span =
                idx % 4 === 0
                  ? 'md:col-span-7'
                  : idx % 4 === 1
                  ? 'md:col-span-5'
                  : idx % 4 === 2
                  ? 'md:col-span-5'
                  : 'md:col-span-7';
              return (
                <Reveal key={p._id} delay={(idx % 3) * 0.06} className={span}>
                  <ProjectCard project={p} aspectClass="aspect-[16/10]" />
                </Reveal>
              );
            })}
          </div>
        )}

        {page < totalPages && (
          <div className="mt-16 text-center">
            <button
              type="button"
              onClick={() => fetchProjects(page + 1, true)}
              className="border border-[#162235] px-8 py-4 text-xs uppercase tracking-[0.2em] hover:bg-[#0D1B2A] hover:text-white transition-colors"
            >
              Load More Projects
            </button>
          </div>
        )}
      </section>
    </PublicLayout>
  );
};
