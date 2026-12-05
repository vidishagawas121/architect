import React, { useEffect, useState } from 'react';
import { Upload, Trash2, Copy, Check } from 'lucide-react';
import { api, resolveAssetUrl } from '../services/api';

export const AdminMediaPage: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  const [category, setCategory] = useState('all');
  const [uploadCat, setUploadCat] = useState('project');
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const load = () => {
    const params = category !== 'all' ? `?category=${category}` : '';
    api.get(`/media${params}`).then((res) => setItems(res.data.data || []));
  };

  useEffect(() => {
    load();
  }, [category]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('category', uploadCat);
      fd.append('title', file.name);
      fd.append('altText', file.name);
      await api.post('/media/upload', fd);
      load();
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this media asset permanently?')) return;
    await api.delete(`/media/${id}`);
    load();
  };

  const copyUrl = (id: string, url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#1E4E79]">Centralized Assets</p>
          <h1 className="font-display text-3xl font-medium mt-1">Media Library</h1>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={uploadCat}
            onChange={(e) => setUploadCat(e.target.value)}
            className="bg-white border border-[#162235]/20 px-3 py-2.5 text-xs"
          >
            <option value="project">Project</option>
            <option value="interior">Interior</option>
            <option value="material">Material</option>
            <option value="success_story">Success Story</option>
            <option value="team">Team</option>
            <option value="cms">CMS / Hero</option>
          </select>
          <label className="inline-flex items-center gap-2 bg-[#0D1B2A] text-white px-5 py-3 text-xs uppercase tracking-[0.16em] cursor-pointer hover:bg-[#1E4E79]">
            <Upload className="w-4 h-4" />
            <span>{uploading ? 'Uploading...' : 'Upload File'}</span>
            <input type="file" accept="image/*,video/*,.pdf" className="hidden" onChange={handleUpload} />
          </label>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {['all', 'project', 'interior', 'material', 'success_story', 'team', 'cms', 'other'].map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            className={`px-4 py-2 text-xs uppercase tracking-[0.16em] border ${
              category === c ? 'bg-[#0D1B2A] text-white border-[#0D1B2A]' : 'bg-white border-[#162235]/15'
            }`}
          >
            {c.replace('_', ' ')}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {items.map((item) => (
          <div key={item._id} className="bg-white border border-[#162235]/10 overflow-hidden flex flex-col">
            <div className="aspect-[4/3] bg-[#0D1B2A] flex items-center justify-center overflow-hidden">
              {item.resourceType === 'video' ? (
                <video src={resolveAssetUrl(item.url)} controls className="w-full h-full object-cover" />
              ) : (
                <img
                  src={resolveAssetUrl(item.url)}
                  alt={item.altText || item.title}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <div className="p-4 space-y-2 text-xs flex-1 flex flex-col justify-between">
              <div>
                <p className="font-medium truncate">{item.title}</p>
                <p className="text-[10px] uppercase tracking-wider text-[#59677B]">
                  {item.category} · {item.storageProvider}
                </p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#162235]/10">
                <button
                  type="button"
                  onClick={() => copyUrl(item._id, item.url)}
                  className="inline-flex items-center gap-1 text-[#1E4E79] hover:underline"
                >
                  {copiedId === item._id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedId === item._id ? 'Copied' : 'Copy Path'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item._id)}
                  className="text-red-600 hover:text-red-800"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
