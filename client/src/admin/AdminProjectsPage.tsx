import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Eye, EyeOff, Upload, X } from 'lucide-react';
import { api, resolveAssetUrl } from '../services/api';
import { uploadAdminMedia } from '../utils/uploadMedia';

const emptyForm = {
  title: '',
  slug: '',
  category: 'architecture',
  typology: 'residential',
  location: 'Pune, Maharashtra',
  status: 'completed',
  completionYear: '2024',
  areaSqFt: '',
  clientNamePublic: '',
  showClientName: false,
  coverImageUrl: '',
  coverImageAlt: '',
  galleryUrls: '',
  videoUrl: '',
  summary: '',
  description: '',
  designConcept: '',
  challenges: '',
  executionApproach: '',
  services: [] as string[],
  teamMembers: [] as string[],
  workers: [] as string[],
  suppliers: [] as string[],
  manufacturers: [] as string[],
  materials: [] as string[],
  metaTitle: '',
  metaDescription: '',
  isFeatured: false,
  isPublished: true,
};

export const AdminProjectsPage: React.FC = () => {
  const [projects, setProjects] = useState<any[]>([]);
  const [refs, setRefs] = useState<any>({
    services: [],
    team: [],
    workers: [],
    suppliers: [],
    manufacturers: [],
    materials: [],
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [uploading, setUploading] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const loadAll = async () => {
    const [pRes, sRes, tRes, wRes, supRes, manRes, matRes] = await Promise.allSettled([
      api.get('/projects/admin/all'),
      api.get('/services/admin/all'),
      api.get('/team/admin/all'),
      api.get('/workers/admin/all'),
      api.get('/suppliers/admin/all'),
      api.get('/manufacturers/admin/all'),
      api.get('/materials/admin/all'),
    ]);
    if (pRes.status === 'fulfilled') setProjects(pRes.value.data.data || []);
    setRefs({
      services: sRes.status === 'fulfilled' ? sRes.value.data.data : [],
      team: tRes.status === 'fulfilled' ? tRes.value.data.data : [],
      workers: wRes.status === 'fulfilled' ? wRes.value.data.data : [],
      suppliers: supRes.status === 'fulfilled' ? supRes.value.data.data : [],
      manufacturers: manRes.status === 'fulfilled' ? manRes.value.data.data : [],
      materials: matRes.status === 'fulfilled' ? matRes.value.data.data : [],
    });
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setErrorMsg('');
    setShowModal(true);
  };

  const openEdit = (p: any) => {
    setEditingId(p._id);
    setErrorMsg('');
    setForm({
      title: p.title || '',
      slug: p.slug || '',
      category: p.category || 'architecture',
      typology: p.typology || 'residential',
      location: p.location || '',
      status: p.status || 'completed',
      completionYear: p.completionYear || '',
      areaSqFt: p.areaSqFt || '',
      clientNamePublic: p.clientNamePublic || '',
      showClientName: Boolean(p.showClientName),
      coverImageUrl: p.coverImage?.url || '',
      coverImageAlt: p.coverImage?.alt || '',
      galleryUrls: (p.gallery || []).map((g: any) => g.url).join('\n'),
      videoUrl: p.videos?.[0]?.url || '',
      summary: p.summary || '',
      description: p.description || '',
      designConcept: p.designConcept || '',
      challenges: p.challenges || '',
      executionApproach: p.executionApproach || '',
      services: (p.services || []).map((x: any) => x._id || x),
      teamMembers: (p.teamMembers || []).map((x: any) => x._id || x),
      workers: (p.workers || []).map((x: any) => x._id || x),
      suppliers: (p.suppliers || []).map((x: any) => x._id || x),
      manufacturers: (p.manufacturers || []).map((x: any) => x._id || x),
      materials: (p.materials || []).map((x: any) => x._id || x),
      metaTitle: p.seo?.metaTitle || '',
      metaDescription: p.seo?.metaDescription || '',
      isFeatured: Boolean(p.isFeatured),
      isPublished: Boolean(p.isPublished),
    });
    setShowModal(true);
  };

  const handleUploadCover = async (file: File) => {
    setUploading(true);
    setErrorMsg('');
    try {
      const { url } = await uploadAdminMedia(file, {
        category: 'project',
        title: form.title || file.name,
        altText: form.coverImageAlt || form.title || file.name,
      });
      setForm((prev) => ({ ...prev, coverImageUrl: url }));
    } catch (err: any) {
      setErrorMsg(err?.message || 'Cover image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleUploadGallery = async (files: File[]) => {
    if (!files.length) return;
    setUploadingGallery(true);
    setErrorMsg('');
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const { url } = await uploadAdminMedia(file, {
          category: 'project',
          title: `${form.title || 'Project'} — ${file.name}`,
          altText: form.title || file.name,
        });
        uploadedUrls.push(url);
      }
      setForm((prev) => {
        const existing = prev.galleryUrls
          .split('\n')
          .map((u) => u.trim())
          .filter(Boolean);
        return { ...prev, galleryUrls: [...existing, ...uploadedUrls].join('\n') };
      });
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gallery upload failed.');
    } finally {
      setUploadingGallery(false);
    }
  };

  const toggleId = (field: keyof typeof emptyForm, id: string) => {
    setForm((prev) => {
      const arr = prev[field] as string[];
      return {
        ...prev,
        [field]: arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id],
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      slug: form.slug || undefined,
      category: form.category,
      typology: form.typology,
      location: form.location,
      status: form.status,
      completionYear: form.completionYear,
      areaSqFt: form.areaSqFt,
      clientNamePublic: form.clientNamePublic,
      showClientName: form.showClientName,
      coverImage: { url: form.coverImageUrl, alt: form.coverImageAlt || form.title },
      gallery: form.galleryUrls
        .split('\n')
        .map((u) => u.trim())
        .filter(Boolean)
        .map((url) => ({ url, alt: form.title })),
      videos: form.videoUrl.trim() ? [{ title: 'Walkthrough', url: form.videoUrl.trim() }] : [],
      summary: form.summary,
      description: form.description,
      designConcept: form.designConcept,
      challenges: form.challenges,
      executionApproach: form.executionApproach,
      services: form.services,
      teamMembers: form.teamMembers,
      workers: form.workers,
      suppliers: form.suppliers,
      manufacturers: form.manufacturers,
      materials: form.materials,
      seo: { metaTitle: form.metaTitle, metaDescription: form.metaDescription },
      isFeatured: form.isFeatured,
      isPublished: form.isPublished,
    };

    setErrorMsg('');
    try {
      if (editingId) {
        await api.put(`/projects/${editingId}`, payload);
      } else {
        await api.post('/projects', payload);
      }
      setShowModal(false);
      loadAll();
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || err?.message || 'Could not save project.');
    }
  };

  const togglePublish = async (p: any) => {
    setErrorMsg('');
    try {
      await api.put(`/projects/${p._id}`, { isPublished: !p.isPublished });
      await loadAll();
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || err?.message || 'Could not update publish status.');
    }
  };

  const handleDelete = async (id: string) => {
    setErrorMsg('');
    setDeletingId(id);
    try {
      await api.delete(`/projects/${id}`);
      setProjects((prev) => prev.filter((item) => item._id !== id));
      setConfirmDeleteId(null);
      await loadAll();
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || err?.message || 'Could not delete project.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#1E4E79]">Portfolio Management</p>
          <h1 className="font-display text-3xl font-medium mt-1">Projects</h1>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-[#0D1B2A] text-white px-5 py-3 text-xs uppercase tracking-[0.18em] hover:bg-[#1E4E79]"
        >
          <Plus className="w-4 h-4" /> New Project
        </button>
      </div>

      {errorMsg && !showModal && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-4 py-3 flex items-center justify-between">
          <span>{errorMsg}</span>
          <button type="button" onClick={() => setErrorMsg('')} className="underline ml-4">
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((p) => (
          <div key={p._id} className="bg-white border border-[#162235]/10 flex flex-col">
            <div className="aspect-[16/10] bg-[#0D1B2A] relative overflow-hidden">
              <img
                src={resolveAssetUrl(p.coverImage?.url) || '/samples/hero-villa.jpg'}
                alt={p.title}
                onError={(e) => {
                  const img = e.currentTarget;
                  if (img.dataset.fallbackApplied) return;
                  img.dataset.fallbackApplied = '1';
                  img.src = '/samples/hero-villa.jpg';
                }}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3 flex gap-2">
                <span className="bg-[#0D1B2A]/85 text-white text-[10px] uppercase tracking-wider px-2.5 py-1">
                  {p.category.replace('_', ' ')}
                </span>
                {p.isFeatured && (
                  <span className="bg-[#1E4E79] text-white text-[10px] uppercase tracking-wider px-2.5 py-1">
                    Featured
                  </span>
                )}
              </div>
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <h2 className="font-display text-lg font-medium">{p.title}</h2>
                <p className="text-xs text-[#59677B] mt-1">{p.location} · {p.status}</p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-[#162235]/10">
                <button
                  type="button"
                  onClick={() => togglePublish(p)}
                  className={`inline-flex items-center gap-1 text-xs ${
                    p.isPublished ? 'text-emerald-700' : 'text-[#59677B]'
                  }`}
                >
                  {p.isPublished ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  {p.isPublished ? 'Published' : 'Draft'}
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="p-2 border border-[#162235]/15 hover:border-[#1E4E79]"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  {confirmDeleteId === p._id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={deletingId === p._id}
                        onClick={() => handleDelete(p._id)}
                        className="px-2.5 py-1.5 bg-red-600 text-white text-[10px] uppercase tracking-wider hover:bg-red-700 disabled:opacity-50"
                      >
                        {deletingId === p._id ? 'Deleting...' : 'Confirm'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1.5 border border-[#162235]/20 text-[10px] uppercase tracking-wider"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(p._id)}
                      className="p-2 border border-[#162235]/15 hover:border-red-500 text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-0 sm:p-4 overflow-y-auto">
          <form
            onSubmit={handleSubmit}
            className="bg-white w-full max-w-4xl h-full sm:h-auto sm:max-h-[90vh] overflow-y-auto p-5 sm:p-6 md:p-8 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-[#162235]/10 pb-4 sticky top-0 bg-white z-10">
              <h2 className="font-display text-xl sm:text-2xl font-medium">
                {editingId ? 'Edit Project' : 'Create Project'}
              </h2>
              <button type="button" onClick={() => setShowModal(false)} className="p-2 -mr-2">
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-4 py-3">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block uppercase tracking-wider text-[#59677B] mb-1">Title *</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full border border-[#162235]/20 px-3 py-2"
                />
              </div>
              <div>
                <label className="block uppercase tracking-wider text-[#59677B] mb-1">Slug (Optional)</label>
                <input
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  className="w-full border border-[#162235]/20 px-3 py-2"
                />
              </div>
              <div>
                <label className="block uppercase tracking-wider text-[#59677B] mb-1">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full border border-[#162235]/20 px-3 py-2"
                >
                  <option value="architecture">Architecture</option>
                  <option value="interior_design">Interior Design</option>
                  <option value="construction">Construction</option>
                  <option value="turnkey">Turnkey</option>
                  <option value="landscape">Landscape</option>
                </select>
              </div>
              <div>
                <label className="block uppercase tracking-wider text-[#59677B] mb-1">Typology</label>
                <select
                  value={form.typology}
                  onChange={(e) => setForm({ ...form, typology: e.target.value })}
                  className="w-full border border-[#162235]/20 px-3 py-2"
                >
                  <option value="residential">Residential</option>
                  <option value="commercial">Commercial</option>
                  <option value="mixed_use">Mixed-Use</option>
                  <option value="housing">Housing</option>
                  <option value="institutional">Institutional</option>
                  <option value="hospitality">Hospitality</option>
                </select>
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
                <label className="block uppercase tracking-wider text-[#59677B] mb-1">Status & Year</label>
                <div className="flex gap-2">
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="flex-1 border border-[#162235]/20 px-3 py-2"
                  >
                    <option value="completed">Completed</option>
                    <option value="ongoing">Ongoing</option>
                    <option value="concept">Concept</option>
                  </select>
                  <input
                    value={form.completionYear}
                    onChange={(e) => setForm({ ...form, completionYear: e.target.value })}
                    placeholder="Year"
                    className="w-24 border border-[#162235]/20 px-3 py-2"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-2">
                <label className="block uppercase tracking-wider text-[#59677B] mb-1">Cover Image URL</label>
                <div className="flex gap-2">
                  <input
                    value={form.coverImageUrl}
                    onChange={(e) => setForm({ ...form, coverImageUrl: e.target.value })}
                    placeholder="/samples/hero-villa.jpg or upload / paste image URL"
                    className="flex-1 border border-[#162235]/20 px-3 py-2"
                  />
                  <label className="inline-flex items-center gap-1.5 bg-[#0D1B2A] text-white px-3 py-2 cursor-pointer hover:bg-[#1E4E79]">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploading ? 'Uploading...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploading}
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (file) handleUploadCover(file);
                      }}
                    />
                  </label>
                </div>
                {form.coverImageUrl && (
                  <div className="flex items-center gap-3 p-2 bg-[#F6F7F9] border border-[#162235]/10">
                    <img
                      src={resolveAssetUrl(form.coverImageUrl)}
                      alt="Cover preview"
                      className="w-20 h-14 object-cover bg-[#0D1B2A] shrink-0"
                    />
                    <span className="text-[11px] text-[#59677B] truncate">{form.coverImageUrl}</span>
                  </div>
                )}
              </div>
              <div>
                <label className="block uppercase tracking-wider text-[#59677B] mb-1">Video URL (Optional)</label>
                <input
                  value={form.videoUrl}
                  onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                  placeholder="https://...mp4"
                  className="w-full border border-[#162235]/20 px-3 py-2"
                />
              </div>
            </div>

            <div className="text-xs space-y-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="block uppercase tracking-wider text-[#59677B]">
                    Gallery Image URLs (one per line)
                  </label>
                  <label className="inline-flex items-center gap-1.5 bg-[#F6F7F9] border border-[#162235]/20 px-3 py-1.5 cursor-pointer hover:border-[#1E4E79]">
                    <Upload className="w-3.5 h-3.5 text-[#1E4E79]" />
                    <span>{uploadingGallery ? 'Uploading...' : 'Upload Gallery Images'}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      disabled={uploadingGallery}
                      className="hidden"
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []);
                        e.target.value = '';
                        if (files.length) handleUploadGallery(files);
                      }}
                    />
                  </label>
                </div>
                <textarea
                  rows={2}
                  value={form.galleryUrls}
                  onChange={(e) => setForm({ ...form, galleryUrls: e.target.value })}
                  className="w-full border border-[#162235]/20 px-3 py-2"
                />
                {form.galleryUrls.trim() && (
                  <div className="flex flex-wrap gap-2">
                    {form.galleryUrls
                      .split('\n')
                      .map((u) => u.trim())
                      .filter(Boolean)
                      .map((u, i) => (
                        <img
                          key={`${u}-${i}`}
                          src={resolveAssetUrl(u)}
                          alt={`Gallery ${i + 1}`}
                          className="w-16 h-12 object-cover border border-[#162235]/15 bg-[#0D1B2A]"
                        />
                      ))}
                  </div>
                )}
              </div>
              <div>
                <label className="block uppercase tracking-wider text-[#59677B] mb-1">Summary</label>
                <input
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  className="w-full border border-[#162235]/20 px-3 py-2"
                />
              </div>
              <div>
                <label className="block uppercase tracking-wider text-[#59677B] mb-1">Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full border border-[#162235]/20 px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block uppercase tracking-wider text-[#59677B] mb-1">Design Concept</label>
                  <textarea
                    rows={2}
                    value={form.designConcept}
                    onChange={(e) => setForm({ ...form, designConcept: e.target.value })}
                    className="w-full border border-[#162235]/20 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block uppercase tracking-wider text-[#59677B] mb-1">Challenges</label>
                  <textarea
                    rows={2}
                    value={form.challenges}
                    onChange={(e) => setForm({ ...form, challenges: e.target.value })}
                    className="w-full border border-[#162235]/20 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block uppercase tracking-wider text-[#59677B] mb-1">Execution Approach</label>
                  <textarea
                    rows={2}
                    value={form.executionApproach}
                    onChange={(e) => setForm({ ...form, executionApproach: e.target.value })}
                    className="w-full border border-[#162235]/20 px-3 py-2"
                  />
                </div>
              </div>
            </div>

            {/* Ecosystem Connections */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs border-t border-[#162235]/10 pt-4">
              {[
                { key: 'services', label: 'Services', items: refs.services, nameField: 'title' },
                { key: 'teamMembers', label: 'Team / Architects', items: refs.team, nameField: 'name' },
                { key: 'materials', label: 'Materials Used', items: refs.materials, nameField: 'name' },
                { key: 'suppliers', label: 'Suppliers', items: refs.suppliers, nameField: 'name' },
                { key: 'manufacturers', label: 'Manufacturers', items: refs.manufacturers, nameField: 'name' },
                { key: 'workers', label: 'Execution Crews', items: refs.workers, nameField: 'name' },
              ].map((group) => (
                <div key={group.key} className="border border-[#162235]/10 p-3 max-h-36 overflow-y-auto">
                  <p className="font-medium uppercase tracking-wider text-[#1E4E79] mb-2">
                    {group.label}
                  </p>
                  {group.items.map((item: any) => (
                    <label key={item._id} className="flex items-center gap-2 py-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={(form[group.key as keyof typeof emptyForm] as string[]).includes(item._id)}
                        onChange={() => toggleId(group.key as keyof typeof emptyForm, item._id)}
                      />
                      <span className="truncate">{item[group.nameField]}</span>
                    </label>
                  ))}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-6 text-xs pt-2">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                />
                <span>Published on Website</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                />
                <span>Featured on Homepage</span>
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
                className="bg-[#0D1B2A] text-white px-6 py-2.5 text-xs uppercase tracking-wider hover:bg-[#1E4E79]"
              >
                Save Project
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
