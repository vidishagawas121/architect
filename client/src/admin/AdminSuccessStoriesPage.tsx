import React, { useEffect, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Upload,
  X,
  Star,
  ArrowUp,
  ArrowDown,
  Images,
  SplitSquareHorizontal,
} from 'lucide-react';
import { api, resolveAssetUrl } from '../services/api';
import { uploadAdminMedia } from '../utils/uploadMedia';
import { BeforeAfterSlider } from '../components/common/BeforeAfterSlider';

interface BeforeAfterPairForm {
  beforeUrl: string;
  beforeAlt: string;
  beforeCaption: string;
  afterUrl: string;
  afterAlt: string;
  afterCaption: string;
}

const createEmptyPair = (): BeforeAfterPairForm => ({
  beforeUrl: '',
  beforeAlt: '',
  beforeCaption: '',
  afterUrl: '',
  afterAlt: '',
  afterCaption: '',
});

const emptyStoryForm = {
  title: '',
  location: 'Pune, Maharashtra',
  category: 'Turnkey Transformation',
  project: '',
  clientName: '',
  initialRequirements: '',
  challenges: '',
  designSolution: '',
  executionStrategy: '',
  finalOutcome: '',
  videoUrl: '',
  quote: '',
  quoteAuthor: '',
  quoteDesignation: '',
  isFeatured: false,
  isPublished: true,
  pairs: [createEmptyPair()] as BeforeAfterPairForm[],
};

