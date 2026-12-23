import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Lock, Eye, EyeOff, Upload } from 'lucide-react';
import { api, resolveAssetUrl } from '../services/api';
import { uploadAdminMedia } from '../utils/uploadMedia';

export interface FieldDef {
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'select' | 'checkbox' | 'array' | 'imageUrl' | 'number';
  options?: { value: string; label: string }[];
  required?: boolean;
  refEndpoint?: string;
  refLabelField?: string;
  path?: string; // supports dot notation e.g., internalContact.phone or clientTestimonial.quote
}

export interface ResourceConfig {
  title: string;
  subtitle: string;
  endpoint: string;
  titleField: string;
  subtitleField?: string;
  visibilityField?: string;
  fields: FieldDef[];
}

const getNested = (obj: any, path: string) => {
  return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
};

const setNested = (obj: any, path: string, value: any) => {
  const parts = path.split('.');
  const copy = { ...obj };
  let curr = copy;
  for (let i = 0; i < parts.length - 1; i++) {
    curr[parts[i]] = { ...(curr[parts[i]] || {}) };
    curr = curr[parts[i]];
  }
  curr[parts[parts.length - 1]] = value;
  return copy;
};

export const RESOURCE_CONFIGS: Record<string, ResourceConfig> = {
  services: {
    title: 'Services',
    subtitle: 'Manage Architecture, Interior Design & Construction capabilities',
    endpoint: '/services',
    titleField: 'title',
    subtitleField: 'category',
    visibilityField: 'isPublished',
    fields: [
      { name: 'title', label: 'Service Title', type: 'text', required: true },
      {
        name: 'category',
        label: 'Category',
        type: 'select',
        options: [
          { value: 'architecture', label: 'Architecture' },
          { value: 'interior_design', label: 'Interior Design' },
          { value: 'construction', label: 'Construction' },
        ],
      },
      { name: 'tagline', label: 'Tagline', type: 'text' },
      { name: 'summary', label: 'Summary', type: 'textarea' },
      { name: 'description', label: 'Full Description', type: 'textarea' },
      { name: 'coverImage', label: 'Cover Image URL', type: 'imageUrl' },
      { name: 'deliverables', label: 'Deliverables (comma separated)', type: 'array' },
      { name: 'displayOrder', label: 'Display Order', type: 'number' },
      { name: 'isFeatured', label: 'Featured', type: 'checkbox' },
      { name: 'isPublished', label: 'Published', type: 'checkbox' },
    ],
  },
  'success-stories': {
    title: 'Success Stories',
    subtitle: 'Before & after spatial transformations and client case studies',
    endpoint: '/success-stories',
    titleField: 'title',
    subtitleField: 'location',
    visibilityField: 'isPublished',
    fields: [
      { name: 'title', label: 'Story Title', type: 'text', required: true },
      { name: 'location', label: 'Location', type: 'text' },
      { name: 'category', label: 'Category', type: 'text' },
      { name: 'clientName', label: 'Client Name (Public Label)', type: 'text' },
      { name: 'initialRequirements', label: 'Initial Requirements', type: 'textarea' },
      { name: 'challenges', label: 'Challenges', type: 'textarea' },
      { name: 'designSolution', label: 'Design Solution', type: 'textarea' },
      { name: 'executionStrategy', label: 'Execution Strategy', type: 'textarea' },
      { name: 'beforeImageUrl', label: 'Before Image URL', type: 'imageUrl', path: 'beforeImages.0.url' },
      { name: 'afterImageUrl', label: 'After Image URL', type: 'imageUrl', path: 'afterImages.0.url' },
      { name: 'videoUrl', label: 'Walkthrough Video URL', type: 'text' },
      { name: 'finalOutcome', label: 'Final Outcome', type: 'textarea' },
      { name: 'quote', label: 'Client Quote', type: 'textarea', path: 'clientTestimonial.quote' },
      { name: 'quoteAuthor', label: 'Quote Author', type: 'text', path: 'clientTestimonial.author' },
      { name: 'isFeatured', label: 'Feature on Homepage', type: 'checkbox' },
      { name: 'isPublished', label: 'Published', type: 'checkbox' },
    ],
  },
  clients: {
    title: 'Clients (Private CRM)',
    subtitle: 'Client records converted from enquiries or added manually',
    endpoint: '/clients',
    titleField: 'name',
    subtitleField: 'city',
    fields: [
      { name: 'name', label: 'Client Name', type: 'text', required: true },
      { name: 'email', label: 'Email', type: 'text' },
      { name: 'phone', label: 'Phone', type: 'text' },
      { name: 'company', label: 'Company', type: 'text' },
      { name: 'city', label: 'City', type: 'text' },
      { name: 'address', label: 'Address', type: 'textarea' },
      { name: 'notes', label: 'Notes', type: 'textarea' },
      { name: 'isActive', label: 'Active Client', type: 'checkbox' },
    ],
  },
  team: {
    title: 'Team & Architects',
    subtitle: 'Principal architects, interior designers, engineers & project managers',
    endpoint: '/team',
    titleField: 'name',
    subtitleField: 'designation',
    visibilityField: 'isPublic',
    fields: [
      { name: 'name', label: 'Full Name', type: 'text', required: true },
      { name: 'designation', label: 'Designation', type: 'text', required: true },
      {
        name: 'roleCategory',
        label: 'Discipline',
        type: 'select',
        options: [
          { value: 'architect', label: 'Architect' },
          { value: 'interior_designer', label: 'Interior Designer' },
          { value: 'engineer', label: 'Engineer' },
          { value: 'project_manager', label: 'Project Manager' },
          { value: 'staff', label: 'Staff' },
        ],
      },
      { name: 'specialisation', label: 'Specialisation', type: 'text' },
      { name: 'experienceYears', label: 'Experience', type: 'text' },
      { name: 'bio', label: 'Biography', type: 'textarea' },
      { name: 'photo', label: 'Portrait URL', type: 'imageUrl' },
      { name: 'internalEmail', label: 'Internal Email (Private)', type: 'text', path: 'internalContact.email' },
      { name: 'internalPhone', label: 'Internal Phone (Private)', type: 'text', path: 'internalContact.phone' },
      { name: 'isFounder', label: 'Founder', type: 'checkbox' },
      { name: 'isPublic', label: 'Display on Public Website', type: 'checkbox' },
      { name: 'isActive', label: 'Active', type: 'checkbox' },
    ],
  },
  workers: {
    title: 'Workers & Execution Crews',
    subtitle: 'Skilled carpentry, electrical, civil, plumbing & finishing specialists (internal contacts stay private)',
    endpoint: '/workers',
    titleField: 'name',
    subtitleField: 'category',
    visibilityField: 'isPublic',
    fields: [
      { name: 'name', label: 'Team / Worker Name', type: 'text', required: true },
      {
        name: 'category',
        label: 'Trade Category',
        type: 'select',
        options: [
          { value: 'carpenter', label: 'Carpenter' },
          { value: 'electrician', label: 'Electrician' },
          { value: 'plumber', label: 'Plumber' },
          { value: 'painter', label: 'Painter' },
          { value: 'civil_worker', label: 'Civil Worker' },
          { value: 'tile_installer', label: 'Tile Installer' },
          { value: 'pop_false_ceiling', label: 'POP & False Ceiling' },
          { value: 'fabricator', label: 'Fabricator' },
          { value: 'execution_partner', label: 'Execution Partner' },
          { value: 'other', label: 'Other' },
        ],
      },
      {
        name: 'relationshipType',
        label: 'Engagement Type',
        type: 'select',
        options: [
          { value: 'employee', label: 'Direct Employee' },
          { value: 'contractor', label: 'Contractor' },
          { value: 'external_partner', label: 'External Partner' },
        ],
      },
      { name: 'specialisation', label: 'Specialisation', type: 'text' },
      { name: 'skills', label: 'Skills (comma separated)', type: 'array' },
      { name: 'city', label: 'City', type: 'text' },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'internalPhone', label: 'Private Phone (Never Public)', type: 'text', path: 'internalContact.phone' },
      { name: 'rateNote', label: 'Private Rate Note (Never Public)', type: 'text', path: 'internalContact.rateNote' },
      { name: 'isPublic', label: 'Show Profile Publicly (Without Contact)', type: 'checkbox' },
      { name: 'isActive', label: 'Active', type: 'checkbox' },
    ],
  },
  suppliers: {
    title: 'Material Providers & Suppliers',
    subtitle: 'Stone, timber, tiles, paints & hardware partners',
    endpoint: '/suppliers',
    titleField: 'name',
    subtitleField: 'category',
    visibilityField: 'isPublic',
    fields: [
      { name: 'name', label: 'Supplier Name', type: 'text', required: true },
      { name: 'category', label: 'Category', type: 'text', required: true },
      { name: 'location', label: 'Location', type: 'text' },
      { name: 'materialsSupplied', label: 'Materials Supplied (comma separated)', type: 'array' },
      { name: 'brands', label: 'Brands (comma separated)', type: 'array' },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'contactPerson', label: 'Private Contact Person', type: 'text', path: 'internalContact.contactPerson' },
      { name: 'contactPhone', label: 'Private Phone', type: 'text', path: 'internalContact.phone' },
      { name: 'contactNotes', label: 'Private Trade Notes', type: 'textarea', path: 'internalContact.notes' },
      { name: 'isPublic', label: 'Show Profile Publicly (Without Private Contact)', type: 'checkbox' },
      { name: 'isActive', label: 'Active', type: 'checkbox' },
    ],
  },
  manufacturers: {
    title: 'Manufacturers & Makers',
    subtitle: 'Custom furniture, modular kitchens, wardrobes, lighting & metal fabrication partners',
    endpoint: '/manufacturers',
    titleField: 'name',
    subtitleField: 'category',
    visibilityField: 'isPublic',
    fields: [
      { name: 'name', label: 'Manufacturer Name', type: 'text', required: true },
      {
        name: 'category',
        label: 'Category',
        type: 'select',
        options: [
          { value: 'custom_furniture', label: 'Custom Furniture' },
          { value: 'modular_kitchens', label: 'Modular Kitchens' },
          { value: 'wardrobes', label: 'Wardrobes' },
          { value: 'doors_windows', label: 'Doors & Windows' },
          { value: 'lighting', label: 'Lighting' },
          { value: 'metal_fabrication', label: 'Metal Fabrication' },
          { value: 'woodwork', label: 'Woodwork' },
          { value: 'custom_installations', label: 'Custom Installations' },
          { value: 'other', label: 'Other' },
        ],
      },
      { name: 'location', label: 'Location', type: 'text' },
      { name: 'products', label: 'Products (comma separated)', type: 'array' },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'contactPerson', label: 'Private Contact Person', type: 'text', path: 'internalContact.contactPerson' },
      { name: 'contactPhone', label: 'Private Phone', type: 'text', path: 'internalContact.phone' },
      { name: 'isPublic', label: 'Show Profile Publicly (Without Private Contact)', type: 'checkbox' },
      { name: 'isActive', label: 'Active', type: 'checkbox' },
    ],
  },
  materials: {
    title: 'Material Library',
    subtitle: 'Manage architectural & interior materials, finishes, brands, and linked suppliers',
    endpoint: '/materials',
    titleField: 'name',
    subtitleField: 'brand',
    visibilityField: 'isPublic',
    fields: [
      { name: 'name', label: 'Material Name', type: 'text', required: true },
      { name: 'category', label: 'Category', type: 'select', refEndpoint: '/material-categories/admin/all', refLabelField: 'name', required: true },
      { name: 'brand', label: 'Brand', type: 'text' },
      { name: 'supplier', label: 'Supplier', type: 'select', refEndpoint: '/suppliers/admin/all', refLabelField: 'name' },
      { name: 'manufacturer', label: 'Manufacturer', type: 'select', refEndpoint: '/manufacturers/admin/all', refLabelField: 'name' },
      { name: 'colour', label: 'Colour', type: 'text' },
      { name: 'finish', label: 'Finish', type: 'text' },
      { name: 'imageUrl', label: 'Material Image URL', type: 'imageUrl', path: 'images.0.url' },
      { name: 'description', label: 'Description', type: 'textarea' },
      {
        name: 'availabilityStatus',
        label: 'Availability',
        type: 'select',
        options: [
          { value: 'available', label: 'Available' },
          { value: 'made_to_order', label: 'Made to Order' },
          { value: 'limited', label: 'Limited' },
          { value: 'unavailable', label: 'Unavailable' },
        ],
      },
      { name: 'isFeatured', label: 'Featured', type: 'checkbox' },
      { name: 'isPublic', label: 'Publicly Visible', type: 'checkbox' },
    ],
  },
  testimonials: {
    title: 'Testimonials',
    subtitle: 'Approve, feature, and manage client testimonials',
    endpoint: '/testimonials',
    titleField: 'clientName',
    subtitleField: 'designationOrLocation',
    visibilityField: 'isApproved',
    fields: [
      { name: 'clientName', label: 'Client Name', type: 'text', required: true },
      { name: 'designationOrLocation', label: 'Location / Project Context', type: 'text' },
      { name: 'quote', label: 'Testimonial Quote', type: 'textarea', required: true },
      { name: 'rating', label: 'Rating (1-5)', type: 'number' },
      { name: 'isApproved', label: 'Approved for Public Display', type: 'checkbox' },
      { name: 'isFeatured', label: 'Featured on Homepage', type: 'checkbox' },
    ],
  },
};

