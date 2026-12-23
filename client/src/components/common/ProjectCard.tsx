import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Project } from '../../types';
import { resolveAssetUrl } from '../../services/api';

const categoryLabel: Record<string, string> = {
  architecture: 'Architecture',
  interior_design: 'Interior Design',
  construction: 'Construction',
  turnkey: 'Turnkey Execution',
  landscape: 'Landscape',
};

export const ProjectCard: React.FC<{ project: Project; aspectClass?: string }> = ({
  project,
  aspectClass = 'aspect-[4/3]',
}) => {
  const fallbackUrl =
    project.category === 'interior_design'
      ? '/samples/interior-living.jpg'
      : '/samples/hero-villa.jpg';
  const resolvedUrl = resolveAssetUrl(project.coverImage?.url);
  const imageUrl =
    resolvedUrl && !resolvedUrl.startsWith('/uploads/') ? resolvedUrl : fallbackUrl;

  return (
    <Link to={`/projects/${project.slug}`} className="group block" data-cursor="VIEW">
      <div className={`relative overflow-hidden bg-[#0D1B2A] ring-1 ring-inset ring-[#162235]/10 ${aspectClass}`}>
        <img
          src={imageUrl}
          alt={project.coverImage?.alt || project.title}
          loading="lazy"
          onError={(e) => {
            const img = e.currentTarget;
            if (img.dataset.fallbackApplied) return;
            img.dataset.fallbackApplied = '1';
            img.src = fallbackUrl;
          }}
          className="w-full h-full object-cover saturate-[0.93] contrast-[1.03] transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D1B2A]/55 via-[#0D1B2A]/5 to-transparent opacity-60 group-hover:opacity-100 transition-opacity duration-500" />
        {/* Architectural drafting corner registration brackets */}
        <span className="absolute top-3 left-3 w-4 h-4 border-l-2 border-t-2 border-[#8EB4DA] opacity-0 -translate-x-1 -translate-y-1 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 transition-all duration-300" />
        <span className="absolute top-3 right-3 w-4 h-4 border-r-2 border-t-2 border-[#8EB4DA] opacity-0 translate-x-1 -translate-y-1 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 transition-all duration-300" />
        <span className="absolute bottom-3 left-3 w-4 h-4 border-l-2 border-b-2 border-[#8EB4DA] opacity-0 -translate-x-1 translate-y-1 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 transition-all duration-300" />
        {project.completionYear && (
          <span className="absolute top-3 left-9 text-[10px] font-mono uppercase tracking-[0.18em] bg-[#0D1B2A]/80 text-[#F6F7F9] px-2 py-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            {project.completionYear}
          </span>
        )}
        <span className="absolute bottom-4 right-4 w-10 h-10 bg-white text-[#0D1B2A] flex items-center justify-center opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
          <ArrowUpRight className="w-4 h-4" />
        </span>
      </div>
      <div className="pt-4 space-y-1.5">
        <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[#59677B]">
          <span>{categoryLabel[project.category] || project.category}</span>
          <span>{project.location}</span>
        </div>
        <h3 className="font-display text-xl md:text-2xl font-medium text-[#162235] group-hover:text-[#1E4E79] transition-colors">
          {project.title}
        </h3>
        {project.summary && (
          <p className="text-sm text-[#59677B] line-clamp-2 leading-relaxed">{project.summary}</p>
        )}
      </div>
    </Link>
  );
};
