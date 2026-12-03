import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, MessageCircle, Layers, Hammer, Palette } from 'lucide-react';
import { PublicLayout } from '../components/layout/PublicLayout';
import { SeoHead } from '../components/common/SeoHead';
import { ProjectCard } from '../components/common/ProjectCard';
import { useSettings } from '../context/SettingsContext';
import { api, resolveAssetUrl } from '../services/api';
import { Project } from '../types';
import { getWhatsAppUrl } from '../utils/whatsapp';

export const ProjectDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { settings } = useSettings();
  const [project, setProject] = useState<Project | null>(null);
  const [related, setRelated] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/projects/${slug}`)
      .then((res) => {
        setProject(res.data.data);
        setRelated(res.data.relatedProjects || []);
      })
      .catch(() => setProject(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <PublicLayout>
        <div className="py-36 text-center text-sm text-[#77736C]">Loading project...</div>
      </PublicLayout>
    );
  }

  if (!project) {
    return (
      <PublicLayout>
        <div className="py-36 text-center space-y-4">
          <h1 className="font-display text-3xl">Project not found</h1>
          <Link to="/projects" className="text-xs uppercase tracking-[0.2em] text-[#A66B50] underline">
            Back to Portfolio
          </Link>
        </div>
      </PublicLayout>
    );
  }

  const waMessage = `Hello Northway Team, I am interested in learning more about "${project.title}" (${project.location}) and discussing a similar project.`;

  return (
    <PublicLayout>
      <SeoHead
        title={project.seo?.metaTitle || project.title}
        description={project.seo?.metaDescription || project.summary}
        ogImage={resolveAssetUrl(project.coverImage?.url)}
      />

      <article className="py-12 md:py-20 max-w-[1440px] mx-auto px-6 md:px-12">
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#77736C] hover:text-[#202020] mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Portfolio
        </Link>

        {/* Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end mb-12">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.2em] text-[#A66B50]">
              <span>{project.category.replace('_', ' ')}</span>
              <span>·</span>
              <span>{project.typology.replace('_', ' ')}</span>
              <span>·</span>
              <span>{project.status}</span>
            </div>
            <h1 className="font-display text-4xl md:text-6xl font-medium leading-[1.06]">
              {project.title}
            </h1>
            {project.isSampleContent && (
              <p className="inline-block text-[11px] uppercase tracking-[0.18em] bg-white border border-[#202020]/15 px-3 py-1 text-[#77736C]">
                Sample Project Imagery & Placeholder Specs (Editable in Admin)
              </p>
            )}
          </div>
          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:justify-end gap-3">
            <Link
              to={`/contact?project=${encodeURIComponent(project.title)}`}
              className="inline-flex items-center justify-center gap-2 bg-[#171717] text-white px-6 py-3.5 text-xs uppercase tracking-[0.18em] hover:bg-[#A66B50] transition-colors"
            >
              Enquire Similar Space <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href={getWhatsAppUrl(settings.whatsappNumber, waMessage)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 border border-[#202020]/25 px-5 py-3.5 text-xs uppercase tracking-[0.18em] hover:border-[#202020]"
            >
              <MessageCircle className="w-4 h-4 text-[#A66B50]" /> WhatsApp
            </a>
          </div>
        </div>

        {/* Cover Image */}
        <div className="aspect-[16/9] bg-[#171717] overflow-hidden mb-16">
          <img
            src={resolveAssetUrl(project.coverImage?.url) || '/samples/hero-villa.jpg'}
            alt={project.coverImage?.alt || project.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Metadata + Narrative */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-20 border-b border-[#202020]/10">
          <div className="lg:col-span-4 space-y-6 bg-white border border-[#202020]/10 p-8 self-start">
            <h2 className="text-xs uppercase tracking-[0.22em] text-[#A66B50]">Project Dossier</h2>
            <dl className="space-y-4 text-sm">
              <div className="flex justify-between border-b border-[#202020]/10 pb-3">
                <dt className="text-[#77736C]">Location</dt>
                <dd className="font-medium text-right">{project.location}</dd>
              </div>
              {project.completionYear && (
                <div className="flex justify-between border-b border-[#202020]/10 pb-3">
                  <dt className="text-[#77736C]">Year</dt>
                  <dd className="font-medium">{project.completionYear}</dd>
                </div>
              )}
              {project.areaSqFt && (
                <div className="flex justify-between border-b border-[#202020]/10 pb-3">
                  <dt className="text-[#77736C]">Area</dt>
                  <dd className="font-medium">{project.areaSqFt}</dd>
                </div>
              )}
              {project.showClientName && project.clientNamePublic && (
                <div className="flex justify-between border-b border-[#202020]/10 pb-3">
                  <dt className="text-[#77736C]">Client</dt>
                  <dd className="font-medium">{project.clientNamePublic}</dd>
                </div>
              )}
              {project.services && project.services.length > 0 && (
                <div className="pt-1">
                  <dt className="text-[#77736C] mb-2">Services Delivered</dt>
                  <dd className="flex flex-wrap gap-2">
                    {project.services.map((s) => (
                      <span key={s._id} className="text-xs bg-[#F5F3EE] px-3 py-1">
                        {s.title}
                      </span>
                    ))}
                  </dd>
                </div>
              )}
            </dl>
          </div>

          <div className="lg:col-span-8 space-y-10">
            <div className="space-y-4">
              <h2 className="font-display text-2xl md:text-3xl font-medium">Overview</h2>
              <p className="text-base text-[#202020]/85 leading-relaxed">{project.description}</p>
            </div>
            {project.designConcept && (
              <div className="space-y-3 border-t border-[#202020]/10 pt-8">
                <h3 className="text-xs uppercase tracking-[0.22em] text-[#A66B50]">Design Concept</h3>
                <p className="text-base text-[#77736C] leading-relaxed">{project.designConcept}</p>
              </div>
            )}
            {project.challenges && (
              <div className="space-y-3 border-t border-[#202020]/10 pt-8">
                <h3 className="text-xs uppercase tracking-[0.22em] text-[#A66B50]">
                  Site & Spatial Challenges
                </h3>
                <p className="text-base text-[#77736C] leading-relaxed">{project.challenges}</p>
              </div>
            )}
            {project.executionApproach && (
              <div className="space-y-3 border-t border-[#202020]/10 pt-8">
                <h3 className="text-xs uppercase tracking-[0.22em] text-[#A66B50]">
                  Execution & Craftsmanship
                </h3>
                <p className="text-base text-[#77736C] leading-relaxed">
                  {project.executionApproach}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Gallery */}
        {project.gallery && project.gallery.length > 0 && (
          <section className="py-16 border-b border-[#202020]/10">
            <h2 className="text-xs uppercase tracking-[0.25em] text-[#A66B50] mb-8">
              Project Gallery
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {project.gallery.map((img, idx) => (
                <figure key={idx} className="space-y-3">
                  <div className="aspect-[16/10] bg-[#171717] overflow-hidden">
                    <img
                      src={resolveAssetUrl(img.url)}
                      alt={img.alt || `${project.title} view ${idx + 1}`}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {img.caption && (
                    <figcaption className="text-xs text-[#77736C]">{img.caption}</figcaption>
                  )}
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* Video Walkthroughs */}
        {project.videos && project.videos.length > 0 && (
          <section className="py-16 border-b border-[#202020]/10">
            <h2 className="text-xs uppercase tracking-[0.25em] text-[#A66B50] mb-8">
              Video Walkthroughs
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {project.videos.map((v, idx) => (
                <div key={idx} className="bg-[#171717] p-4">
                  <video src={resolveAssetUrl(v.url)} controls className="w-full aspect-video" />
                  {v.title && <p className="text-xs text-[#F5F3EE] mt-2">{v.title}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Project-Material & Ecosystem Connection */}
        {((project.materials && project.materials.length > 0) ||
          (project.suppliers && project.suppliers.length > 0) ||
          (project.manufacturers && project.manufacturers.length > 0) ||
          (project.teamMembers && project.teamMembers.length > 0)) && (
          <section className="py-16 border-b border-[#202020]/10 space-y-12">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-[#A66B50]">
                Everything Under One Roof
              </p>
              <h2 className="font-display text-3xl font-medium mt-2">
                Materials, Makers & Team Behind This Project
              </h2>
            </div>

            {project.materials && project.materials.length > 0 && (
              <div>
                <h3 className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#77736C] mb-5">
                  <Palette className="w-4 h-4 text-[#A66B50]" /> Materials & Finishes Specified
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {project.materials.map((mat) => (
                    <Link
                      key={mat._id}
                      to={`/materials/${mat.slug}`}
                      className="bg-white border border-[#202020]/10 p-5 hover:border-[#A66B50] transition-colors group"
                    >
                      <div className="aspect-[4/3] bg-[#F5F3EE] mb-4 overflow-hidden">
                        <img
                          src={resolveAssetUrl(mat.images?.[0]?.url) || '/samples/interior-living.jpg'}
                          alt={mat.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <p className="text-[11px] uppercase tracking-[0.18em] text-[#A66B50]">
                        {mat.brand || 'Material Spec'}
                      </p>
                      <h4 className="font-display font-medium text-base mt-1 group-hover:text-[#A66B50]">
                        {mat.name}
                      </h4>
                      {mat.finish && <p className="text-xs text-[#77736C] mt-1">{mat.finish}</p>}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {project.teamMembers && project.teamMembers.length > 0 && (
                <div className="bg-white border border-[#202020]/10 p-6 space-y-3">
                  <h3 className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#A66B50]">
                    <Layers className="w-4 h-4" /> Architects & Designers
                  </h3>
                  <ul className="space-y-2 text-sm">
                    {project.teamMembers.map((t) => (
                      <li key={t._id}>
                        <span className="font-medium">{t.name}</span>
                        <span className="block text-xs text-[#77736C]">{t.designation}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {project.suppliers && project.suppliers.length > 0 && (
                <div className="bg-white border border-[#202020]/10 p-6 space-y-3">
                  <h3 className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#A66B50]">
                    <Palette className="w-4 h-4" /> Material Providers
                  </h3>
                  <ul className="space-y-2 text-sm">
                    {project.suppliers.map((s) => (
                      <li key={s._id}>
                        <span className="font-medium">{s.name}</span>
                        <span className="block text-xs text-[#77736C]">{s.category}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {project.manufacturers && project.manufacturers.length > 0 && (
                <div className="bg-white border border-[#202020]/10 p-6 space-y-3">
                  <h3 className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#A66B50]">
                    <Hammer className="w-4 h-4" /> Manufacturers & Makers
                  </h3>
                  <ul className="space-y-2 text-sm">
                    {project.manufacturers.map((m) => (
                      <li key={m._id}>
                        <span className="font-medium">{m.name}</span>
                        <span className="block text-xs text-[#77736C]">
                          {m.products?.slice(0, 3).join(' · ')}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Related Projects */}
        {related.length > 0 && (
          <section className="pt-16">
            <h2 className="font-display text-3xl font-medium mb-10">Related Works</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {related.map((r) => (
                <ProjectCard key={r._id} project={r} />
              ))}
            </div>
          </section>
        )}
      </article>
    </PublicLayout>
  );
};
