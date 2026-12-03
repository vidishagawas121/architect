import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ROLES = [
  'super_admin',
  'admin',
  'project_manager',
  'enquiry_manager',
  'content_manager',
  'staff',
];

export const AdminUsersPage: React.FC = () => {
  const { user, hasPermission } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    role: 'staff',
    designation: '',
  });
  const [error, setError] = useState('');

  const load = () => {
    api.get('/users').then((res) => setUsers(res.data.data || []));
    if (hasPermission('logs:read')) {
      api.get('/activity-logs?limit=40').then((res) => setLogs(res.data.data || []));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/users', newUser);
      setNewUser({ name: '', email: '', password: '', role: 'staff', designation: '' });
      load();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not create user');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this user account?')) return;
    await api.delete(`/users/${id}`);
    load();
  };

  return (
    <div className="space-y-10">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-[#A66B50]">Security & Governance</p>
        <h1 className="font-display text-3xl font-medium mt-1">Users, Roles & Activity Logs</h1>
      </div>

      {user?.role === 'super_admin' && (
        <form
          onSubmit={handleCreateUser}
          className="bg-white border border-[#202020]/10 p-6 space-y-4 text-xs"
        >
          <h2 className="font-display text-lg font-medium">Create Staff / Admin Account</h2>
          {error && <p className="text-red-600">{error}</p>}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            <input
              required
              placeholder="Full Name"
              value={newUser.name}
              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
              className="border border-[#202020]/20 px-3 py-2"
            />
            <input
              required
              type="email"
              placeholder="Email"
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              className="border border-[#202020]/20 px-3 py-2"
            />
            <input
              required
              type="password"
              minLength={8}
              placeholder="Password (min 8 chars)"
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              className="border border-[#202020]/20 px-3 py-2"
            />
            <select
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
              className="border border-[#202020]/20 px-3 py-2"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 bg-[#171717] text-white px-4 py-2 uppercase tracking-wider hover:bg-[#A66B50]"
            >
              <Plus className="w-3.5 h-3.5" /> Create User
            </button>
          </div>
        </form>
      )}

      {/* Mobile User Cards */}
      <div className="md:hidden space-y-3">
        {users.map((u) => (
          <div key={u._id} className="bg-white border border-[#202020]/10 p-4 flex items-center justify-between gap-3 text-xs">
            <div className="min-w-0">
              <p className="font-medium text-sm">{u.name}</p>
              <p className="text-[#77736C] truncate">{u.email}</p>
              <p className="uppercase tracking-wider text-[#A66B50] mt-1">
                {u.role.replace(/_/g, ' ')}
              </p>
            </div>
            {user?.role === 'super_admin' && u._id !== user._id && (
              <button
                type="button"
                onClick={() => handleDelete(u._id)}
                className="p-2 border border-[#202020]/15 text-red-600 shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="hidden md:block bg-white border border-[#202020]/10 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F5F3EE] uppercase tracking-[0.14em] text-[#77736C] border-b border-[#202020]/10">
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Email</th>
              <th className="p-4">Role</th>
              <th className="p-4">Last Login</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#202020]/10">
            {users.map((u) => (
              <tr key={u._id}>
                <td className="p-4 font-medium">{u.name}</td>
                <td className="p-4 text-[#77736C]">{u.email}</td>
                <td className="p-4 uppercase tracking-wider text-[#A66B50]">
                  {u.role.replace(/_/g, ' ')}
                </td>
                <td className="p-4 text-[#77736C]">
                  {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : 'Never'}
                </td>
                <td className="p-4 text-right">
                  {user?.role === 'super_admin' && u._id !== user._id && (
                    <button
                      type="button"
                      onClick={() => handleDelete(u._id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 className="w-4 h-4 inline" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {logs.length > 0 && (
        <div className="bg-white border border-[#202020]/10 p-6 space-y-4">
          <h2 className="font-display text-lg font-medium">Audit & Activity Logs</h2>
          <div className="divide-y divide-[#202020]/10 max-h-96 overflow-y-auto text-xs">
            {logs.map((log) => (
              <div key={log._id} className="py-2.5 flex justify-between gap-4">
                <div>
                  <span className="font-medium">{log.userName}</span>{' '}
                  <span className="text-[#77736C]">({log.userRole || 'system'})</span>{' '}
                  <span className="text-[#A66B50] font-medium">{log.action}</span>{' '}
                  <span>{log.module}</span>{' '}
                  {log.targetLabel && <span className="text-[#77736C]">— {log.targetLabel}</span>}
                </div>
                <span className="text-[#77736C] shrink-0">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
