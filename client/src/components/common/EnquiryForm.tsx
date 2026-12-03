import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Paperclip, MessageCircle, ArrowRight } from 'lucide-react';
import { api } from '../../services/api';
import { useSettings } from '../../context/SettingsContext';
import { getWhatsAppUrl } from '../../utils/whatsapp';

const enquirySchema = z.object({
  fullName: z.string().min(2, 'Please enter your full name'),
  phone: z.string().min(7, 'Please enter a valid phone number'),
  email: z.string().email('Please enter a valid email address'),
  city: z.string().optional(),
  serviceInterested: z.enum([
    'Architecture',
    'Interior Design',
    'Turnkey Interior',
    'Construction',
    'Renovation',
    'Material Enquiry',
    'General Consultation',
  ]),
  projectType: z.string().optional(),
  approximateArea: z.string().optional(),
  budgetRange: z.string().optional(),
  preferredContactMethod: z.enum(['Phone', 'WhatsApp', 'Email']),
  message: z.string().min(5, 'Please share a brief note about your space or requirement'),
});

type EnquiryFormData = z.infer<typeof enquirySchema>;

interface EnquiryFormProps {
  defaultService?: EnquiryFormData['serviceInterested'];
  relatedProjectId?: string;
  relatedMaterialId?: string;
  contextTitle?: string;
}

