import React, { useEffect, useState } from 'react';
import { Download, Phone, Mail, MessageCircle, UserPlus, Search, Calendar } from 'lucide-react';
import { api } from '../services/api';
import { useSettings } from '../context/SettingsContext';
import { getWhatsAppUrl } from '../utils/whatsapp';

const STATUSES = [
  'NEW',
  'CONTACTED',
  'MEETING SCHEDULED',
  'SITE VISIT SCHEDULED',
  'PROPOSAL SENT',
  'NEGOTIATION',
  'WON',
  'LOST',
];

export const AdminEnquiriesPage: React.FC = () => {
  const { settings } = useSettings();
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [serviceFilter, setServiceFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [followUpInput, setFollowUpInput] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (serviceFilter !== 'all') params.set('service', serviceFilter);
      if (search.trim()) params.set('search', search.trim());
      if (fromDate) params.set('fromDate', fromDate);
      if (toDate) params.set('toDate', toDate);

      const [enqRes, usrRes] = await Promise.allSettled([
        api.get(`/enquiries?${params.toString()}`),
        api.get('/users'),
      ]);
      if (enqRes.status === 'fulfilled') {
        const list = enqRes.value.data.data || [];
        setEnquiries(list);
        if (selected) {
          const updated = list.find((e: any) => e._id === selected._id);
          if (updated) setSelected(updated);
        }
      }
      if (usrRes.status === 'fulfilled') setStaff(usrRes.value.data.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter, serviceFilter, fromDate, toDate]);

  const updateEnquiry = async (id: string, payload: any) => {
    const res = await api.patch(`/enquiries/${id}`, payload);
    setSelected(res.data.data);
    loadData();
  };

  const handleConvert = async (id: string) => {
    if (!window.confirm('Convert this enquiry into a Client & draft Project record?')) return;
    await api.post(`/enquiries/${id}/convert`, { createProject: true });
    loadData();
  };

  const handleExportCsv = async () => {
    const res = await api.get('/enquiries/export/csv', { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'northway-enquiries.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#1E4E79]">CRM Pipeline</p>
          <h1 className="font-display text-3xl font-medium mt-1">Enquiries & Leads</h1>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 border border-[#162235]/20 bg-white px-5 py-2.5 text-xs uppercase tracking-[0.16em] hover:border-[#162235]"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#162235]/10 p-4 grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5 sm:gap-3 items-center">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-[#162235]/15 px-3 py-2 text-xs w-full sm:w-auto"
        >
          <option value="all">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select
          value={serviceFilter}
          onChange={(e) => setServiceFilter(e.target.value)}
          className="border border-[#162235]/15 px-3 py-2 text-xs w-full sm:w-auto"
        >
          <option value="all">All Services</option>
          <option value="Architecture">Architecture</option>
          <option value="Interior Design">Interior Design</option>
          <option value="Turnkey Interior">Turnkey Interior</option>
          <option value="Construction">Construction</option>
          <option value="Renovation">Renovation</option>
          <option value="Material Enquiry">Material Enquiry</option>
          <option value="General Consultation">General Consultation</option>
        </select>

        <input
          type="date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          className="border border-[#162235]/15 px-3 py-2 text-xs w-full sm:w-auto"
          title="From Date"
        />
        <input
          type="date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          className="border border-[#162235]/15 px-3 py-2 text-xs w-full sm:w-auto"
          title="To Date"
        />

        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadData();
          }}
          className="col-span-2 flex border border-[#162235]/15 sm:ml-auto w-full sm:w-auto"
        >
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, city..."
            className="px-3 py-2 text-xs focus:outline-none flex-1 sm:w-48"
          />
          <button type="submit" className="px-3 text-[#59677B]">
            <Search className="w-4 h-4" />
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Mobile Card List */}
        <div className={`lg:hidden space-y-3 ${selected ? 'hidden' : 'block'}`}>
          {loading ? (
            <div className="bg-white border border-[#162235]/10 p-6 text-center text-xs text-[#59677B]">
              Loading...
            </div>
          ) : enquiries.length === 0 ? (
            <div className="bg-white border border-[#162235]/10 p-6 text-center text-xs text-[#59677B]">
              No enquiries found.
            </div>
          ) : (
            enquiries.map((enq) => (
              <button
                key={enq._id}
                type="button"
                onClick={() => {
                  setSelected(enq);
                  setFollowUpInput(
                    enq.followUpDate ? new Date(enq.followUpDate).toISOString().slice(0, 10) : ''
                  );
                }}
                className="w-full text-left bg-white border border-[#162235]/10 p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium text-sm">{enq.fullName}</p>
                    <p className="text-xs text-[#59677B]">
                      {enq.phone} · {enq.city || '—'}
                    </p>
                  </div>
                  <span className="px-2 py-1 bg-[#0D1B2A] text-white text-[10px] uppercase tracking-wider shrink-0">
                    {enq.status}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#59677B] pt-1 border-t border-[#162235]/10">
                  <span>{enq.serviceInterested}</span>
                  <span>{new Date(enq.createdAt).toLocaleDateString()}</span>
                </div>
              </button>
            ))
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden lg:block lg:col-span-7 bg-white border border-[#162235]/10 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F6F7F9] uppercase tracking-[0.14em] text-[#59677B] border-b border-[#162235]/10">
              <tr>
                <th className="p-4">Lead</th>
                <th className="p-4">Service</th>
                <th className="p-4">Status</th>
                <th className="p-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#162235]/10">
              {loading ? (
                <tr><td colSpan={4} className="p-6 text-center text-[#59677B]">Loading...</td></tr>
              ) : enquiries.length === 0 ? (
                <tr><td colSpan={4} className="p-6 text-center text-[#59677B]">No enquiries found.</td></tr>
              ) : (
                enquiries.map((enq) => (
                  <tr
                    key={enq._id}
                    onClick={() => {
                      setSelected(enq);
                      setFollowUpInput(
                        enq.followUpDate ? new Date(enq.followUpDate).toISOString().slice(0, 10) : ''
                      );
                    }}
                    className={`cursor-pointer hover:bg-[#F6F7F9]/60 transition-colors ${
                      selected?._id === enq._id ? 'bg-[#F6F7F9]' : ''
                    }`}
                  >
                    <td className="p-4">
                      <p className="font-medium text-sm">{enq.fullName}</p>
                      <p className="text-[#59677B]">{enq.phone} · {enq.city || '—'}</p>
                    </td>
                    <td className="p-4">{enq.serviceInterested}</td>
                    <td className="p-4">
                      <span className="px-2 py-1 bg-[#0D1B2A] text-white text-[10px] uppercase tracking-wider">
                        {enq.status}
                      </span>
                    </td>
                    <td className="p-4 text-[#59677B]">
                      {new Date(enq.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Detail CRM Panel */}
        <div className={`${selected ? 'block' : 'hidden lg:block'} lg:col-span-5 bg-white border border-[#162235]/10 p-5 sm:p-6 space-y-6`}>
          {selected && (
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="lg:hidden text-xs uppercase tracking-[0.16em] text-[#1E4E79] pb-1"
            >
              ← Back to Enquiries List
            </button>
          )}
          {!selected ? (
            <p className="text-sm text-[#59677B] py-12 text-center">
              Select an enquiry from the list to manage status, notes, follow-ups, or convert to a client project.
            </p>
          ) : (
            <>
              <div className="flex items-start justify-between gap-4 border-b border-[#162235]/10 pb-4">
                <div>
                  <h2 className="font-display text-xl font-medium">{selected.fullName}</h2>
                  <p className="text-xs text-[#59677B] mt-0.5">
                    {selected.serviceInterested} · {selected.projectType} · {selected.city || 'Location N/A'}
                  </p>
                </div>
                <div className="flex gap-2">
                  <a
                    href={`tel:${selected.phone}`}
                    title="Call"
                    className="p-2 border border-[#162235]/15 hover:border-[#1E4E79]"
                  >
                    <Phone className="w-4 h-4" />
                  </a>
                  <a
                    href={`mailto:${selected.email}`}
                    title="Email"
                    className="p-2 border border-[#162235]/15 hover:border-[#1E4E79]"
                  >
                    <Mail className="w-4 h-4" />
                  </a>
                  <a
                    href={getWhatsAppUrl(
                      selected.phone,
                      `Hello ${selected.fullName}, thank you for contacting Northway Architects & Interiors regarding ${selected.serviceInterested}.`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    title="WhatsApp Customer"
                    className="p-2 border border-[#162235]/15 hover:border-[#1E4E79] text-[#1E4E79]"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </a>
                </div>
              </div>

              <div className="text-xs space-y-2 bg-[#F6F7F9] p-4">
                <p><strong>Email:</strong> {selected.email}</p>
                <p><strong>Phone:</strong> {selected.phone} ({selected.preferredContactMethod})</p>
                {selected.approximateArea && <p><strong>Area:</strong> {selected.approximateArea}</p>}
                {selected.budgetRange && <p><strong>Budget:</strong> {selected.budgetRange}</p>}
                <p className="pt-1"><strong>Message:</strong> {selected.message}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.16em] text-[#59677B] mb-1">
                    Pipeline Status
                  </label>
                  <select
                    value={selected.status}
                    onChange={(e) => updateEnquiry(selected._id, { status: e.target.value })}
                    className="w-full border border-[#162235]/20 px-3 py-2 text-xs"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-[0.16em] text-[#59677B] mb-1">
                    Assigned Staff
                  </label>
                  <select
                    value={selected.assignedTo?._id || selected.assignedTo || ''}
                    onChange={(e) => updateEnquiry(selected._id, { assignedTo: e.target.value || null })}
                    className="w-full border border-[#162235]/20 px-3 py-2 text-xs"
                  >
                    <option value="">Unassigned</option>
                    {staff.map((u) => (
                      <option key={u._id} value={u._id}>{u.name} ({u.role})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <label className="block text-[10px] uppercase tracking-[0.16em] text-[#59677B] mb-1">
                    Follow-Up Reminder Date
                  </label>
                  <input
                    type="date"
                    value={followUpInput}
                    onChange={(e) => setFollowUpInput(e.target.value)}
                    className="w-full border border-[#162235]/20 px-3 py-2 text-xs"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => updateEnquiry(selected._id, { followUpDate: followUpInput || null })}
                  className="inline-flex items-center gap-1.5 bg-[#0D1B2A] text-white px-4 py-2 text-xs"
                >
                  <Calendar className="w-3.5 h-3.5" /> Save
                </button>
              </div>

              {!selected.convertedClient && (
                <button
                  type="button"
                  onClick={() => handleConvert(selected._id)}
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#1E4E79] text-white py-2.5 text-xs uppercase tracking-[0.16em] hover:bg-[#163A5C]"
                >
                  <UserPlus className="w-4 h-4" /> Convert to Client & Draft Project
                </button>
              )}

              {/* Internal Notes */}
              <div className="space-y-3 border-t border-[#162235]/10 pt-4">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#59677B]">Internal Notes</p>
                <div className="flex gap-2">
                  <input
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Add internal follow-up note..."
                    className="flex-1 border border-[#162235]/20 px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!noteInput.trim()) return;
                      updateEnquiry(selected._id, { note: noteInput });
                      setNoteInput('');
                    }}
                    className="bg-[#0D1B2A] text-white px-4 py-2 text-xs"
                  >
                    Add
                  </button>
                </div>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {(selected.internalNotes || []).map((n: any, i: number) => (
                    <div key={i} className="bg-[#F6F7F9] p-3 text-xs">
                      <p>{n.note}</p>
                      <p className="text-[10px] text-[#59677B] mt-1">
                        {n.createdByName} · {new Date(n.createdAt).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Activity History */}
              <div className="space-y-2 border-t border-[#162235]/10 pt-4">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#59677B]">
                  Activity History
                </p>
                <div className="space-y-1.5 max-h-36 overflow-y-auto text-[11px]">
                  {(selected.activityHistory || []).map((act: any, i: number) => (
                    <div key={i} className="flex justify-between gap-2 text-[#59677B]">
                      <span>
                        <strong className="text-[#162235]">{act.action}</strong> — {act.details}
                      </span>
                      <span className="shrink-0">
                        {new Date(act.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