export const AdminResourcePage: React.FC<{ resourceKey: string }> = ({ resourceKey }) => {
  const config = RESOURCE_CONFIGS[resourceKey];
  const [items, setItems] = useState<any[]>([]);
  const [refOptions, setRefOptions] = useState<Record<string, any[]>>({});
  const [formState, setFormState] = useState<Record<string, any>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [openModal, setOpenModal] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const load = async () => {
    const res = await api.get(`${config.endpoint}/admin/all`);
    setItems(res.data.data || []);

    const refFields = config.fields.filter((f) => f.refEndpoint);
    if (refFields.length) {
      const results = await Promise.allSettled(refFields.map((f) => api.get(f.refEndpoint!)));
      const map: Record<string, any[]> = {};
      refFields.forEach((f, idx) => {
        const r = results[idx];
        map[f.name] = r.status === 'fulfilled' ? r.value.data.data || [] : [];
      });
      setRefOptions(map);
    }
  };

  useEffect(() => {
    load();
  }, [resourceKey]);

  const openCreate = () => {
    setEditingId(null);
    setErrorMsg('');
    const initial: Record<string, any> = {};
    config.fields.forEach((f) => {
      if (f.type === 'checkbox') initial[f.name] = f.name === 'isActive' || f.name === 'isPublished' || f.name === 'isPublic';
      else if (f.type === 'select' && f.options) initial[f.name] = f.options[0].value;
      else initial[f.name] = '';
    });
    setFormState(initial);
    setOpenModal(true);
  };

  const openEdit = (item: any) => {
    setEditingId(item._id);
    setErrorMsg('');
    const initial: Record<string, any> = {};
    config.fields.forEach((f) => {
      const raw = f.path ? getNested(item, f.path) : item[f.name];
      if (f.type === 'array') {
        initial[f.name] = Array.isArray(raw) ? raw.join(', ') : '';
      } else if (f.type === 'checkbox') {
        initial[f.name] = Boolean(raw);
      } else if (raw && typeof raw === 'object' && raw._id) {
        initial[f.name] = raw._id;
      } else {
        initial[f.name] = raw ?? '';
      }
    });
    setFormState(initial);
    setOpenModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const existingItem = editingId ? items.find((it) => it._id === editingId) : null;
    let payload: Record<string, any> = {};
    config.fields.forEach((f) => {
      let val = formState[f.name];
      if (f.type === 'array') {
        val = String(val || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      } else if (f.type === 'number') {
        val = val === '' ? undefined : Number(val);
      } else if (f.refEndpoint && val === '') {
        val = undefined;
      }

      if (f.path) {
        if (f.path.includes('.0.')) {
          const [arrKey, , leafKey] = f.path.split('.');
          const existingArr = Array.isArray(existingItem?.[arrKey]) ? existingItem[arrKey] : [];
          if (val) {
            const updatedFirst = { ...(existingArr[0] || {}), [leafKey]: val };
            payload[arrKey] = [updatedFirst, ...existingArr.slice(1)];
          } else if (editingId) {
            payload[arrKey] = [];
          }
        } else {
          payload = setNested(payload, f.path, val);
        }
      } else if (val !== undefined) {
        payload[f.name] = val;
      }
    });

    try {
      if (editingId) {
        await api.put(`${config.endpoint}/${editingId}`, payload);
      } else {
        await api.post(config.endpoint, payload);
      }
      setOpenModal(false);
      load();
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || err?.message || 'Could not save record.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this record?')) return;
    setErrorMsg('');
    try {
      await api.delete(`${config.endpoint}/${id}`);
      setItems((prev) => prev.filter((item) => item._id !== id));
      await load();
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || err?.message || 'Delete failed.');
    }
  };

  const handleQuickToggle = async (item: any) => {
    if (!config.visibilityField) return;
    await api.put(`${config.endpoint}/${item._id}`, {
      [config.visibilityField]: !item[config.visibilityField],
    });
    load();
  };

  const handleFileUpload = async (fieldName: string, file: File) => {
    setUploadingField(fieldName);
    setErrorMsg('');
    try {
      const cat =
        resourceKey === 'materials'
          ? 'material'
          : resourceKey === 'success-stories'
          ? 'success_story'
          : resourceKey === 'team'
          ? 'team'
          : 'other';
      const { url } = await uploadAdminMedia(file, {
        category: cat,
        title: formState.title || formState.name || file.name,
        altText: formState.title || formState.name || file.name,
      });
      setFormState((p) => ({ ...p, [fieldName]: url }));
    } catch (err: any) {
      setErrorMsg(err?.message || 'Image upload failed.');
    } finally {
      setUploadingField(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#1E4E79]">Studio Module</p>
          <h1 className="font-display text-3xl font-medium mt-1">{config.title}</h1>
          <p className="text-xs text-[#59677B] mt-1">{config.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-[#0D1B2A] text-white px-5 py-3 text-xs uppercase tracking-[0.18em] hover:bg-[#1E4E79] self-start"
        >
          <Plus className="w-4 h-4" /> Add New
        </button>
      </div>

      {/* Mobile Cards */}
      {errorMsg && !openModal && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-4 py-3 flex items-center justify-between">
          <span>{errorMsg}</span>
          <button type="button" onClick={() => setErrorMsg('')} className="underline ml-4">
            Dismiss
          </button>
        </div>
      )}

      <div className="md:hidden space-y-3">
        {items.map((item) => (
          <div key={item._id} className="bg-white border border-[#162235]/10 p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-medium text-sm">{item[config.titleField]}</p>
                <p className="text-xs text-[#59677B] mt-0.5">
                  {config.subtitleField
                    ? String(item[config.subtitleField] || '—').replace(/_/g, ' ')
                    : '—'}
                </p>
                {item.internalContact?.phone && (
                  <span className="mt-1.5 inline-flex items-center gap-1 text-[10px] bg-[#F6F7F9] px-2 py-0.5 text-[#162235]">
                    <Lock className="w-2.5 h-2.5 text-[#1E4E79]" /> Internal Contact Saved
                  </span>
                )}
              </div>
              <div className="flex gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="p-2 border border-[#162235]/15"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item._id)}
                  className="p-2 border border-[#162235]/15 text-red-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            {config.visibilityField && (
              <div className="pt-2 border-t border-[#162235]/10">
                <button
                  type="button"
                  onClick={() => handleQuickToggle(item)}
                  className={`inline-flex items-center gap-1.5 text-xs ${
                    item[config.visibilityField] ? 'text-emerald-700' : 'text-[#59677B]'
                  }`}
                >
                  {item[config.visibilityField] ? (
                    <Eye className="w-3.5 h-3.5" />
                  ) : (
                    <EyeOff className="w-3.5 h-3.5" />
                  )}
                  {item[config.visibilityField] ? 'Public / Active' : 'Hidden / Draft'}
                </button>
              </div>
            )}
          </div>
        ))}
        {items.length === 0 && (
          <div className="bg-white border border-[#162235]/10 p-6 text-center text-xs text-[#59677B]">
            No records found. Click “Add New” to create one.
          </div>
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-white border border-[#162235]/10 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F6F7F9] uppercase tracking-[0.14em] text-[#59677B] border-b border-[#162235]/10">
            <tr>
              <th className="p-4">Name / Title</th>
              <th className="p-4">Details</th>
              {config.visibilityField && <th className="p-4">Visibility</th>}
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#162235]/10">
            {items.map((item) => (
              <tr key={item._id} className="hover:bg-[#F6F7F9]/40">
                <td className="p-4 font-medium text-sm">{item[config.titleField]}</td>
                <td className="p-4 text-[#59677B]">
                  {config.subtitleField ? String(item[config.subtitleField] || '—').replace(/_/g, ' ') : '—'}
                  {item.internalContact?.phone && (
                    <span className="ml-2 inline-flex items-center gap-1 text-[10px] bg-[#F6F7F9] px-2 py-0.5 text-[#162235]">
                      <Lock className="w-2.5 h-2.5 text-[#1E4E79]" /> Internal Contact Saved
                    </span>
                  )}
                </td>
                {config.visibilityField && (
                  <td className="p-4">
                    <button
                      type="button"
                      onClick={() => handleQuickToggle(item)}
                      className={`inline-flex items-center gap-1.5 ${
                        item[config.visibilityField] ? 'text-emerald-700' : 'text-[#59677B]'
                      }`}
                    >
                      {item[config.visibilityField] ? (
                        <Eye className="w-3.5 h-3.5" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5" />
                      )}
                      {item[config.visibilityField] ? 'Public / Active' : 'Hidden / Draft'}
                    </button>
                  </td>
                )}
                <td className="p-4 text-right space-x-2">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="p-2 border border-[#162235]/15 hover:border-[#1E4E79]"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item._id)}
                    className="p-2 border border-[#162235]/15 hover:border-red-500 text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={4} className="p-8 text-center text-[#59677B]">
                  No records found. Click “Add New” to create one.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {openModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-0 sm:p-4">
          <form
            onSubmit={handleSave}
            className="bg-white w-full max-w-2xl h-full sm:h-auto sm:max-h-[90vh] overflow-y-auto p-5 sm:p-6 md:p-8 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#162235]/10 pb-3 sticky top-0 bg-white z-10">
              <h2 className="font-display text-xl font-medium">
                {editingId ? `Edit ${config.title}` : `New ${config.title}`}
              </h2>
              <button type="button" onClick={() => setOpenModal(false)} className="p-2 -mr-2">
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-4 py-3">
                {errorMsg}
              </div>
            )}

            <div className="space-y-4 text-xs">
              {config.fields.map((f) => {
                if (f.type === 'checkbox') {
                  return (
                    <label key={f.name} className="flex items-center gap-2 cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        checked={Boolean(formState[f.name])}
                        onChange={(e) => setFormState({ ...formState, [f.name]: e.target.checked })}
                      />
                      <span>{f.label}</span>
                    </label>
                  );
                }
                if (f.type === 'textarea') {
                  return (
                    <div key={f.name}>
                      <label className="block uppercase tracking-wider text-[#59677B] mb-1">
                        {f.label}
                      </label>
                      <textarea
                        rows={3}
                        required={f.required}
                        value={formState[f.name] ?? ''}
                        onChange={(e) => setFormState({ ...formState, [f.name]: e.target.value })}
                        className="w-full border border-[#162235]/20 px-3 py-2"
                      />
                    </div>
                  );
                }
                if (f.type === 'select') {
                  const opts = f.refEndpoint
                    ? (refOptions[f.name] || []).map((r) => ({
                        value: r._id,
                        label: r[f.refLabelField || 'name'],
                      }))
                    : f.options || [];
                  return (
                    <div key={f.name}>
                      <label className="block uppercase tracking-wider text-[#59677B] mb-1">
                        {f.label}
                      </label>
                      <select
                        required={f.required}
                        value={formState[f.name] ?? ''}
                        onChange={(e) => setFormState({ ...formState, [f.name]: e.target.value })}
                        className="w-full border border-[#162235]/20 px-3 py-2"
                      >
                        {!f.required && <option value="">— None —</option>}
                        {opts.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                }
                if (f.type === 'imageUrl') {
                  const isBusy = uploadingField === f.name;
                  const currentUrl = formState[f.name] ?? '';
                  return (
                    <div key={f.name} className="space-y-2">
                      <label className="block uppercase tracking-wider text-[#59677B] mb-1">
                        {f.label}
                      </label>
                      <div className="flex gap-2">
                        <input
                          value={currentUrl}
                          onChange={(e) => setFormState({ ...formState, [f.name]: e.target.value })}
                          placeholder="Upload an image or paste URL / path"
                          className="flex-1 border border-[#162235]/20 px-3 py-2"
                        />
                        <label className="inline-flex items-center gap-1.5 bg-[#0D1B2A] text-white px-3 py-2 cursor-pointer hover:bg-[#1E4E79]">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{isBusy ? 'Uploading...' : 'Upload'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            disabled={Boolean(uploadingField)}
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              e.target.value = '';
                              if (file) handleFileUpload(f.name, file);
                            }}
                          />
                        </label>
                      </div>
                      {currentUrl && (
                        <div className="flex items-center gap-3 p-2 bg-[#F6F7F9] border border-[#162235]/10">
                          <img
                            src={resolveAssetUrl(currentUrl)}
                            alt={f.label}
                            className="w-20 h-14 object-cover bg-[#0D1B2A] shrink-0"
                          />
                          <span className="text-[11px] text-[#59677B] truncate">{currentUrl}</span>
                        </div>
                      )}
                    </div>
                  );
                }
                return (
                  <div key={f.name}>
                    <label className="block uppercase tracking-wider text-[#59677B] mb-1">
                      {f.label}
                    </label>
                    <input
                      type={f.type === 'number' ? 'number' : 'text'}
                      required={f.required}
                      value={formState[f.name] ?? ''}
                      onChange={(e) => setFormState({ ...formState, [f.name]: e.target.value })}
                      className="w-full border border-[#162235]/20 px-3 py-2"
                    />
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-[#162235]/10 sticky bottom-0 bg-white pb-2">
              <button
                type="button"
                onClick={() => setOpenModal(false)}
                className="border border-[#162235]/20 px-5 py-2.5 text-xs uppercase tracking-wider"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-[#0D1B2A] text-white px-6 py-2.5 text-xs uppercase tracking-wider hover:bg-[#1E4E79]"
              >
                Save Record
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
