import { useEffect, useState } from 'react';
import {
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Paper,
  TextField,
} from '@mui/material';
import { FaIdCard, FaPlus, FaSearch, FaUserGraduate } from 'react-icons/fa';
import { api, openAuthenticatedBlob } from '../api/client';
import { useToast } from '../context/ToastContext';

export default function StudentsPage() {
  const { showToast } = useToast();
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [years, setYears] = useState([]);
  const [search, setSearch] = useState('');
  const [openAdd, setOpenAdd] = useState(false);
  const [form, setForm] = useState({
    class_roll: 1,
    name: '',
    father_name: '',
    mother_name: '',
    mobile: '',
    blood_group: 'O+',
    academic_year_id: '',
    class_id: '',
  });

  const loadAll = async (q = '') => {
    const [stRes, clsRes, yrRes] = await Promise.all([
      api.get(`/api/v1/students${q ? `?search=${encodeURIComponent(q)}` : ''}`),
      api.get('/api/v1/academic/classes'),
      api.get('/api/v1/academic/years'),
    ]);
    setStudents(stRes.data);
    setClasses(clsRes.data);
    setYears(yrRes.data);
    if (yrRes.data[0]) setForm((f) => ({ ...f, academic_year_id: f.academic_year_id || yrRes.data[0].id }));
    if (clsRes.data[0]) setForm((f) => ({ ...f, class_id: f.class_id || clsRes.data[0].id }));
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/api/v1/students', {
      ...form,
      class_roll: Number(form.class_roll),
      academic_year_id: Number(form.academic_year_id),
      class_id: Number(form.class_id),
    });
    showToast('নতুন শিক্ষার্থী যুক্ত হয়েছে।');
    setOpenAdd(false);
    loadAll(search);
  };

  const classMap = Object.fromEntries(classes.map((c) => [c.id, c.name]));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <FaUserGraduate className="text-teal-700" /> স্টুডেন্ট ম্যানেজমেন্ট ও আইডি কার্ড
        </h2>
        <div className="flex gap-2">
          <TextField
            size="small"
            placeholder="নাম বা আইডি খুঁজুন..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Button variant="outlined" startIcon={<FaSearch />} onClick={() => loadAll(search)}>
            খুঁজুন
          </Button>
          <Button variant="contained" startIcon={<FaPlus />} onClick={() => setOpenAdd(true)}>
            নতুন শিক্ষার্থী
          </Button>
        </div>
      </div>

      <Paper className="rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-100 text-slate-700">
              <tr>
                <th className="p-3">স্টুডেন্ট আইডি</th>
                <th className="p-3">রোল</th>
                <th className="p-3">নাম</th>
                <th className="p-3">শ্রেণি</th>
                <th className="p-3">পিতার নাম</th>
                <th className="p-3">রক্তের গ্রুপ</th>
                <th className="p-3">মোবাইল</th>
                <th className="p-3">অবস্থা</th>
                <th className="p-3">আইডি কার্ড</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="p-3 font-semibold text-teal-800">{s.student_code}</td>
                  <td className="p-3">{s.class_roll}</td>
                  <td className="p-3 font-semibold">{s.name}</td>
                  <td className="p-3">{classMap[s.class_id] || s.class_id}</td>
                  <td className="p-3">{s.father_name}</td>
                  <td className="p-3">{s.blood_group || '-'}</td>
                  <td className="p-3">{s.mobile}</td>
                  <td className="p-3">
                    <Chip size="small" label={s.is_active ? 'সক্রিয়' : 'নিষ্ক্রিয়'} color={s.is_active ? 'success' : 'default'} />
                  </td>
                  <td className="p-3">
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<FaIdCard />}
                      onClick={() => openAuthenticatedBlob(`/api/v1/documents/students/${s.id}/id-card/pdf`, `id_${s.student_code}.pdf`)}
                    >
                      ID কার্ড PDF
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Paper>

      <Dialog open={openAdd} onClose={() => setOpenAdd(false)} maxWidth="sm" fullWidth>
        <form onSubmit={handleCreate}>
          <DialogTitle>নতুন শিক্ষার্থী যোগ করুন</DialogTitle>
          <DialogContent className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
            <TextField select label="শিক্ষাবর্ষ" value={form.academic_year_id} onChange={(e) => setForm({ ...form, academic_year_id: e.target.value })} required margin="dense">
              {years.map((y) => <MenuItem key={y.id} value={y.id}>{y.name}</MenuItem>)}
            </TextField>
            <TextField select label="শ্রেণি" value={form.class_id} onChange={(e) => setForm({ ...form, class_id: e.target.value })} required margin="dense">
              {classes.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
            </TextField>
            <TextField label="রোল নং" type="number" value={form.class_roll} onChange={(e) => setForm({ ...form, class_roll: e.target.value })} required margin="dense" />
            <TextField label="শিক্ষার্থীর নাম" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required margin="dense" />
            <TextField label="পিতার নাম" value={form.father_name} onChange={(e) => setForm({ ...form, father_name: e.target.value })} required margin="dense" />
            <TextField label="মাতার নাম" value={form.mother_name} onChange={(e) => setForm({ ...form, mother_name: e.target.value })} required margin="dense" />
            <TextField label="মোবাইল" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} required margin="dense" />
            <TextField label="রক্তের গ্রুপ" value={form.blood_group} onChange={(e) => setForm({ ...form, blood_group: e.target.value })} margin="dense" />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenAdd(false)}>বাতিল</Button>
            <Button type="submit" variant="contained">সংরক্ষণ</Button>
          </DialogActions>
        </form>
      </Dialog>
    </div>
  );
}
