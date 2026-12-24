import { useEffect, useState } from 'react';
import {
  Alert, Autocomplete, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle,
  LinearProgress, MenuItem, Paper, TextField,
} from '@mui/material';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const ROLES = { admin: 'অ্যাডমিন', principal: 'প্রিন্সিপাল', accountant: 'হিসাবরক্ষক', teacher: 'শিক্ষক', student: 'শিক্ষার্থী', guardian: 'অভিভাবক' };
const BASE = '/api/v1/auth';
const EMPTY = { username: '', password: '', full_name: '', email: '', phone: '', role: 'teacher', student_profile_id: '', employee_profile_id: '' };

const randomPassword = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  return Array.from(crypto.getRandomValues(new Uint32Array(10)), (n) => chars[n % chars.length]).join('');
};

export default function UserManagementPage() {
  const { user: me } = useAuth();
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [students, setStudents] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [modal, setModal] = useState(null);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('all');
  const [status, setStatus] = useState('all');
  const [busy, setBusy] = useState(false);

  const run = async (task, message) => {
    setBusy(true);
    try {
      await task();
      if (message) showToast(message);
      return true;
    } catch (err) {
      const d = err.response?.data?.detail;
      showToast(Array.isArray(d) ? d.map((x) => `${x.loc?.at(-1)}: ${x.msg}`).join(', ') : d || 'অনুরোধটি সম্পন্ন হয়নি।', 'error');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const loadUsers = async () => setUsers((await api.get(`${BASE}/users`)).data);

  useEffect(() => {
    run(loadUsers);
    // Profiles load separately so a failure here does not hide the user list.
    run(async () => setStudents((await api.get('/api/v1/students')).data));
    run(async () => setEmployees((await api.get('/api/v1/hr/employees')).data));
  }, []);

  const profileName = (u) =>
    students.find((s) => s.id === u.student_profile_id)?.name ||
    employees.find((e) => e.id === u.employee_profile_id)?.name || '-';

  const shown = users.filter((u) =>
    (role === 'all' || u.role === role) &&
    (status === 'all' || u.is_active === (status === 'active')) &&
    `${u.username} ${u.full_name} ${u.email || ''} ${u.phone || ''}`.toLowerCase().includes(search.toLowerCase()));

  const open = (type, data, user) => setModal({ type, data, user });
  const set = (values) => setModal((m) => ({ ...m, data: { ...m.data, ...values } }));

  const submit = async (e) => {
    e.preventDefault();
    const { type, data, user } = modal;
    if (type === 'password' && data.new_password !== data.confirm) return showToast('দুটি পাসওয়ার্ড মিলছে না।', 'error');

    const ok = await run(async () => {
      if (type === 'create') {
        await api.post(`${BASE}/users`, {
          ...data, username: data.username.trim(), email: data.email || null, phone: data.phone || null,
          student_profile_id: data.student_profile_id || null, employee_profile_id: data.employee_profile_id || null,
        });
      } else if (type === 'edit') {
        await api.patch(`${BASE}/users/${user.id}`, { ...data, email: data.email || null, phone: data.phone || null });
      } else if (type === 'toggle') {
        await api.patch(`${BASE}/users/${user.id}`, { is_active: !user.is_active });
      } else if (type === 'reset') {
        await api.post(`${BASE}/users/${user.id}/reset-password`, { new_password: data.new_password });
      } else {
        await api.post(`${BASE}/change-password`, { current_password: data.current_password, new_password: data.new_password });
      }
      if (type !== 'password' && type !== 'reset') await loadUsers();
    }, 'সম্পন্ন হয়েছে।');
    if (ok) setModal(null);
  };

  const exportCsv = () => {
    const cell = (v) => {
      const s = String(v ?? '');
      return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
    };
    const rows = [['ইউজারনেম', 'নাম', 'ইমেইল', 'ফোন', 'ভূমিকা', 'অবস্থা'], ...shown.map((u) => [u.username, u.full_name, u.email, u.phone, u.role, u.is_active ? 'সক্রিয়' : 'নিষ্ক্রিয়'])];
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\uFEFF' + rows.map((r) => r.map(cell).join(',')).join('\n')], { type: 'text/csv' }));
    a.download = 'users.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const field = (key, label, props = {}) => (
    <TextField size="small" label={label} value={modal.data[key]} onChange={(e) => set({ [key]: e.target.value })} {...props} />
  );
  const select = (label, value, onChange, options, props = {}) => (
    <TextField select size="small" label={label} value={value} onChange={(e) => onChange(e.target.value)} {...props}>
      {options.map(([v, text]) => <MenuItem key={v} value={v}>{text}</MenuItem>)}
    </TextField>
  );
  const profilePicker = (key, label, options, codeKey) => (
    <Autocomplete size="small" options={options}
      value={options.find((o) => o.id === modal.data[key]) || null}
      getOptionLabel={(o) => `${o.name} (${o[codeKey] || '-'})`}
      isOptionEqualToValue={(a, b) => a.id === b.id}
      getOptionDisabled={(o) => users.some((u) => u[key] === o.id && u.role === modal.data.role)}
      onChange={(_, o) => set({ [key]: o?.id || '', ...(o && !modal.data.full_name ? { full_name: o.name } : {}) })}
      renderInput={(p) => <TextField {...p} label={label} />} />
  );
  // Only build these while a dialog is open: field() reads modal.data.
  const newPasswordFields = modal && (
    <>
      {field('new_password', 'নতুন পাসওয়ার্ড', { required: true, type: modal.type === 'reset' ? 'text' : 'password', inputProps: { minLength: 4 } })}
      {modal.type === 'reset' && <Button onClick={() => set({ new_password: randomPassword() })}>পাসওয়ার্ড তৈরি করে দিন</Button>}
    </>
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-slate-800">ইউজার ও অ্যাক্সেস</h2>
        <div className="flex gap-2">
          <Button onClick={() => open('password', { current_password: '', new_password: '', confirm: '' })}>আমার পাসওয়ার্ড</Button>
          <Button variant="outlined" onClick={exportCsv}>CSV</Button>
          <Button variant="contained" onClick={() => open('create', EMPTY)}>নতুন ইউজার</Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Chip color={role === 'all' ? 'primary' : 'default'} onClick={() => setRole('all')} label={`সবাই: ${users.length}`} />
        {Object.entries(ROLES).map(([v, label]) => (
          <Chip key={v} color={role === v ? 'primary' : 'default'} onClick={() => setRole(v)} label={`${label}: ${users.filter((u) => u.role === v).length}`} />
        ))}
      </div>

      <Paper variant="outlined" className="rounded-2xl overflow-hidden">
        {busy && <LinearProgress />}
        <div className="p-4 space-y-4">
          <div className="flex flex-wrap gap-2">
            <TextField size="small" className="flex-1" label="নাম, ইউজারনেম, ইমেইল বা ফোন খুঁজুন" value={search} onChange={(e) => setSearch(e.target.value)} />
            {select('অবস্থা', status, setStatus, [['all', 'সব'], ['active', 'সক্রিয়'], ['inactive', 'নিষ্ক্রিয়']], { className: 'w-40' })}
          </div>
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-sm text-left whitespace-nowrap">
              <thead className="bg-slate-50">
                <tr>{['ইউজার', 'যোগাযোগ', 'ভূমিকা', 'সংযুক্ত প্রোফাইল', 'অবস্থা', 'কার্যক্রম'].map((h) => <th key={h} className="px-3 py-3">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shown.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="px-3 py-2"><div className="font-semibold">{u.full_name}</div><div className="text-xs text-slate-500">{u.username}</div></td>
                    <td className="px-3 py-2"><div>{u.phone || '-'}</div><div className="text-xs text-slate-500">{u.email}</div></td>
                    <td className="px-3 py-2">{ROLES[u.role] || u.role}</td>
                    <td className="px-3 py-2">{profileName(u)}</td>
                    <td className="px-3 py-2"><Chip size="small" color={u.is_active ? 'success' : 'default'} label={u.is_active ? 'সক্রিয়' : 'নিষ্ক্রিয়'} /></td>
                    <td className="px-3 py-2">
                      <Button size="small" onClick={() => open('edit', { full_name: u.full_name, email: u.email || '', phone: u.phone || '', role: u.role }, u)}>সম্পাদনা</Button>
                      <Button size="small" onClick={() => open('reset', { new_password: '' }, u)}>পাসওয়ার্ড রিসেট</Button>
                      <Button size="small" color={u.is_active ? 'error' : 'success'} disabled={u.id === me?.id} onClick={() => open('toggle', {}, u)}>{u.is_active ? 'নিষ্ক্রিয় করুন' : 'সক্রিয় করুন'}</Button>
                    </td>
                  </tr>
                ))}
                {!shown.length && <tr><td colSpan={6} className="p-8 text-center text-slate-500">কোনো ইউজার পাওয়া যায়নি।</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </Paper>

      <Dialog open={!!modal} onClose={() => !busy && setModal(null)} fullWidth maxWidth="xs">
        {modal && (
          <form onSubmit={submit}>
            <DialogTitle>
              {{ create: 'নতুন ইউজার', edit: 'ইউজার সম্পাদনা', toggle: 'অবস্থা পরিবর্তন', reset: 'পাসওয়ার্ড রিসেট', password: 'আমার পাসওয়ার্ড পরিবর্তন' }[modal.type]}
            </DialogTitle>
            <DialogContent>
              <div className="grid gap-4 pt-2">
                {modal.type === 'create' && (
                  <>
                    {field('username', 'ইউজারনেম', { required: true, inputProps: { minLength: 3, maxLength: 80 }, autoComplete: 'off' })}
                    {field('password', 'প্রাথমিক পাসওয়ার্ড', { required: true, inputProps: { minLength: 4 }, autoComplete: 'new-password' })}
                    <Button onClick={() => set({ password: randomPassword() })}>পাসওয়ার্ড তৈরি করে দিন</Button>
                  </>
                )}
                {(modal.type === 'create' || modal.type === 'edit') && (
                  <>
                    {field('full_name', 'পূর্ণ নাম', { required: true })}
                    {field('email', 'ইমেইল', { type: 'email' })}
                    {field('phone', 'ফোন', { type: 'tel' })}
                    {select('ভূমিকা', modal.data.role, (v) => set(modal.type === 'create' ? { role: v, student_profile_id: '', employee_profile_id: '' } : { role: v }), Object.entries(ROLES), { disabled: modal.user && modal.user.id === me?.id })}
                  </>
                )}
                {modal.type === 'create' && ['student', 'guardian'].includes(modal.data.role) && profilePicker('student_profile_id', 'শিক্ষার্থী প্রোফাইল (ঐচ্ছিক)', students, 'student_code')}
                {modal.type === 'create' && !['student', 'guardian'].includes(modal.data.role) && profilePicker('employee_profile_id', 'কর্মচারী প্রোফাইল (ঐচ্ছিক)', employees, 'employee_code')}
                {modal.type === 'toggle' && <p>{modal.user.full_name}-কে {modal.user.is_active ? 'নিষ্ক্রিয়' : 'সক্রিয়'} করবেন?</p>}
                {modal.type === 'reset' && (
                  <>
                    <Alert severity="info">{modal.user.username} এর নতুন পাসওয়ার্ডটি সংরক্ষণের আগে লিখে রাখুন।</Alert>
                    {newPasswordFields}
                  </>
                )}
                {modal.type === 'password' && (
                  <>
                    {field('current_password', 'বর্তমান পাসওয়ার্ড', { required: true, type: 'password' })}
                    {newPasswordFields}
                    {field('confirm', 'নতুন পাসওয়ার্ড আবার লিখুন', { required: true, type: 'password' })}
                  </>
                )}
              </div>
            </DialogContent>
            <DialogActions>
              <Button disabled={busy} onClick={() => setModal(null)}>বাতিল</Button>
              <Button type="submit" variant="contained" disabled={busy}>নিশ্চিত করুন</Button>
            </DialogActions>
          </form>
        )}
      </Dialog>
    </div>
  );
}