export const AdminSuccessStoriesPage: React.FC = () => {
  const [stories, setStories] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [mediaAssets, setMediaAssets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyStoryForm);
  const [saving, setSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [pickerTarget, setPickerTarget] = useState<{ pairIdx: number; side: 'before' | 'after' } | null>(null);
  const [previewPairIdx, setPreviewPairIdx] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState('');

  const loadAll = async () => {
    setLoading(true);
    try {
      const [sRes, pRes, mRes] = await Promise.allSettled([
        api.get('/success-stories/admin/all'),
        api.get('/projects/admin/all'),
        api.get('/media'),
      ]);
      if (sRes.status === 'fulfilled') setStories(sRes.value.data.data || []);
      if (pRes.status === 'fulfilled') setProjects(pRes.value.data.data || []);
      if (mRes.status === 'fulfilled') {
        setMediaAssets((mRes.value.data.data || []).filter((m: any) => m.resourceType !== 'video'));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyStoryForm, pairs: [createEmptyPair()] });
    setPreviewPairIdx(0);
    setPickerTarget(null);
    setErrorMsg('');
    setShowModal(true);
  };

  const openEdit = (story: any) => {
    const befores = Array.isArray(story.beforeImages) ? story.beforeImages : [];
    const afters = Array.isArray(story.afterImages) ? story.afterImages : [];
    const count = Math.max(befores.length, afters.length, 1);
    const pairs: BeforeAfterPairForm[] = Array.from({ length: count }, (_, idx) => ({
      beforeUrl: befores[idx]?.url || '',
      beforeAlt: befores[idx]?.alt || '',
      beforeCaption: befores[idx]?.caption || '',
      afterUrl: afters[idx]?.url || '',
      afterAlt: afters[idx]?.alt || '',
      afterCaption: afters[idx]?.caption || '',
    }));

    setEditingId(story._id);
    setForm({
      title: story.title || '',
      location: story.location || '',
      category: story.category || 'Turnkey Transformation',
      project: story.project?._id || story.project || '',
      clientName: story.clientName || '',
      initialRequirements: story.initialRequirements || '',
      challenges: story.challenges || '',
      designSolution: story.designSolution || '',
      executionStrategy: story.executionStrategy || '',
      finalOutcome: story.finalOutcome || '',
      videoUrl: story.videoUrl || '',
      quote: story.clientTestimonial?.quote || '',
      quoteAuthor: story.clientTestimonial?.author || '',
      quoteDesignation: story.clientTestimonial?.designation || '',
      isFeatured: Boolean(story.isFeatured),
      isPublished: Boolean(story.isPublished),
      pairs,
    });
    setPreviewPairIdx(0);
    setPickerTarget(null);
    setErrorMsg('');
    setShowModal(true);
  };

  const updatePair = (idx: number, patch: Partial<BeforeAfterPairForm>) => {
    setForm((prev) => ({
      ...prev,
      pairs: prev.pairs.map((pair, i) => (i === idx ? { ...pair, ...patch } : pair)),
    }));
  };

  const addPair = () => {
    setForm((prev) => {
      const next = [...prev.pairs, createEmptyPair()];
      setPreviewPairIdx(next.length - 1);
      return { ...prev, pairs: next };
    });
  };

  const removePair = (idx: number) => {
    setForm((prev) => {
      if (prev.pairs.length <= 1) {
        return { ...prev, pairs: [createEmptyPair()] };
      }
      const next = prev.pairs.filter((_, i) => i !== idx);
      setPreviewPairIdx((curr) => Math.min(curr, next.length - 1));
      return { ...prev, pairs: next };
    });
  };

  const movePair = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    setForm((prev) => {
      if (target < 0 || target >= prev.pairs.length) return prev;
      const copy = [...prev.pairs];
      const [moved] = copy.splice(idx, 1);
      copy.splice(target, 0, moved);
      return { ...prev, pairs: copy };
    });
    setPreviewPairIdx(target);
  };

  const handleUploadSide = async (pairIdx: number, side: 'before' | 'after', file: File) => {
    const key = `${pairIdx}-${side}`;
    setUploadingKey(key);
    setErrorMsg('');
    try {
      const { url } = await uploadAdminMedia(file, {
        category: 'success_story',
        title: `${form.title || 'Before-After'} (${side}) — ${file.name}`,
        altText: `${form.title || 'Transformation'} ${side}`,
      });
      if (side === 'before') {
        updatePair(pairIdx, { beforeUrl: url });
      } else {
        updatePair(pairIdx, { afterUrl: url });
      }
      setPreviewPairIdx(pairIdx);
      api
        .get('/media')
        .then((res) =>
          setMediaAssets((res.data.data || []).filter((m: any) => m.resourceType !== 'video'))
        )
        .catch(() => {});
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to upload image.');
    } finally {
      setUploadingKey(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const validPairs = form.pairs.filter((p) => p.beforeUrl.trim() || p.afterUrl.trim());
    if (validPairs.length === 0) {
      setErrorMsg('Please upload or enter at least one Before & After image pair.');
      return;
    }
    const incomplete = validPairs.find((p) => !p.beforeUrl.trim() || !p.afterUrl.trim());
    if (incomplete) {
      setErrorMsg('Every comparison pair needs both a Before image and an After image.');
      return;
    }

    const beforeImages = validPairs.map((p, idx) => ({
      url: p.beforeUrl.trim(),
      alt: p.beforeAlt.trim() || `${form.title} — Before view ${idx + 1}`,
      caption: p.beforeCaption.trim(),
    }));

    const afterImages = validPairs.map((p, idx) => ({
      url: p.afterUrl.trim(),
      alt: p.afterAlt.trim() || `${form.title} — After view ${idx + 1}`,
      caption: p.afterCaption.trim(),
    }));

    const payload: Record<string, any> = {
      title: form.title.trim(),
      location: form.location.trim(),
      category: form.category.trim(),
      clientName: form.clientName.trim(),
      initialRequirements: form.initialRequirements.trim(),
      challenges: form.challenges.trim(),
      designSolution: form.designSolution.trim(),
      executionStrategy: form.executionStrategy.trim(),
      finalOutcome: form.finalOutcome.trim(),
      videoUrl: form.videoUrl.trim(),
      beforeImages,
      afterImages,
      clientTestimonial: {
        quote: form.quote.trim(),
        author: form.quoteAuthor.trim(),
        designation: form.quoteDesignation.trim(),
      },
      isFeatured: form.isFeatured,
      isPublished: form.isPublished,
    };

    if (form.project) {
      payload.project = form.project;
    } else if (editingId) {
      payload.project = null;
    }

    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/success-stories/${editingId}`, payload);
      } else {
        await api.post('/success-stories', payload);
      }
      setShowModal(false);
      loadAll();
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || err?.message || 'Could not save case study.');
    } finally {
      setSaving(false);
    }
  };

  const togglePublished = async (story: any) => {
    await api.put(`/success-stories/${story._id}`, { isPublished: !story.isPublished });
    loadAll();
  };

  const toggleFeatured = async (story: any) => {
    await api.put(`/success-stories/${story._id}`, { isFeatured: !story.isFeatured });
    loadAll();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this Before & After story permanently?')) return;
    await api.delete(`/success-stories/${id}`);
    loadAll();
  };

  const activePreviewPair = form.pairs[previewPairIdx] || form.pairs[0];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#1E4E79]">
            Before & After Transformations
          </p>
          <h1 className="font-display text-3xl font-medium mt-1">
            Success Stories & Comparisons
          </h1>
          <p className="text-xs text-[#59677B] mt-1">
            Upload Before & After photo pairs, control homepage featured comparison, and publish client case studies.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-[#0D1B2A] text-white px-5 py-3 text-xs uppercase tracking-[0.18em] hover:bg-[#1E4E79] self-start"
        >
          <Plus className="w-4 h-4" /> Add Before & After Story
        </button>
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-[#59677B]">Loading Before & After stories...</div>
      ) : stories.length === 0 ? (
        <div className="bg-white border border-[#162235]/10 p-12 text-center text-sm text-[#59677B]">
          No Before & After case studies yet. Click “Add Before & After Story” to create one.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {stories.map((story) => {
            const pairCount = Math.max(
              story.beforeImages?.length || 0,
              story.afterImages?.length || 0
            );
            const beforeSrc = resolveAssetUrl(story.beforeImages?.[0]?.url) || '/samples/story-before.svg';
            const afterSrc = resolveAssetUrl(story.afterImages?.[0]?.url) || '/samples/story-after.svg';

            return (
              <div
                key={story._id}
                className="bg-white border border-[#162235]/10 flex flex-col overflow-hidden"
              >
                {/* Split Before / After Thumbnail Preview */}
                <div className="relative aspect-[16/10] bg-[#0D1B2A] grid grid-cols-2 overflow-hidden">
                  <div className="relative overflow-hidden border-r border-white/70">
                    <img
                      src={beforeSrc}
                      alt={`${story.title} before`}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-2 left-2 bg-[#0D1B2A]/85 text-[#F6F7F9] text-[10px] uppercase tracking-wider px-2 py-0.5">
                      Before
                    </span>
                  </div>
                  <div className="relative overflow-hidden">
                    <img
                      src={afterSrc}
                      alt={`${story.title} after`}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-2 right-2 bg-[#1E4E79]/95 text-white text-[10px] uppercase tracking-wider px-2 py-0.5">
                      After
                    </span>
                  </div>

                  <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
                    <span className="bg-[#0D1B2A]/85 text-white text-[10px] uppercase tracking-wider px-2.5 py-1 inline-flex items-center gap-1">
                      <SplitSquareHorizontal className="w-3 h-3 text-[#8EB4DA]" />
                      {pairCount} {pairCount === 1 ? 'Pair' : 'Pairs'}
                    </span>
                    {story.isFeatured && (
                      <span className="bg-[#1E4E79] text-white text-[10px] uppercase tracking-wider px-2.5 py-1">
                        Homepage Featured
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#1E4E79]">
                      {story.category} · {story.location || 'Pune'}
                    </p>
                    <h2 className="font-display text-lg font-medium mt-1 leading-snug">
                      {story.title}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#162235]/10">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => togglePublished(story)}
                        className={`inline-flex items-center gap-1 text-xs ${
                          story.isPublished ? 'text-emerald-700' : 'text-[#59677B]'
                        }`}
                      >
                        {story.isPublished ? (
                          <Eye className="w-3.5 h-3.5" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5" />
                        )}
                        {story.isPublished ? 'Published' : 'Draft'}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFeatured(story)}
                        title="Toggle Homepage Feature"
                        className={`inline-flex items-center gap-1 text-xs ${
                          story.isFeatured ? 'text-[#1E4E79] font-medium' : 'text-[#59677B]'
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${story.isFeatured ? 'fill-current' : ''}`} />
                        {story.isFeatured ? 'Featured' : 'Feature'}
                      </button>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(story)}
                        className="p-2 border border-[#162235]/15 hover:border-[#1E4E79]"
                        aria-label={`Edit ${story.title}`}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(story._id)}
                        className="p-2 border border-[#162235]/15 hover:border-red-500 text-red-600"
                        aria-label={`Delete ${story.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-0 sm:p-4 overflow-y-auto">
          <form
            onSubmit={handleSubmit}
            className="bg-white w-full max-w-5xl h-full sm:h-auto sm:max-h-[92vh] overflow-y-auto p-5 sm:p-6 md:p-8 space-y-6"
          >
            <div className="flex items-center justify-between border-b border-[#162235]/10 pb-4 sticky top-0 bg-white z-20">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-medium">
                  {editingId ? 'Edit Before & After Story' : 'Create Before & After Story'}
                </h2>
                <p className="text-[11px] text-[#59677B]">
                  Add matching Before & After photo pairs and preview the interactive comparison slider live.
                </p>
              </div>
              <button type="button" onClick={() => setShowModal(false)} className="p-2 -mr-2">
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-4 py-3">
                {errorMsg}
              </div>
            )}

            {/* BEFORE & AFTER IMAGE PAIRS MANAGER */}
            <div className="bg-[#F6F7F9] border border-[#162235]/10 p-4 sm:p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[#1E4E79] font-medium">
                    Before & After Image Pairs ({form.pairs.length})
                  </p>
                  <p className="text-[11px] text-[#59677B]">
                    Upload directly, paste any image URL, or pick from the Media Library.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addPair}
                  className="inline-flex items-center gap-1.5 bg-[#0D1B2A] text-white px-4 py-2 text-xs uppercase tracking-wider hover:bg-[#1E4E79]"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Another Pair
                </button>
              </div>

              <div className="space-y-4">
                {form.pairs.map((pair, idx) => (
                  <div
                    key={idx}
                    className={`bg-white border p-4 space-y-4 text-xs ${
                      previewPairIdx === idx ? 'border-[#1E4E79]' : 'border-[#162235]/15'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-[#162235]/10 pb-2.5">
                      <button
                        type="button"
                        onClick={() => setPreviewPairIdx(idx)}
                        className="inline-flex items-center gap-2 font-medium text-[#162235]"
                      >
                        <span className="bg-[#0D1B2A] text-white text-[10px] font-mono px-2 py-0.5">
                          PAIR 0{idx + 1}
                        </span>
                        <span className="text-[11px] text-[#1E4E79]">
                          {previewPairIdx === idx ? 'Showing in Live Preview ↓' : 'Click to Preview'}
                        </span>
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => movePair(idx, -1)}
                          className="p-1.5 border border-[#162235]/15 disabled:opacity-30"
                          title="Move Up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === form.pairs.length - 1}
                          onClick={() => movePair(idx, 1)}
                          className="p-1.5 border border-[#162235]/15 disabled:opacity-30"
                          title="Move Down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removePair(idx)}
                          className="p-1.5 border border-[#162235]/15 text-red-600 hover:border-red-400"
                          title="Remove Pair"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* BEFORE COLUMN */}
                      <div className="space-y-2 border border-[#162235]/10 p-3 bg-[#F6F7F9]/50">
                        <div className="flex items-center justify-between">
                          <span className="uppercase tracking-wider font-medium text-[#162235]">
                            Before Image *
                          </span>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                setPickerTarget(
                                  pickerTarget?.pairIdx === idx && pickerTarget.side === 'before'
                                    ? null
                                    : { pairIdx: idx, side: 'before' }
                                )
                              }
                              className="inline-flex items-center gap-1 border border-[#162235]/20 bg-white px-2.5 py-1 text-[11px] hover:border-[#1E4E79]"
                            >
                              <Images className="w-3 h-3" /> Library
                            </button>
                            <label className="inline-flex items-center gap-1 bg-[#0D1B2A] text-white px-2.5 py-1 text-[11px] cursor-pointer hover:bg-[#1E4E79]">
                              <Upload className="w-3 h-3" />
                              <span>{uploadingKey === `${idx}-before` ? 'Uploading...' : 'Upload'}</span>
                              <input
                                type="file"
                                accept="image/*"
                                disabled={Boolean(uploadingKey)}
                                className="hidden"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  e.target.value = '';
                                  if (f) handleUploadSide(idx, 'before', f);
                                }}
                              />
                            </label>
                          </div>
                        </div>

                        <input
                          value={pair.beforeUrl}
                          onChange={(e) => updatePair(idx, { beforeUrl: e.target.value })}
                          placeholder="Before image URL or upload file..."
                          className="w-full border border-[#162235]/20 bg-white px-3 py-2"
                        />
                        <input
                          value={pair.beforeCaption}
                          onChange={(e) => updatePair(idx, { beforeCaption: e.target.value })}
                          placeholder="Before caption (e.g., Raw brick & RCC frame stage)"
                          className="w-full border border-[#162235]/15 bg-white px-3 py-1.5 text-[11px]"
                        />

                        {pair.beforeUrl && (
                          <img
                            src={resolveAssetUrl(pair.beforeUrl)}
                            alt="Before preview"
                            className="w-full h-32 object-cover bg-[#0D1B2A] border border-[#162235]/15"
                          />
                        )}
                      </div>

                      {/* AFTER COLUMN */}
                      <div className="space-y-2 border border-[#1E4E79]/25 p-3 bg-[#EBEFF4]/40">
                        <div className="flex items-center justify-between">
                          <span className="uppercase tracking-wider font-medium text-[#1E4E79]">
                            After Image *
                          </span>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                setPickerTarget(
                                  pickerTarget?.pairIdx === idx && pickerTarget.side === 'after'
                                    ? null
                                    : { pairIdx: idx, side: 'after' }
                                )
                              }
                              className="inline-flex items-center gap-1 border border-[#162235]/20 bg-white px-2.5 py-1 text-[11px] hover:border-[#1E4E79]"
                            >
                              <Images className="w-3 h-3" /> Library
                            </button>
                            <label className="inline-flex items-center gap-1 bg-[#1E4E79] text-white px-2.5 py-1 text-[11px] cursor-pointer hover:bg-[#163A5C]">
                              <Upload className="w-3 h-3" />
                              <span>{uploadingKey === `${idx}-after` ? 'Uploading...' : 'Upload'}</span>
                              <input
                                type="file"
                                accept="image/*"
                                disabled={Boolean(uploadingKey)}
                                className="hidden"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  e.target.value = '';
                                  if (f) handleUploadSide(idx, 'after', f);
                                }}
                              />
                            </label>
                          </div>
                        </div>

                        <input
                          value={pair.afterUrl}
                          onChange={(e) => updatePair(idx, { afterUrl: e.target.value })}
                          placeholder="After image URL or upload file..."
                          className="w-full border border-[#162235]/20 bg-white px-3 py-2"
                        />
                        <input
                          value={pair.afterCaption}
                          onChange={(e) => updatePair(idx, { afterCaption: e.target.value })}
                          placeholder="After caption (e.g., Completed living space with cove light)"
                          className="w-full border border-[#162235]/15 bg-white px-3 py-1.5 text-[11px]"
                        />

                        {pair.afterUrl && (
                          <img
                            src={resolveAssetUrl(pair.afterUrl)}
                            alt="After preview"
                            className="w-full h-32 object-cover bg-[#0D1B2A] border border-[#162235]/15"
                          />
                        )}
                      </div>
                    </div>

                    {/* INLINE MEDIA LIBRARY PICKER FOR THIS PAIR */}
                    {pickerTarget?.pairIdx === idx && (
                      <div className="border border-[#1E4E79]/40 bg-[#F6F7F9] p-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] uppercase tracking-wider font-medium text-[#1E4E79]">
                            Select {pickerTarget.side.toUpperCase()} image from Media Library
                          </span>
                          <button
                            type="button"
                            onClick={() => setPickerTarget(null)}
                            className="text-[11px] underline text-[#59677B]"
                          >
                            Close
                          </button>
                        </div>
                        {mediaAssets.length === 0 ? (
                          <p className="text-[11px] text-[#59677B]">No uploaded library images yet.</p>
                        ) : (
                          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 max-h-40 overflow-y-auto">
                            {mediaAssets.map((m) => (
                              <button
                                key={m._id}
                                type="button"
                                onClick={() => {
                                  if (pickerTarget.side === 'before') {
                                    updatePair(idx, { beforeUrl: m.url });
                                  } else {
                                    updatePair(idx, { afterUrl: m.url });
                                  }
                                  setPreviewPairIdx(idx);
                                  setPickerTarget(null);
                                }}
                                className="group border border-[#162235]/15 hover:border-[#1E4E79] bg-white overflow-hidden text-left"
                              >
                                <img
                                  src={resolveAssetUrl(m.url)}
                                  alt={m.title}
                                  className="w-full h-14 object-cover bg-[#0D1B2A]"
                                />
                                <p className="px-1.5 py-1 text-[10px] truncate">{m.title}</p>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* LIVE INTERACTIVE BEFORE/AFTER SLIDER PREVIEW */}
              {activePreviewPair?.beforeUrl && activePreviewPair?.afterUrl && (
                <div className="bg-white border border-[#162235]/15 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] uppercase tracking-[0.18em] text-[#1E4E79] font-medium">
                      Live Interactive Preview — Pair 0{previewPairIdx + 1}
                    </span>
                    <span className="text-[11px] text-[#59677B]">Drag handle to test alignment</span>
                  </div>
                  <div className="max-w-xl">
                    <BeforeAfterSlider
                      beforeUrl={activePreviewPair.beforeUrl}
                      afterUrl={activePreviewPair.afterUrl}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* CASE STUDY DETAILS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="md:col-span-2">
                <label className="block uppercase tracking-wider text-[#59677B] mb-1">
                  Story Title *
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g., Zaware Bungalow — Contemporary Family Villa"
                  className="w-full border border-[#162235]/20 px-3 py-2"
                />
              </div>
              <div>
                <label className="block uppercase tracking-wider text-[#59677B] mb-1">Location</label>
                <input
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="w-full border border-[#162235]/20 px-3 py-2"
                />
              </div>
              <div>
                <label className="block uppercase tracking-wider text-[#59677B] mb-1">Category</label>
                <input
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full border border-[#162235]/20 px-3 py-2"
                />
              </div>
              <div>
                <label className="block uppercase tracking-wider text-[#59677B] mb-1">
                  Linked Project (Optional)
                </label>
                <select
                  value={form.project}
                  onChange={(e) => setForm({ ...form, project: e.target.value })}
                  className="w-full border border-[#162235]/20 px-3 py-2"
                >
                  <option value="">— No linked project —</option>
                  {projects.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block uppercase tracking-wider text-[#59677B] mb-1">
                  Client Name (Public Label)
                </label>
                <input
                  value={form.clientName}
                  onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                  className="w-full border border-[#162235]/20 px-3 py-2"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block uppercase tracking-wider text-[#59677B] mb-1">
                  Walkthrough Video URL (Optional)
                </label>
                <input
                  value={form.videoUrl}
                  onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                  placeholder="https://...mp4"
                  className="w-full border border-[#162235]/20 px-3 py-2"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block uppercase tracking-wider text-[#59677B] mb-1">
                  Initial Requirements
                </label>
                <textarea
                  rows={2}
                  value={form.initialRequirements}
                  onChange={(e) => setForm({ ...form, initialRequirements: e.target.value })}
                  className="w-full border border-[#162235]/20 px-3 py-2"
                />
              </div>
              <div>
                <label className="block uppercase tracking-wider text-[#59677B] mb-1">
                  Challenges
                </label>
                <textarea
                  rows={2}
                  value={form.challenges}
                  onChange={(e) => setForm({ ...form, challenges: e.target.value })}
                  className="w-full border border-[#162235]/20 px-3 py-2"
                />
              </div>
              <div>
                <label className="block uppercase tracking-wider text-[#59677B] mb-1">
                  Design Solution
                </label>
                <textarea
                  rows={2}
                  value={form.designSolution}
                  onChange={(e) => setForm({ ...form, designSolution: e.target.value })}
                  className="w-full border border-[#162235]/20 px-3 py-2"
                />
              </div>
              <div>
                <label className="block uppercase tracking-wider text-[#59677B] mb-1">
                  Execution Strategy
                </label>
                <textarea
                  rows={2}
                  value={form.executionStrategy}
                  onChange={(e) => setForm({ ...form, executionStrategy: e.target.value })}
                  className="w-full border border-[#162235]/20 px-3 py-2"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block uppercase tracking-wider text-[#59677B] mb-1">
                  Final Outcome
                </label>
                <textarea
                  rows={2}
                  value={form.finalOutcome}
                  onChange={(e) => setForm({ ...form, finalOutcome: e.target.value })}
                  className="w-full border border-[#162235]/20 px-3 py-2"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block uppercase tracking-wider text-[#59677B] mb-1">
                  Client Quote (Optional)
                </label>
                <textarea
                  rows={2}
                  value={form.quote}
                  onChange={(e) => setForm({ ...form, quote: e.target.value })}
                  className="w-full border border-[#162235]/20 px-3 py-2"
                />
              </div>
              <div>
                <label className="block uppercase tracking-wider text-[#59677B] mb-1">
                  Quote Author
                </label>
                <input
                  value={form.quoteAuthor}
                  onChange={(e) => setForm({ ...form, quoteAuthor: e.target.value })}
                  className="w-full border border-[#162235]/20 px-3 py-2"
                />
              </div>
              <div>
                <label className="block uppercase tracking-wider text-[#59677B] mb-1">
                  Author Designation
                </label>
                <input
                  value={form.quoteDesignation}
                  onChange={(e) => setForm({ ...form, quoteDesignation: e.target.value })}
                  className="w-full border border-[#162235]/20 px-3 py-2"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6 text-xs pt-2 border-t border-[#162235]/10">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                />
                <span>Feature on Homepage Comparison</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                />
                <span>Published on Public Website</span>
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-[#162235]/10 sticky bottom-0 bg-white pb-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="border border-[#162235]/20 px-5 py-2.5 text-xs uppercase tracking-wider"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="bg-[#0D1B2A] text-white px-6 py-2.5 text-xs uppercase tracking-wider hover:bg-[#1E4E79] disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Before & After Story'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
