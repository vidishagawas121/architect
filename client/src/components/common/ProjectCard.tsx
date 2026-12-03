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
  const imageUrl = resolveAssetUrl(project.coverImage?.url) || '/samples/hero-villa.jpg';

  return (
    <Link to={`/projects/${project.slug}`} className="group block" data-cursor="VIEW">
      <div className={`relative overflow-hidden bg-[#171717] ${aspectClass}`}>
        <img
          src={imageUrl}
          alt={project.coverImage?.alt || project.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <span className="absolute bottom-4 right-4 w-10 h-10 bg-white text-[#171717] flex items-center justify-center opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
          <ArrowUpRight className="w-4 h-4" />
        </span>
      </div>
      <div className="pt-4 space-y-1.5">
        <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[#77736C]">
          <span>{categoryLabel[project.category] || project.category}</span>
          <span>{project.location}</span>
        </div>
        <h3 className="font-display text-xl md:text-2xl font-medium text-[#202020] group-hover:text-[#A66B50] transition-colors">
          {project.title}
        </h3>
        {project.summary && (
          <p className="text-sm text-[#77736C] line-clamp-2 leading-relaxed">{project.summary}</p>
        )}
      </div>
    </Link>
  );
};
