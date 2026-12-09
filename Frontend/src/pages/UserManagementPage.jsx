import { useEffect, useState } from 'react';
import { Alert, Button, MenuItem, Paper, TextField } from '@mui/material';
import { FaUserShield } from 'react-icons/fa';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';

const EMPTY_FORM = { username: '', password: '', full_name: '', email: '', phone: '', role: 'teacher', student_profile_id: '', employee_profile_id: '' };
const roles = ['admin', 'principal', 'accountant', 'teacher', 'student', 'guardian'];

export default function UserManagementPage() {
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [students, setStudents] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');

  const loadData = async () => {
    setError('');
    try {
      const [usersRes, studentsRes, employeesRes] = await Promise.all([
        api.get('/api/v1/auth/users'),
        api.get('/api/v1/students'),
        api.get('/api/v1/hr/employees'),
      ]);
      setUsers(usersRes.data);
      setStudents(studentsRes.data);
      setEmployees(employeesRes.data);
    } catch (err) { setError(err.response?.data?.detail || 'ইউজার তথ্য লোড করা যায়নি।'); }
  };

  useEffect(() => { loadData(); }, []);

  const createUser = async (event) => {
    event.preventDefault();
    try {
      await api.post('/api/v1/auth/users', {
        ...form,
        email: form.email || null,
        phone: form.phone || null,
        student_profile_id: form.student_profile_id ? Number(form.student_profile_id) : null,
        employee_profile_id: form.employee_profile_id ? Number(form.employee_profile_id) : null,
      });
      showToast('ইউজার অ্যাকাউন্ট তৈরি হয়েছে।');
      setForm(EMPTY_FORM);
      await loadData();
    } catch (err) { showToast(err.response?.data?.detail || 'ইউজার তৈরি করা যায়নি।', 'error'); }
  };

  const studentMap = Object.fromEntries(students.map((student) => [student.id, student.name]));
  const employeeMap = Object.fromEntries(employees.map((employee) => [employee.id, employee.name]));

  return (
    <div className="space-y-5">
      <div><h2 className="flex items-center gap-2 text-xl font-bold text-slate-800"><FaUserShield className="text-teal-700" /> ইউজার ও অ্যাক্সেস ম্যানেজমেন্ট</h2><p className="mt-1 text-sm text-slate-500">স্টাফ, শিক্ষক, শিক্ষার্থী ও অভিভাবকদের লগইন অ্যাকাউন্ট তৈরি করুন।</p></div>
      {error && <Alert severity="error">{error}</Alert>}
      <Paper className="rounded-2xl border border-slate-200 p-5">
        <form onSubmit={createUser} className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <TextField label="ইউজারনেম" inputProps={{ minLength: 3, maxLength: 80 }} value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
          <TextField label="প্রাথমিক পাসওয়ার্ড" type="password" inputProps={{ minLength: 4 }} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          <TextField label="পূর্ণ নাম" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} required />
          <TextField label="ইমেইল" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <TextField label="ফোন" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <TextField select label="ভূমিকা" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value, student_profile_id: '', employee_profile_id: '' })}>{roles.map((role) => <MenuItem key={role} value={role}>{role}</MenuItem>)}</TextField>
          {['student', 'guardian'].includes(form.role) && <TextField select label="শিক্ষার্থী প্রোফাইল (ঐচ্ছিক)" value={form.student_profile_id} onChange={(e) => setForm({ ...form, student_profile_id: e.target.value })}><MenuItem value="">সংযুক্ত নয়</MenuItem>{students.map((student) => <MenuItem key={student.id} value={student.id}>{student.name} · {student.student_code}</MenuItem>)}</TextField>}
          {form.role === 'teacher' && <TextField select label="কর্মচারী প্রোফাইল (ঐচ্ছিক)" value={form.employee_profile_id} onChange={(e) => setForm({ ...form, employee_profile_id: e.target.value })}><MenuItem value="">সংযুক্ত নয়</MenuItem>{employees.map((employee) => <MenuItem key={employee.id} value={employee.id}>{employee.name} · {employee.employee_code}</MenuItem>)}</TextField>}
          <div className="flex items-center justify-end"><Button type="submit" variant="contained">অ্যাকাউন্ট তৈরি</Button></div>
        </form>
      </Paper>
      <Paper className="overflow-hidden rounded-2xl border border-slate-200"><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-100"><tr><th className="p-3">ইউজারনেম</th><th className="p-3">পূর্ণ নাম</th><th className="p-3">ইমেইল</th><th className="p-3">ভূমিকা</th><th className="p-3">সংযুক্ত প্রোফাইল</th><th className="p-3">অবস্থা</th></tr></thead><tbody className="divide-y">{users.map((user) => <tr key={user.id}><td className="p-3 font-semibold">{user.username}</td><td className="p-3">{user.full_name}</td><td className="p-3">{user.email || '—'}</td><td className="p-3">{user.role}</td><td className="p-3">{studentMap[user.student_profile_id] || employeeMap[user.employee_profile_id] || '—'}</td><td className="p-3">{user.is_active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}</td></tr>)}</tbody></table></div></Paper>
    </div>
  );
}
