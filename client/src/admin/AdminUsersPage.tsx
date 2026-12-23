import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, KeyRound, Pencil, X, UserCog } from 'lucide-react';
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

  const [editingUser, setEditingUser] = useState<any | null>(null);
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    role: 'staff',
    designation: '',
    password: '',
    isActive: true,
  });
  const [editError, setEditError] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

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

  const openEditUser = (u: any) => {
    setEditingUser(u);
    setEditForm({
      name: u.name || '',
      email: u.email || '',
      role: u.role || 'staff',
      designation: u.designation || '',
      password: '',
      isActive: u.isActive !== false,
    });
    setEditError('');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setEditError('');
    if (editForm.password && editForm.password.length < 8) {
      setEditError('New password must be at least 8 characters long.');
      return;
    }

    setSavingEdit(true);
    try {
      const payload: Record<string, any> = {
        name: editForm.name,
        email: editForm.email,
        role: editForm.role,
        designation: editForm.designation,
        isActive: editForm.isActive,
      };
      if (editForm.password.trim()) {
        payload.password = editForm.password.trim();
      }
      await api.put(`/users/${editingUser._id}`, payload);
      setEditingUser(null);
      load();
    } catch (err: any) {
      setEditError(err?.response?.data?.message || 'Could not update staff account.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this user account?')) return;
    await api.delete(`/users/${id}`);
    load();
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#1E4E79]">Security & Governance</p>
          <h1 className="font-display text-3xl font-medium mt-1">Users, Roles & Activity Logs</h1>
        </div>
        <Link
          to="/admin/profile"
          className="inline-flex items-center gap-2 border border-[#162235]/20 bg-white px-4 py-2.5 text-xs uppercase tracking-[0.16em] hover:border-[#1E4E79] hover:text-[#1E4E79] self-start"
        >
          <UserCog className="w-4 h-4" /> My Profile & Change Password
        </Link>
      </div>

      {user?.role === 'super_admin' && (
        <form
          onSubmit={handleCreateUser}
          className="bg-white border border-[#162235]/10 p-6 space-y-4 text-xs"
        >
          <h2 className="font-display text-lg font-medium">Create Staff / Admin Account</h2>
          {error && <p className="text-red-600">{error}</p>}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            <input
              required
              placeholder="Full Name"
              value={newUser.name}
              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
              className="border border-[#162235]/20 px-3 py-2"
            />
            <input
              required
              type="email"
              placeholder="Email"
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              className="border border-[#162235]/20 px-3 py-2"
            />
            <input
              required
              type="password"
              minLength={8}
              placeholder="Password (min 8 chars)"
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              className="border border-[#162235]/20 px-3 py-2"
            />
            <select
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
              className="border border-[#162235]/20 px-3 py-2"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 bg-[#0D1B2A] text-white px-4 py-2 uppercase tracking-wider hover:bg-[#1E4E79]"
            >
              <Plus className="w-3.5 h-3.5" /> Create User
            </button>
          </div>
        </form>
      )}

      {/* Mobile User Cards */}
      <div className="md:hidden space-y-3">
        {users.map((u) => (
          <div key={u._id} className="bg-white border border-[#162235]/10 p-4 flex items-center justify-between gap-3 text-xs">
            <div className="min-w-0">
              <p className="font-medium text-sm">{u.name}</p>
              <p className="text-[#59677B] truncate">{u.email}</p>
              <p className="uppercase tracking-wider text-[#1E4E79] mt-1">
                {u.role.replace(/_/g, ' ')}
              </p>
            </div>
            {user?.role === 'super_admin' && (
              <div className="flex gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditUser(u)}
                  className="p-2 border border-[#162235]/15 hover:border-[#1E4E79]"
                  title="Edit / Reset Password"
                >
                  <KeyRound className="w-4 h-4" />
                </button>
                {u._id !== user._id && (
                  <button
                    type="button"
                    onClick={() => handleDelete(u._id)}
                    className="p-2 border border-[#162235]/15 text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="hidden md:block bg-white border border-[#162235]/10 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F6F7F9] uppercase tracking-[0.14em] text-[#59677B] border-b border-[#162235]/10">
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Email</th>
              <th className="p-4">Role</th>
              <th className="p-4">Last Login</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#162235]/10">
            {users.map((u) => (
              <tr key={u._id}>
                <td className="p-4 font-medium">{u.name}</td>
                <td className="p-4 text-[#59677B]">{u.email}</td>
                <td className="p-4 uppercase tracking-wider text-[#1E4E79]">
                  {u.role.replace(/_/g, ' ')}
                </td>
                <td className="p-4 text-[#59677B]">
                  {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : 'Never'}
                </td>
                <td className="p-4 text-right space-x-2">
                  {user?.role === 'super_admin' && (
                    <>
                      <button
                        type="button"
                        onClick={() => openEditUser(u)}
                        className="inline-flex items-center gap-1 border border-[#162235]/15 px-2.5 py-1 hover:border-[#1E4E79] hover:text-[#1E4E79]"
                        title="Edit user or reset password"
                      >
                        <Pencil className="w-3 h-3" /> Edit / Reset Password
                      </button>
                      {u._id !== user._id && (
                        <button
                          type="button"
                          onClick={() => handleDelete(u._id)}
                          className="text-red-600 hover:text-red-800 p-1"
                        >
                          <Trash2 className="w-4 h-4 inline" />
                        </button>
                      )}
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {logs.length > 0 && (
        <div className="bg-white border border-[#162235]/10 p-6 space-y-4">
          <h2 className="font-display text-lg font-medium">Audit & Activity Logs</h2>
          <div className="divide-y divide-[#162235]/10 max-h-96 overflow-y-auto text-xs">
            {logs.map((log) => (
              <div key={log._id} className="py-2.5 flex justify-between gap-4">
                <div>
                  <span className="font-medium">{log.userName}</span>{' '}
                  <span className="text-[#59677B]">({log.userRole || 'system'})</span>{' '}
                  <span className="text-[#1E4E79] font-medium">{log.action}</span>{' '}
                  <span>{log.module}</span>{' '}
                  {log.targetLabel && <span className="text-[#59677B]">— {log.targetLabel}</span>}
                </div>
                <span className="text-[#59677B] shrink-0">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {editingUser && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEdit}
            className="bg-white w-full max-w-md p-6 space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-[#162235]/10 pb-3">
              <h2 className="font-display text-lg font-medium">Edit User / Reset Password</h2>
              <button type="button" onClick={() => setEditingUser(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>

            {editError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2">
                {editError}
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block uppercase tracking-wider text-[#59677B] mb-1">
                  Full Name *
                </label>
                <input
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full border border-[#162235]/20 px-3 py-2"
                />
              </div>
              <div>
                <label className="block uppercase tracking-wider text-[#59677B] mb-1">
                  Email Address *
                </label>
                <input
                  required
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="w-full border border-[#162235]/20 px-3 py-2"
                />
              </div>
              <div>
                <label className="block uppercase tracking-wider text-[#59677B] mb-1">
                  Role
                </label>
                <select
                  value={editForm.role}
                  onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                  className="w-full border border-[#162235]/20 px-3 py-2"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r.replace(/_/g, ' ')}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block uppercase tracking-wider text-[#59677B] mb-1">
                  New Password (leave blank to keep unchanged)
                </label>
                <input
                  type="password"
                  minLength={8}
                  placeholder="Min 8 characters"
                  value={editForm.password}
                  onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                  className="w-full border border-[#162235]/20 px-3 py-2"
                />
              </div>
              <label className="flex items-center gap-2 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editForm.isActive}
                  onChange={(e) => setEditForm({ ...editForm, isActive: e.target.checked })}
                />
                <span>Account Active</span>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-[#162235]/10">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="border border-[#162235]/20 px-4 py-2 uppercase tracking-wider"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="bg-[#0D1B2A] text-white px-5 py-2 uppercase tracking-wider hover:bg-[#1E4E79]"
              >
                {savingEdit ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
