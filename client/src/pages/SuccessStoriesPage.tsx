import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PublicLayout } from '../components/layout/PublicLayout';
import { SeoHead } from '../components/common/SeoHead';
import { BeforeAfterSlider } from '../components/common/BeforeAfterSlider';
import { api, resolveAssetUrl } from '../services/api';
import { SuccessStory } from '../types';

const StoryCardComparison: React.FC<{ story: SuccessStory }> = ({ story }) => {
  const [pairIdx, setPairIdx] = useState(0);
  const befores = story.beforeImages || [];
  const afters = story.afterImages || [];
  const pairCount = Math.max(befores.length, afters.length, 1);
  const activeIdx = Math.min(pairIdx, pairCount - 1);

  const beforeImg = befores[activeIdx];
  const afterImg = afters[activeIdx];

  return (
    <div className="space-y-3">
      <BeforeAfterSlider
        beforeUrl={beforeImg?.url || befores[0]?.url || '/samples/story-before.svg'}
        afterUrl={afterImg?.url || afters[0]?.url || '/samples/story-after.svg'}
      />

      {(pairCount > 1 || beforeImg?.caption || afterImg?.caption) && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-xs text-[#59677B]">
            {afterImg?.caption || beforeImg?.caption || ''}
          </p>

          {pairCount > 1 && (
            <div className="flex items-center gap-1.5 ml-auto">
              {Array.from({ length: pairCount }, (_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPairIdx(idx)}
                  className={`px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider border transition-colors ${
                    activeIdx === idx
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
      )}
    </div>
  );
};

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
        <p className="text-xs uppercase tracking-[0.25em] text-[#1E4E79]">From Vision to Reality</p>
        <h1 className="font-display text-4xl md:text-6xl font-medium mt-4 max-w-4xl">
          Success Stories & Spatial Transformations
        </h1>
        <p className="mt-4 text-base text-[#59677B] max-w-2xl">
          Drag the comparison slider to inspect how raw sites and unfinished structures evolve into
          disciplined, warm spaces through Northway’s integrated execution.
        </p>

        {loading ? (
          <div className="py-24 text-center text-sm text-[#59677B]">Loading case studies...</div>
        ) : stories.length === 0 ? (
          <div className="py-24 text-center text-sm text-[#59677B]">
            No published success stories yet.
          </div>
        ) : (
          <div className="mt-16 space-y-16">
            {stories.map((story) => (
              <div
                key={story._id}
                className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center bg-white border border-[#162235]/10 p-6 md:p-10"
              >
                <div className="lg:col-span-7">
                  <StoryCardComparison story={story} />
                </div>
                <div className="lg:col-span-5 space-y-5">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#1E4E79]">
                    {story.category} · {story.location}
                  </p>
                  <h2 className="font-display text-2xl md:text-3xl font-medium">{story.title}</h2>
                  <p className="text-sm text-[#59677B] leading-relaxed">
                    <strong className="text-[#162235]">Challenge:</strong> {story.challenges}
                  </p>
                  <p className="text-sm text-[#59677B] leading-relaxed">
                    <strong className="text-[#162235]">Solution:</strong> {story.designSolution}
                  </p>
                  <Link
                    to={`/success-stories/${story.slug}`}
                    className="inline-flex items-center gap-2 bg-[#0D1B2A] text-white px-6 py-3.5 text-xs uppercase tracking-[0.18em] hover:bg-[#1E4E79] transition-colors"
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
        <div className="py-36 text-center text-sm text-[#59677B]">Loading case study...</div>
      </PublicLayout>
    );
  }
  if (!story) {
    return (
      <PublicLayout>
        <div className="py-36 text-center space-y-4">
          <h1 className="font-display text-3xl">Success Story not found</h1>
          <Link to="/success-stories" className="text-xs uppercase tracking-[0.2em] text-[#1E4E79] underline">
            Back to Success Stories
          </Link>
        </div>
      </PublicLayout>
    );
  }

  const befores = story.beforeImages || [];
  const afters = story.afterImages || [];
  const pairCount = Math.max(befores.length, afters.length, 1);

  return (
    <PublicLayout>
      <SeoHead title={story.title} description={story.finalOutcome} />

      <article className="py-14 max-w-[1440px] mx-auto px-6 md:px-12 space-y-14">
        <Link
          to="/success-stories"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#59677B] hover:text-[#162235]"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> All Success Stories
        </Link>

        <div className="space-y-4 max-w-4xl">
          <p className="text-xs uppercase tracking-[0.22em] text-[#1E4E79]">
            {story.category} · {story.location}
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-medium leading-tight">
            {story.title}
          </h1>
        </div>

        <div className="space-y-10">
          {Array.from({ length: pairCount }, (_, idx) => {
            const b = befores[idx];
            const a = afters[idx];
            return (
              <div key={idx} className="space-y-3">
                {pairCount > 1 && (
                  <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#1E4E79]">
                    Comparison 0{idx + 1}
                  </p>
                )}
                <BeforeAfterSlider
                  beforeUrl={b?.url || befores[0]?.url || '/samples/story-before.svg'}
                  afterUrl={a?.url || afters[0]?.url || '/samples/story-after.svg'}
                />
                {(b?.caption || a?.caption) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#59677B] pt-1">
                    {b?.caption && (
                      <p>
                        <strong className="text-[#162235]">Before:</strong> {b.caption}
                      </p>
                    )}
                    {a?.caption && (
                      <p>
                        <strong className="text-[#1E4E79]">After:</strong> {a.caption}
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {[
            { label: '01 · Initial Requirements', text: story.initialRequirements },
            { label: '02 · Site Challenges', text: story.challenges },
            { label: '03 · Design Solution', text: story.designSolution },
            { label: '04 · Execution Strategy', text: story.executionStrategy },
          ].map((block) => (
            <div key={block.label} className="bg-white border border-[#162235]/10 p-8 space-y-3">
              <h2 className="text-xs uppercase tracking-[0.22em] text-[#1E4E79]">{block.label}</h2>
              <p className="text-sm text-[#162235]/85 leading-relaxed">{block.text}</p>
            </div>
          ))}
        </div>

        <div className="bg-[#0D1B2A] text-[#F6F7F9] p-8 md:p-12 space-y-4">
          <h2 className="text-xs uppercase tracking-[0.22em] text-[#8EB4DA]">Final Outcome</h2>
          <p className="font-display text-2xl md:text-3xl font-medium leading-snug">
            {story.finalOutcome}
          </p>
          {story.clientTestimonial?.quote && (
            <blockquote className="pt-6 border-t border-white/15 editorial-serif text-xl text-[#F6F7F9]/85">
              “{story.clientTestimonial.quote}”
              <footer className="text-xs font-sans uppercase tracking-[0.18em] text-[#8EB4DA] mt-2">
                — {story.clientTestimonial.author} {story.clientTestimonial.designation ? `· ${story.clientTestimonial.designation}` : ''}
              </footer>
            </blockquote>
          )}
        </div>

        {story.videoUrl && (
          <div>
            <h2 className="text-xs uppercase tracking-[0.22em] text-[#1E4E79] mb-4">
              Walkthrough Video
            </h2>
            <video src={resolveAssetUrl(story.videoUrl)} controls className="w-full max-w-4xl bg-black" />
          </div>
        )}
      </article>
    </PublicLayout>
  );
};
