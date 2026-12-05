import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, MessageSquare, Users, Hammer, Truck, Factory, Palette, Sparkles } from 'lucide-react';
import { api } from '../services/api';

export const AdminDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/dashboard/stats')
      .then((res) => setStats(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="py-12 text-sm text-[#59677B]">Loading live studio metrics...</div>;
  }

  const c = stats?.counts || {};

  const cards = [
    { label: 'Total Projects', value: c.totalProjects ?? 0, sub: `${c.publishedProjects ?? 0} published`, icon: Building2, to: '/admin/projects' },
    { label: 'Total Enquiries', value: c.totalEnquiries ?? 0, sub: `${c.newEnquiries ?? 0} new`, icon: MessageSquare, to: '/admin/enquiries' },
    { label: 'In-Progress Leads', value: c.inProgressEnquiries ?? 0, sub: `${c.wonEnquiries ?? 0} won · ${c.lostEnquiries ?? 0} lost`, icon: Sparkles, to: '/admin/enquiries' },
    { label: 'Success Stories', value: c.successStories ?? 0, sub: 'Case studies', icon: Sparkles, to: '/admin/success-stories' },
    { label: 'Team & Architects', value: c.teamMembers ?? 0, sub: 'Active staff', icon: Users, to: '/admin/team' },
    { label: 'Skilled Workers', value: c.workers ?? 0, sub: 'Execution crews', icon: Hammer, to: '/admin/workers' },
    { label: 'Suppliers', value: c.suppliers ?? 0, sub: 'Material providers', icon: Truck, to: '/admin/suppliers' },
    { label: 'Manufacturers', value: c.manufacturers ?? 0, sub: 'Makers & fabrication', icon: Factory, to: '/admin/manufacturers' },
    { label: 'Materials', value: c.materials ?? 0, sub: `${c.clients ?? 0} clients · ${c.jobApplications ?? 0} CVs`, icon: Palette, to: '/admin/materials' },
  ];

  return (
    <div className="space-y-10">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-[#1E4E79]">Studio Overview</p>
        <h1 className="font-display text-3xl font-medium mt-1">Dashboard</h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="bg-white border border-[#162235]/10 p-6 hover:border-[#1E4E79] transition-colors flex items-start justify-between"
            >
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#59677B]">
                  {card.label}
                </p>
                <p className="font-display text-4xl font-medium mt-2">{card.value}</p>
                <p className="text-xs text-[#59677B] mt-1">{card.sub}</p>
              </div>
              <Icon className="w-5 h-5 text-[#1E4E79]" />
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white border border-[#162235]/10 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-medium">Recent Enquiries</h2>
            <Link to="/admin/enquiries" className="text-xs uppercase tracking-[0.16em] text-[#1E4E79]">
              Manage CRM →
            </Link>
          </div>
          <div className="divide-y divide-[#162235]/10">
            {(stats?.recentEnquiries || []).map((enq: any) => (
              <div key={enq._id} className="py-3 flex items-center justify-between gap-4 text-sm">
                <div>
                  <p className="font-medium">{enq.fullName}</p>
                  <p className="text-xs text-[#59677B]">
                    {enq.serviceInterested} {enq.city ? `· ${enq.city}` : ''}
                  </p>
                </div>
                <span className="text-[10px] uppercase tracking-[0.16em] bg-[#F6F7F9] px-2.5 py-1">
                  {enq.status}
                </span>
              </div>
            ))}
            {(!stats?.recentEnquiries || stats.recentEnquiries.length === 0) && (
              <p className="text-xs text-[#59677B] py-4">No enquiries recorded yet.</p>
            )}
          </div>
        </div>

        <div className="bg-white border border-[#162235]/10 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-medium">Recent Activity Log</h2>
            <Link to="/admin/users" className="text-xs uppercase tracking-[0.16em] text-[#1E4E79]">
              All Logs →
            </Link>
          </div>
          <div className="divide-y divide-[#162235]/10">
            {(stats?.recentActivity || []).map((log: any) => (
              <div key={log._id} className="py-2.5 text-xs flex items-center justify-between gap-4">
                <div>
                  <span className="font-medium">{log.userName}</span>{' '}
                  <span className="text-[#59677B]">
                    {log.action} {log.module}
                  </span>{' '}
                  {log.targetLabel && <span className="text-[#1E4E79]">({log.targetLabel})</span>}
                </div>
                <span className="text-[#59677B] shrink-0">
                  {new Date(log.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
            {(!stats?.recentActivity || stats.recentActivity.length === 0) && (
              <p className="text-xs text-[#59677B] py-4">No activity logged yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