export const EnquiryForm: React.FC<EnquiryFormProps> = ({
  defaultService = 'Architecture',
  relatedProjectId,
  relatedMaterialId,
  contextTitle,
}) => {
  const { settings } = useSettings();
  const [files, setFiles] = useState<File[]>([]);
  const [submitted, setSubmitted] = useState<EnquiryFormData | null>(null);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryFormData>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      serviceInterested: defaultService,
      projectType: 'Residential',
      preferredContactMethod: 'Phone',
      message: contextTitle ? `Enquiry regarding ${contextTitle}: ` : '',
    },
  });

  const currentService = watch('serviceInterested');
  const currentName = watch('fullName');
  const currentCity = watch('city');

  const onSubmit = async (data: EnquiryFormData) => {
    setServerError('');
    try {
      const formData = new FormData();
      Object.entries(data).forEach(([k, v]) => {
        if (v !== undefined && v !== null) formData.append(k, String(v));
      });
      if (relatedProjectId) formData.append('relatedProject', relatedProjectId);
      if (relatedMaterialId) formData.append('relatedMaterial', relatedMaterialId);
      files.slice(0, 3).forEach((f) => formData.append('attachments', f));

      await api.post('/enquiries', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSubmitted(data);
    } catch (err: any) {
      setServerError(err.response?.data?.message || 'Could not submit enquiry. Please try again.');
    }
  };

  if (submitted) {
    const waText = `Hello Northway Team, I just submitted an enquiry on your website.\nName: ${submitted.fullName}\nService: ${submitted.serviceInterested}\nCity: ${submitted.city || 'Not specified'}\nDetails: ${submitted.message}`;
    return (
      <div className="bg-white border border-[#202020]/10 p-8 md:p-12 space-y-6">
        <div className="w-12 h-12 bg-[#A66B50]/10 text-[#A66B50] flex items-center justify-center">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#A66B50]">Enquiry Received</p>
          <h3 className="font-display text-2xl md:text-3xl font-medium mt-2">
            Thank you, {submitted.fullName}.
          </h3>
          <p className="text-sm text-[#77736C] mt-3 leading-relaxed">
            Your enquiry for <strong>{submitted.serviceInterested}</strong> has been logged with our
            studio team. We will reach out via {submitted.preferredContactMethod} shortly.
          </p>
        </div>
        <div className="pt-2 flex flex-wrap gap-3">
          <a
            href={getWhatsAppUrl(settings.whatsappNumber, waText)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[#171717] text-white px-6 py-3.5 text-xs uppercase tracking-[0.18em] hover:bg-[#A66B50] transition-colors"
          >
            <MessageCircle className="w-4 h-4" /> Continue on WhatsApp
          </a>
          <button
            type="button"
            onClick={() => setSubmitted(null)}
            className="border border-[#202020]/20 px-6 py-3.5 text-xs uppercase tracking-[0.18em] hover:border-[#202020]"
          >
            Submit Another Enquiry
          </button>
        </div>
      </div>
    );
  }

  const quickWaMessage = `Hello Northway Team, I am ${
    currentName ? currentName : 'interested in'
  } exploring your ${currentService} services${currentCity ? ` in ${currentCity}` : ''}. I would like to discuss my project.`;

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="bg-white border border-[#202020]/10 p-6 md:p-10 space-y-6"
    >
      {serverError && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3">
          {serverError}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-[11px] uppercase tracking-[0.18em] text-[#77736C] mb-2">
            Full Name *
          </label>
          <input
            {...register('fullName')}
            placeholder="Your full name"
            className="w-full border border-[#202020]/20 bg-[#F5F3EE]/40 px-4 py-3 text-sm focus:outline-none focus:border-[#A66B50]"
          />
          {errors.fullName && <p className="text-xs text-red-600 mt-1">{errors.fullName.message}</p>}
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.18em] text-[#77736C] mb-2">
            Phone / WhatsApp *
          </label>
          <input
            {...register('phone')}
            placeholder="+91 98XXX XXXXX"
            className="w-full border border-[#202020]/20 bg-[#F5F3EE]/40 px-4 py-3 text-sm focus:outline-none focus:border-[#A66B50]"
          />
          {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone.message}</p>}
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.18em] text-[#77736C] mb-2">
            Email Address *
          </label>
          <input
            {...register('email')}
            type="email"
            placeholder="you@example.com"
            className="w-full border border-[#202020]/20 bg-[#F5F3EE]/40 px-4 py-3 text-sm focus:outline-none focus:border-[#A66B50]"
          />
          {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.18em] text-[#77736C] mb-2">
            City / Project Location
          </label>
          <input
            {...register('city')}
            placeholder="e.g., Pune, Parner, Mumbai"
            className="w-full border border-[#202020]/20 bg-[#F5F3EE]/40 px-4 py-3 text-sm focus:outline-none focus:border-[#A66B50]"
          />
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.18em] text-[#77736C] mb-2">
            Service Interested In *
          </label>
          <select
            {...register('serviceInterested')}
            className="w-full border border-[#202020]/20 bg-[#F5F3EE]/40 px-4 py-3 text-sm focus:outline-none focus:border-[#A66B50]"
          >
            <option value="Architecture">Architecture</option>
            <option value="Interior Design">Interior Design</option>
            <option value="Turnkey Interior">Turnkey Interior (With Material)</option>
            <option value="Construction">Construction</option>
            <option value="Renovation">Renovation</option>
            <option value="Material Enquiry">Material Enquiry</option>
            <option value="General Consultation">General Consultation</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.18em] text-[#77736C] mb-2">
            Project Type
          </label>
          <select
            {...register('projectType')}
            className="w-full border border-[#202020]/20 bg-[#F5F3EE]/40 px-4 py-3 text-sm focus:outline-none focus:border-[#A66B50]"
          >
            <option value="Residential Bungalow">Residential Bungalow / Villa</option>
            <option value="Apartment Interior">Apartment Interior</option>
            <option value="Commercial / Office">Commercial / Office</option>
            <option value="Mixed-Use">Mixed-Use Development</option>
            <option value="Hospital / Healthcare">Hospital / Healthcare</option>
            <option value="Housing / Institutional">Housing / Institutional</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.18em] text-[#77736C] mb-2">
            Approximate Area (Optional)
          </label>
          <input
            {...register('approximateArea')}
            placeholder="e.g., 2,800 sq.ft"
            className="w-full border border-[#202020]/20 bg-[#F5F3EE]/40 px-4 py-3 text-sm focus:outline-none focus:border-[#A66B50]"
          />
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.18em] text-[#77736C] mb-2">
            Estimated Budget Range (Optional)
          </label>
          <input
            {...register('budgetRange')}
            placeholder="e.g., ₹35L – ₹60L"
            className="w-full border border-[#202020]/20 bg-[#F5F3EE]/40 px-4 py-3 text-sm focus:outline-none focus:border-[#A66B50]"
          />
        </div>
      </div>

      <div>
        <label className="block text-[11px] uppercase tracking-[0.18em] text-[#77736C] mb-2">
          Preferred Contact Method
        </label>
        <div className="flex flex-wrap gap-3">
          {(['Phone', 'WhatsApp', 'Email'] as const).map((method) => (
            <label
              key={method}
              className="inline-flex items-center gap-2 border border-[#202020]/15 px-4 py-2 text-xs uppercase tracking-[0.16em] cursor-pointer"
            >
              <input type="radio" value={method} {...register('preferredContactMethod')} />
              <span>{method}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-[11px] uppercase tracking-[0.18em] text-[#77736C] mb-2">
          Project Brief & Requirements *
        </label>
        <textarea
          {...register('message')}
          rows={4}
          placeholder="Tell us about your plot, space, timeline, or material requirements..."
          className="w-full border border-[#202020]/20 bg-[#F5F3EE]/40 px-4 py-3 text-sm focus:outline-none focus:border-[#A66B50]"
        />
        {errors.message && <p className="text-xs text-red-600 mt-1">{errors.message.message}</p>}
      </div>

      <div>
        <label className="block text-[11px] uppercase tracking-[0.18em] text-[#77736C] mb-2">
          Reference Images / Site Plan (Optional, max 3 files)
        </label>
        <label className="inline-flex items-center gap-2 border border-dashed border-[#202020]/30 px-4 py-3 text-xs text-[#77736C] cursor-pointer hover:border-[#A66B50]">
          <Paperclip className="w-4 h-4" />
          <span>{files.length ? `${files.length} file(s) selected` : 'Attach images or PDF plan'}</span>
          <input
            type="file"
            multiple
            accept="image/*,.pdf"
            className="hidden"
            onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 3))}
          />
        </label>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-2 bg-[#171717] text-[#F5F3EE] hover:bg-[#A66B50] px-8 py-4 text-xs uppercase tracking-[0.2em] transition-colors disabled:opacity-50"
        >
          {isSubmitting ? 'Submitting...' : 'Submit Consultation Enquiry'}
          <ArrowRight className="w-4 h-4" />
        </button>
        <a
          href={getWhatsAppUrl(settings.whatsappNumber, quickWaMessage)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 border border-[#202020]/25 px-6 py-4 text-xs uppercase tracking-[0.18em] hover:border-[#202020]"
        >
          <MessageCircle className="w-4 h-4 text-[#A66B50]" /> WhatsApp Directly
        </a>
      </div>
    </form>
  );
};
