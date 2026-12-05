import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PublicLayout } from '../components/layout/PublicLayout';
import { SeoHead } from '../components/common/SeoHead';
import { BeforeAfterSlider } from '../components/common/BeforeAfterSlider';
import { api, resolveAssetUrl } from '../services/api';
import { SuccessStory } from '../types';

export const SuccessStoriesPage: React.FC = () => {
  const [stories, setStories] = useState<SuccessStory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/success-stories')
      .then((res) => setStories(res.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <PublicLayout>
      <SeoHead
        title="Success Stories"
        description="Before-and-after architectural and turnkey interior transformations by Northway Architects & Interiors."
      />

      <section className="py-20 max-w-[1440px] mx-auto px-6 md:px-12">
        <p className="text-xs uppercase tracking-[0.25em] text-[#2563EB]">From Vision to Reality</p>
        <h1 className="font-display text-4xl md:text-6xl font-medium mt-4 max-w-4xl">
          Success Stories & Spatial Transformations
        </h1>
        <p className="mt-4 text-base text-[#526580] max-w-2xl">
          Drag the comparison slider to inspect how raw sites and unfinished structures evolve into
          disciplined, warm spaces through Northway’s integrated execution.
        </p>

        {loading ? (
          <div className="py-24 text-center text-sm text-[#526580]">Loading case studies...</div>
        ) : stories.length === 0 ? (
          <div className="py-24 text-center text-sm text-[#526580]">
            No published success stories yet.
          </div>
        ) : (
          <div className="mt-16 space-y-16">
            {stories.map((story) => (
              <div
                key={story._id}
                className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center bg-white border border-[#0F223D]/10 p-6 md:p-10"
              >
                <div className="lg:col-span-7">
                  <BeforeAfterSlider
                    beforeUrl={story.beforeImages?.[0]?.url || '/samples/story-before.svg'}
                    afterUrl={story.afterImages?.[0]?.url || '/samples/story-after.svg'}
                  />
                </div>
                <div className="lg:col-span-5 space-y-5">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#2563EB]">
                    {story.category} · {story.location}
                  </p>
                  <h2 className="font-display text-2xl md:text-3xl font-medium">{story.title}</h2>
                  <p className="text-sm text-[#526580] leading-relaxed">
                    <strong className="text-[#0F223D]">Challenge:</strong> {story.challenges}
                  </p>
                  <p className="text-sm text-[#526580] leading-relaxed">
                    <strong className="text-[#0F223D]">Solution:</strong> {story.designSolution}
                  </p>
                  <Link
                    to={`/success-stories/${story.slug}`}
                    className="inline-flex items-center gap-2 bg-[#091526] text-white px-6 py-3.5 text-xs uppercase tracking-[0.18em] hover:bg-[#2563EB] transition-colors"
                  >
                    Read Case Study <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </PublicLayout>
  );
};

export const SuccessStoryDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [story, setStory] = useState<SuccessStory | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/success-stories/${slug}`)
      .then((res) => setStory(res.data.data))
      .catch(() => setStory(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <PublicLayout>
        <div className="py-36 text-center text-sm text-[#526580]">Loading case study...</div>
      </PublicLayout>
    );
  }
  if (!story) {
    return (
      <PublicLayout>
        <div className="py-36 text-center space-y-4">
          <h1 className="font-display text-3xl">Success Story not found</h1>
          <Link to="/success-stories" className="text-xs uppercase tracking-[0.2em] text-[#2563EB] underline">
            Back to Success Stories
          </Link>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <SeoHead title={story.title} description={story.finalOutcome} />

      <article className="py-14 max-w-[1440px] mx-auto px-6 md:px-12 space-y-14">
        <Link
          to="/success-stories"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#526580] hover:text-[#0F223D]"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> All Success Stories
        </Link>

        <div className="space-y-4 max-w-4xl">
          <p className="text-xs uppercase tracking-[0.22em] text-[#2563EB]">
            {story.category} · {story.location}
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-medium leading-tight">
            {story.title}
          </h1>
        </div>

        <BeforeAfterSlider
          beforeUrl={story.beforeImages?.[0]?.url || '/samples/story-before.svg'}
          afterUrl={story.afterImages?.[0]?.url || '/samples/story-after.svg'}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {[
            { label: '01 · Initial Requirements', text: story.initialRequirements },
            { label: '02 · Site Challenges', text: story.challenges },
            { label: '03 · Design Solution', text: story.designSolution },
            { label: '04 · Execution Strategy', text: story.executionStrategy },
          ].map((block) => (
            <div key={block.label} className="bg-white border border-[#0F223D]/10 p-8 space-y-3">
              <h2 className="text-xs uppercase tracking-[0.22em] text-[#2563EB]">{block.label}</h2>
              <p className="text-sm text-[#0F223D]/85 leading-relaxed">{block.text}</p>
            </div>
          ))}
        </div>

        <div className="bg-[#091526] text-[#F3F7FC] p-8 md:p-12 space-y-4">
          <h2 className="text-xs uppercase tracking-[0.22em] text-[#60A5FA]">Final Outcome</h2>
          <p className="font-display text-2xl md:text-3xl font-medium leading-snug">
            {story.finalOutcome}
          </p>
          {story.clientTestimonial?.quote && (
            <blockquote className="pt-6 border-t border-white/15 editorial-serif text-xl text-[#F3F7FC]/85">
              “{story.clientTestimonial.quote}”
              <footer className="text-xs font-sans uppercase tracking-[0.18em] text-[#60A5FA] mt-2">
                — {story.clientTestimonial.author} {story.clientTestimonial.designation ? `· ${story.clientTestimonial.designation}` : ''}
              </footer>
            </blockquote>
          )}
        </div>

        {story.videoUrl && (
          <div>
            <h2 className="text-xs uppercase tracking-[0.22em] text-[#2563EB] mb-4">
              Walkthrough Video
            </h2>
            <video src={resolveAssetUrl(story.videoUrl)} controls className="w-full max-w-4xl bg-black" />
          </div>
        )}
      </article>
    </PublicLayout>
  );
};
