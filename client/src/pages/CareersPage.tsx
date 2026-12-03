import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Paperclip, ArrowRight } from 'lucide-react';
import { PublicLayout } from '../components/layout/PublicLayout';
import { SeoHead } from '../components/common/SeoHead';
import { useSettings } from '../context/SettingsContext';
import { api } from '../services/api';

const careerSchema = z.object({
  applicantName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid email is required'),
  phone: z.string().min(7, 'Valid phone number is required'),
  position: z.string().min(2, 'Please select or enter a position'),
  experienceYears: z.string().optional(),
  portfolioUrl: z.string().optional(),
  message: z.string().optional(),
});

type CareerFormData = z.infer<typeof careerSchema>;

export const CareersPage: React.FC = () => {
  const { settings } = useSettings();
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CareerFormData>({
    resolver: zodResolver(careerSchema),
    defaultValues: {
      position: settings.careerOpenings?.[0]?.title || 'Junior / Mid-Level Architect',
    },
  });

  const onSubmit = async (data: CareerFormData) => {
    setError('');
    try {
      const fd = new FormData();
      Object.entries(data).forEach(([k, v]) => {
        if (v) fd.append(k, v);
      });
      if (resumeFile) fd.append('resume', resumeFile);
      await api.post('/careers/apply', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSubmitted(true);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit application.');
    }
  };

  return (
    <PublicLayout>
      <SeoHead
        title="Careers"
        description="Join Northway Architects & Interiors in Pune — open roles for architects, interior designers, and site engineers."
      />

      <section className="py-20 max-w-[1440px] mx-auto px-6 md:px-12">
        <p className="text-xs uppercase tracking-[0.25em] text-[#A66B50]">Careers</p>
        <h1 className="font-display text-4xl md:text-6xl font-medium mt-4 max-w-3xl">
          Build thoughtful architecture & interiors with us.
        </h1>

        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-6">
            <h2 className="text-xs uppercase tracking-[0.22em] text-[#77736C]">Current Openings</h2>
            {(settings.careerOpenings || [])
              .filter((c) => c.isOpen !== false)
              .map((job, idx) => (
                <div key={idx} className="bg-white border border-[#202020]/10 p-6 space-y-3">
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[#A66B50]">
                    <span>{job.department}</span>
                    <span className="text-[#77736C]">{job.type}</span>
                  </div>
                  <h3 className="font-display text-xl font-medium">{job.title}</h3>
                  <p className="text-xs text-[#77736C]">{job.location}</p>
                  <p className="text-sm text-[#202020]/80 leading-relaxed">{job.description}</p>
                  <button
                    type="button"
                    onClick={() => setValue('position', job.title)}
                    className="text-xs uppercase tracking-[0.18em] text-[#A66B50] hover:underline"
                  >
                    Apply for this role →
                  </button>
                </div>
              ))}
          </div>

          <div className="lg:col-span-7">
            {submitted ? (
              <div className="bg-white border border-[#202020]/10 p-10 space-y-4">
                <CheckCircle2 className="w-8 h-8 text-[#A66B50]" />
                <h2 className="font-display text-2xl font-medium">Application Submitted</h2>
                <p className="text-sm text-[#77736C]">
                  Thank you for applying to Northway Architects & Interiors. Our principals will
                  review your CV and portfolio.
                </p>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit(onSubmit)}
                className="bg-white border border-[#202020]/10 p-8 md:p-10 space-y-5"
              >
                <h2 className="font-display text-2xl font-medium">Submit Application</h2>
                {error && <p className="text-sm text-red-600">{error}</p>}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.18em] text-[#77736C] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      {...register('applicantName')}
                      className="w-full border border-[#202020]/20 px-4 py-3 text-sm bg-[#F5F3EE]/40"
                    />
                    {errors.applicantName && (
                      <p className="text-xs text-red-600 mt-1">{errors.applicantName.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.18em] text-[#77736C] mb-1.5">
                      Email *
                    </label>
                    <input
                      {...register('email')}
                      type="email"
                      className="w-full border border-[#202020]/20 px-4 py-3 text-sm bg-[#F5F3EE]/40"
                    />
                    {errors.email && (
                      <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.18em] text-[#77736C] mb-1.5">
                      Phone *
                    </label>
                    <input
                      {...register('phone')}
                      className="w-full border border-[#202020]/20 px-4 py-3 text-sm bg-[#F5F3EE]/40"
                    />
                    {errors.phone && (
                      <p className="text-xs text-red-600 mt-1">{errors.phone.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.18em] text-[#77736C] mb-1.5">
                      Position *
                    </label>
                    <input
                      {...register('position')}
                      className="w-full border border-[#202020]/20 px-4 py-3 text-sm bg-[#F5F3EE]/40"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.18em] text-[#77736C] mb-1.5">
                      Experience (Years)
                    </label>
                    <input
                      {...register('experienceYears')}
                      placeholder="e.g., 2 years"
                      className="w-full border border-[#202020]/20 px-4 py-3 text-sm bg-[#F5F3EE]/40"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.18em] text-[#77736C] mb-1.5">
                      Portfolio Link (URL)
                    </label>
                    <input
                      {...register('portfolioUrl')}
                      placeholder="https://..."
                      className="w-full border border-[#202020]/20 px-4 py-3 text-sm bg-[#F5F3EE]/40"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-[#77736C] mb-1.5">
                    Upload CV / Portfolio PDF
                  </label>
                  <label className="inline-flex items-center gap-2 border border-dashed border-[#202020]/30 px-4 py-3 text-xs text-[#77736C] cursor-pointer">
                    <Paperclip className="w-4 h-4" />
                    <span>{resumeFile ? resumeFile.name : 'Choose PDF or DOC file'}</span>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      className="hidden"
                      onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                    />
                  </label>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-[#77736C] mb-1.5">
                    Cover Note
                  </label>
                  <textarea
                    {...register('message')}
                    rows={4}
                    className="w-full border border-[#202020]/20 px-4 py-3 text-sm bg-[#F5F3EE]/40"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 bg-[#171717] text-white px-7 py-4 text-xs uppercase tracking-[0.2em] hover:bg-[#A66B50]"
                >
                  {isSubmitting ? 'Sending...' : 'Submit Application'} <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};
