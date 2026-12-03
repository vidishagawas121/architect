import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { api, resolveAssetUrl } from '../services/api';

const STATUSES = ['NEW', 'REVIEWING', 'SHORTLISTED', 'INTERVIEWED', 'HIRED', 'REJECTED'];

export const AdminCareersPage: React.FC = () => {
  const [applications, setApplications] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');

  const load = () => {
    const q = statusFilter !== 'all' ? `?status=${statusFilter}` : '';
    api.get(`/careers${q}`).then((res) => setApplications(res.data.data || []));
  };

  useEffect(() => {
    load();
  }, [statusFilter]);

  const updateApp = async (id: string, status: string, notes?: string) => {
    await api.patch(`/careers/${id}`, { status, notes });
    load();
  };

  const handleExport = async () => {
    const res = await api.get('/careers/export/csv', { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'northway-job-applications.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#A66B50]">Recruitment</p>
          <h1 className="font-display text-3xl font-medium mt-1">Career Applications</h1>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-2 border border-[#202020]/20 bg-white px-5 py-2.5 text-xs uppercase tracking-[0.16em]"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-2 pb-1">
        <button
          type="button"
          onClick={() => setStatusFilter('all')}
          className={`shrink-0 px-4 py-2 text-xs uppercase tracking-wider border ${
            statusFilter === 'all' ? 'bg-[#171717] text-white' : 'bg-white'
          }`}
        >
          All
        </button>
        {STATUSES.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={`shrink-0 px-4 py-2 text-xs uppercase tracking-wider border ${
              statusFilter === s ? 'bg-[#171717] text-white' : 'bg-white'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {applications.map((app) => (
          <div key={app._id} className="bg-white border border-[#202020]/10 p-4 space-y-3 text-xs">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-medium text-sm">{app.applicantName}</p>
                <p className="text-[#77736C]">{app.position} · {app.experienceYears || '—'}</p>
                <p className="text-[#77736C] mt-1">{app.email} · {app.phone}</p>
              </div>
              <select
                value={app.status}
                onChange={(e) => updateApp(app._id, e.target.value, app.notes)}
                className="border border-[#202020]/20 px-2 py-1.5 text-xs"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            {(app.portfolioUrl || app.resumeUrl) && (
              <div className="flex gap-4 pt-2 border-t border-[#202020]/10">
                {app.portfolioUrl && (
                  <a href={app.portfolioUrl} target="_blank" rel="noreferrer" className="text-[#A66B50] underline">
                    Portfolio
                  </a>
                )}
                {app.resumeUrl && (
                  <a href={resolveAssetUrl(app.resumeUrl)} target="_blank" rel="noreferrer" className="text-[#171717] underline">
                    Resume
                  </a>
                )}
              </div>
            )}
          </div>
        ))}
        {applications.length === 0 && (
          <div className="bg-white border border-[#202020]/10 p-6 text-center text-xs text-[#77736C]">
            No applications found.
          </div>
        )}
      </div>

      <div className="hidden md:block bg-white border border-[#202020]/10 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F5F3EE] uppercase tracking-[0.14em] text-[#77736C] border-b border-[#202020]/10">
            <tr>
              <th className="p-4">Applicant</th>
              <th className="p-4">Position</th>
              <th className="p-4">Portfolio / Resume</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#202020]/10">
            {applications.map((app) => (
              <tr key={app._id}>
                <td className="p-4">
                  <p className="font-medium text-sm">{app.applicantName}</p>
                  <p className="text-[#77736C]">{app.email} · {app.phone}</p>
                </td>
                <td className="p-4">
                  <p>{app.position}</p>
                  <p className="text-[#77736C]">{app.experienceYears || '—'}</p>
                </td>
                <td className="p-4 space-x-3">
                  {app.portfolioUrl && (
                    <a href={app.portfolioUrl} target="_blank" rel="noreferrer" className="text-[#A66B50] underline">
                      Portfolio
                    </a>
                  )}
                  {app.resumeUrl && (
                    <a href={resolveAssetUrl(app.resumeUrl)} target="_blank" rel="noreferrer" className="text-[#171717] underline">
                      Resume
                    </a>
                  )}
                </td>
                <td className="p-4">
                  <select
                    value={app.status}
                    onChange={(e) => updateApp(app._id, e.target.value, app.notes)}
                    className="border border-[#202020]/20 px-2.5 py-1.5 text-xs"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
            {applications.length === 0 && (
              <tr><td colSpan={4} className="p-8 text-center text-[#77736C]">No applications found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
