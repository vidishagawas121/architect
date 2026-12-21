import React, { useEffect, useState } from 'react';
import { Check, Save, Upload } from 'lucide-react';
import { api, resolveAssetUrl } from '../services/api';
import { useSettings } from '../context/SettingsContext';
import { uploadAdminMedia } from '../utils/uploadMedia';

export const AdminCmsPage: React.FC = () => {
  const { refreshSettings } = useSettings();
  const [settingsForm, setSettingsForm] = useState<any>(null);
  const [aboutPage, setAboutPage] = useState<any>(null);
  const [saved, setSaved] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    Promise.allSettled([api.get('/settings'), api.get('/pages/about')]).then(([sRes, pRes]) => {
      if (sRes.status === 'fulfilled') setSettingsForm(sRes.value.data.data);
      if (pRes.status === 'fulfilled') setAboutPage(pRes.value.data.data);
    });
  }, []);

  if (!settingsForm) {
    return <div className="py-12 text-sm text-[#59677B]">Loading CMS configuration...</div>;
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await api.put('/settings', settingsForm);
      if (aboutPage) {
        await api.put('/pages/about', aboutPage);
      }
      await refreshSettings();
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || err?.message || 'Failed to save CMS settings.');
    }
  };

  const handleCmsImageUpload = async (target: 'hero' | 'about', file: File) => {
    setUploadingKey(target);
    setErrorMsg('');
    try {
      const { url } = await uploadAdminMedia(file, {
        category: 'cms',
        title: target === 'hero' ? 'Homepage Hero Image' : 'About Preview Image',
        altText: target === 'hero' ? 'Homepage Hero' : 'About Studio',
      });
      if (target === 'hero') {
        setSettingsForm((prev: any) => ({
          ...prev,
          hero: { ...prev.hero, backgroundImage: url },
        }));
      } else {
        setSettingsForm((prev: any) => ({
          ...prev,
          aboutPreview: { ...prev.aboutPreview, image: url },
        }));
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Image upload failed.');
    } finally {
      setUploadingKey(null);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-10 max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#1E4E79]">Dynamic Content & SEO</p>
          <h1 className="font-display text-3xl font-medium mt-1">Website CMS & Settings</h1>
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-2 bg-[#0D1B2A] text-white px-6 py-3 text-xs uppercase tracking-[0.18em] hover:bg-[#1E4E79]"
        >
          {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          {saved ? 'Saved Changes' : 'Publish Changes'}
        </button>
      </div>

      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-4 py-3">
          {errorMsg}
        </div>
      )}

      {/* Brand & Contact */}
      <div className="bg-white border border-[#162235]/10 p-6 space-y-4 text-xs">
        <h2 className="font-display text-lg font-medium border-b border-[#162235]/10 pb-2">
          Brand, Contact & WhatsApp
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block uppercase tracking-wider text-[#59677B] mb-1">Brand Name</label>
            <input
              value={settingsForm.brandName || ''}
              onChange={(e) => setSettingsForm({ ...settingsForm, brandName: e.target.value })}
              className="w-full border border-[#162235]/20 px-3 py-2"
            />
          </div>
          <div>
            <label className="block uppercase tracking-wider text-[#59677B] mb-1">Short Header Mark</label>
            <input
              value={settingsForm.shortName || ''}
              onChange={(e) => setSettingsForm({ ...settingsForm, shortName: e.target.value })}
              className="w-full border border-[#162235]/20 px-3 py-2"
            />
          </div>
          <div>
            <label className="block uppercase tracking-wider text-[#59677B] mb-1">Studio Email</label>
            <input
              value={settingsForm.email || ''}
              onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
              className="w-full border border-[#162235]/20 px-3 py-2"
            />
          </div>
          <div>
            <label className="block uppercase tracking-wider text-[#59677B] mb-1">Primary Phone</label>
            <input
              value={settingsForm.phone || ''}
              onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
              className="w-full border border-[#162235]/20 px-3 py-2"
            />
          </div>
          <div>
            <label className="block uppercase tracking-wider text-[#59677B] mb-1">WhatsApp Business Number</label>
            <input
              value={settingsForm.whatsappNumber || ''}
              onChange={(e) => setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })}
              className="w-full border border-[#162235]/20 px-3 py-2"
            />
          </div>
          <div>
            <label className="block uppercase tracking-wider text-[#59677B] mb-1">WhatsApp Default Message</label>
            <input
              value={settingsForm.whatsappDefaultMessage || ''}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, whatsappDefaultMessage: e.target.value })
              }
              className="w-full border border-[#162235]/20 px-3 py-2"
            />
          </div>
        </div>
      </div>

      {/* Homepage Hero & Sections */}
      <div className="bg-white border border-[#162235]/10 p-6 space-y-4 text-xs">
        <h2 className="font-display text-lg font-medium border-b border-[#162235]/10 pb-2">
          Homepage Hero & Storytelling
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block uppercase tracking-wider text-[#59677B] mb-1">Hero Eyebrow</label>
            <input
              value={settingsForm.hero?.eyebrow || ''}
              onChange={(e) =>
                setSettingsForm({
                  ...settingsForm,
                  hero: { ...settingsForm.hero, eyebrow: e.target.value },
                })
              }
              className="w-full border border-[#162235]/20 px-3 py-2"
            />
          </div>
          <div className="space-y-2">
            <label className="block uppercase tracking-wider text-[#59677B] mb-1">Hero Background URL</label>
            <div className="flex gap-2">
              <input
                value={settingsForm.hero?.backgroundImage || ''}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    hero: { ...settingsForm.hero, backgroundImage: e.target.value },
                  })
                }
                className="flex-1 border border-[#162235]/20 px-3 py-2"
              />
              <label className="inline-flex items-center gap-1.5 bg-[#0D1B2A] text-white px-3 py-2 cursor-pointer hover:bg-[#1E4E79]">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingKey === 'hero' ? '...' : 'Upload'}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={Boolean(uploadingKey)}
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (file) handleCmsImageUpload('hero', file);
                  }}
                />
              </label>
            </div>
            {settingsForm.hero?.backgroundImage && (
              <img
                src={resolveAssetUrl(settingsForm.hero.backgroundImage)}
                alt="Hero preview"
                className="w-28 h-16 object-cover border border-[#162235]/15 bg-[#0D1B2A]"
              />
            )}
          </div>
          <div className="space-y-2">
            <label className="block uppercase tracking-wider text-[#59677B] mb-1">About Preview Image URL</label>
            <div className="flex gap-2">
              <input
                value={settingsForm.aboutPreview?.image || ''}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    aboutPreview: { ...settingsForm.aboutPreview, image: e.target.value },
                  })
                }
                className="flex-1 border border-[#162235]/20 px-3 py-2"
              />
              <label className="inline-flex items-center gap-1.5 bg-[#0D1B2A] text-white px-3 py-2 cursor-pointer hover:bg-[#1E4E79]">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingKey === 'about' ? '...' : 'Upload'}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={Boolean(uploadingKey)}
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (file) handleCmsImageUpload('about', file);
                  }}
                />
              </label>
            </div>
            {settingsForm.aboutPreview?.image && (
              <img
                src={resolveAssetUrl(settingsForm.aboutPreview.image)}
                alt="About preview"
                className="w-28 h-16 object-cover border border-[#162235]/15 bg-[#0D1B2A]"
              />
            )}
          </div>
          <div className="md:col-span-2">
            <label className="block uppercase tracking-wider text-[#59677B] mb-1">Hero Headline</label>
            <input
              value={settingsForm.hero?.headline || ''}
              onChange={(e) =>
                setSettingsForm({
                  ...settingsForm,
                  hero: { ...settingsForm.hero, headline: e.target.value },
                })
              }
              className="w-full border border-[#162235]/20 px-3 py-2"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block uppercase tracking-wider text-[#59677B] mb-1">Hero Subheadline</label>
            <textarea
              rows={2}
              value={settingsForm.hero?.subheadline || ''}
              onChange={(e) =>
                setSettingsForm({
                  ...settingsForm,
                  hero: { ...settingsForm.hero, subheadline: e.target.value },
                })
              }
              className="w-full border border-[#162235]/20 px-3 py-2"
            />
          </div>
        </div>
      </div>

      {/* About Page CMS */}
      {aboutPage && (
        <div className="bg-white border border-[#162235]/10 p-6 space-y-4 text-xs">
          <h2 className="font-display text-lg font-medium border-b border-[#162235]/10 pb-2">
            About Us Page Content
          </h2>
          <div>
            <label className="block uppercase tracking-wider text-[#59677B] mb-1">Studio Story</label>
            <textarea
              rows={3}
              value={aboutPage.sections?.story || ''}
              onChange={(e) =>
                setAboutPage({
                  ...aboutPage,
                  sections: { ...aboutPage.sections, story: e.target.value },
                })
              }
              className="w-full border border-[#162235]/20 px-3 py-2"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block uppercase tracking-wider text-[#59677B] mb-1">Vision</label>
              <textarea
                rows={3}
                value={aboutPage.sections?.vision || ''}
                onChange={(e) =>
                  setAboutPage({
                    ...aboutPage,
                    sections: { ...aboutPage.sections, vision: e.target.value },
                  })
                }
                className="w-full border border-[#162235]/20 px-3 py-2"
              />
            </div>
            <div>
              <label className="block uppercase tracking-wider text-[#59677B] mb-1">Mission</label>
              <textarea
                rows={3}
                value={aboutPage.sections?.mission || ''}
                onChange={(e) =>
                  setAboutPage({
                    ...aboutPage,
                    sections: { ...aboutPage.sections, mission: e.target.value },
                  })
                }
                className="w-full border border-[#162235]/20 px-3 py-2"
              />
            </div>
          </div>
        </div>
      )}

      {/* SEO Defaults */}
      <div className="bg-white border border-[#162235]/10 p-6 space-y-4 text-xs">
        <h2 className="font-display text-lg font-medium border-b border-[#162235]/10 pb-2">
          Global SEO & Footer
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block uppercase tracking-wider text-[#59677B] mb-1">Default Meta Title</label>
            <input
              value={settingsForm.seoDefaults?.metaTitle || ''}
              onChange={(e) =>
                setSettingsForm({
                  ...settingsForm,
                  seoDefaults: { ...settingsForm.seoDefaults, metaTitle: e.target.value },
                })
              }
              className="w-full border border-[#162235]/20 px-3 py-2"
            />
          </div>
          <div>
            <label className="block uppercase tracking-wider text-[#59677B] mb-1">Footer Copyright</label>
            <input
              value={settingsForm.footer?.copyright || ''}
              onChange={(e) =>
                setSettingsForm({
                  ...settingsForm,
                  footer: { ...settingsForm.footer, copyright: e.target.value },
                })
              }
              className="w-full border border-[#162235]/20 px-3 py-2"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block uppercase tracking-wider text-[#59677B] mb-1">Default Meta Description</label>
            <textarea
              rows={2}
              value={settingsForm.seoDefaults?.metaDescription || ''}
              onChange={(e) =>
                setSettingsForm({
                  ...settingsForm,
                  seoDefaults: { ...settingsForm.seoDefaults, metaDescription: e.target.value },
                })
              }
              className="w-full border border-[#162235]/20 px-3 py-2"
            />
          </div>
        </div>
      </div>
    </form>
  );
};
