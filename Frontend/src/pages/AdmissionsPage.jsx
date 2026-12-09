import { useEffect, useState } from 'react';
import { Button, Chip, MenuItem, Paper, TextField } from '@mui/material';
import { FaCheck, FaTimes, FaUserPlus } from 'react-icons/fa';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';

export default function AdmissionsPage() {
  const { showToast } = useToast();
  const [applications, setApplications] = useState([]);
  const [years, setYears] = useState([]);
  const [classes, setClasses] = useState([]);
  const [form, setForm] = useState({
    academic_year_id: '',
    class_id: '',
    student_name: '',
    father_name: '',
    mother_name: '',
    mobile: '',
    admission_type: 'New',
    student_type: 'Regular',
  });

  const loadData = async () => {
    const [admRes, yrRes, clsRes] = await Promise.all([
      api.get('/api/v1/admissions'),
      api.get('/api/v1/academic/years'),
      api.get('/api/v1/academic/classes'),
    ]);
    setApplications(admRes.data);
    setYears(yrRes.data);
    setClasses(clsRes.data);
    if (yrRes.data[0]) setForm((f) => ({ ...f, academic_year_id: f.academic_year_id || yrRes.data[0].id }));
    if (clsRes.data[0]) setForm((f) => ({ ...f, class_id: f.class_id || clsRes.data[0].id }));
  };

  useEffect(() => {
    loadData();
  }, []);

  const submitAdmission = async (e) => {
    e.preventDefault();
    await api.post('/api/v1/admissions', {
      ...form,
      academic_year_id: Number(form.academic_year_id),
      class_id: Number(form.class_id),
    });
    showToast('ভর্তি আবেদন সফলভাবে জমা হয়েছে।');
    setForm((f) => ({ ...f, student_name: '', father_name: '', mother_name: '', mobile: '' }));
    loadData();
  };

  const decide = async (id, status) => {
    await api.post(`/api/v1/admissions/${id}/decide`, { status });
    showToast(status === 'approved' ? 'ভর্তি অনুমোদিত ও শিক্ষার্থী তালিকাভুক্ত হয়েছে!' : 'আবেদন বাতিল করা হয়েছে।');
    loadData();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
        <FaUserPlus className="text-teal-700" /> এডমিশন ম্যানেজমেন্ট (ভর্তি কার্যক্রম)
      </h2>

      <Paper className="p-5 rounded-2xl border border-slate-200">
        <h3 className="font-bold text-slate-800 mb-3">নতুন ভর্তি আবেদন ফর্ম</h3>
        <form onSubmit={submitAdmission} className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <TextField select size="small" label="শিক্ষাবর্ষ" value={form.academic_year_id} onChange={(e) => setForm({ ...form, academic_year_id: e.target.value })} required>
            {years.map((y) => <MenuItem key={y.id} value={y.id}>{y.name}</MenuItem>)}
          </TextField>
          <TextField select size="small" label="শ্রেণি" value={form.class_id} onChange={(e) => setForm({ ...form, class_id: e.target.value })} required>
            {classes.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
          </TextField>
          <TextField size="small" label="শিক্ষার্থীর নাম" value={form.student_name} onChange={(e) => setForm({ ...form, student_name: e.target.value })} required />
          <TextField size="small" label="পিতার নাম" value={form.father_name} onChange={(e) => setForm({ ...form, father_name: e.target.value })} required />
          <TextField size="small" label="মাতার নাম" value={form.mother_name} onChange={(e) => setForm({ ...form, mother_name: e.target.value })} required />
          <TextField size="small" label="মোবাইল নম্বর" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} required />
          <div className="md:col-span-3 flex justify-end">
            <Button type="submit" variant="contained">আবেদন জমা দিন</Button>
          </div>
        </form>
      </Paper>

      <Paper className="rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-100 text-slate-700">
              <tr>
                <th className="p-3">আবেদন নং</th>
                <th className="p-3">শিক্ষার্থীর নাম</th>
                <th className="p-3">পিতার নাম</th>
                <th className="p-3">মোবাইল</th>
                <th className="p-3">অবস্থা</th>
                <th className="p-3">সিদ্ধান্ত</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {applications.map((a) => (
                <tr key={a.id}>
                  <td className="p-3 font-semibold">{a.application_no}</td>
                  <td className="p-3">{a.student_name}</td>
                  <td className="p-3">{a.father_name}</td>
                  <td className="p-3">{a.mobile}</td>
                  <td className="p-3">
                    <Chip
                      size="small"
                      label={a.status === 'approved' ? 'অনুমোদিত' : a.status === 'rejected' ? 'বাতিল' : 'অপেক্ষমান'}
                      color={a.status === 'approved' ? 'success' : a.status === 'rejected' ? 'error' : 'warning'}
                    />
                  </td>
                  <td className="p-3 flex gap-2">
                    {a.status === 'pending' && (
                      <>
                        <Button size="small" variant="contained" color="success" startIcon={<FaCheck />} onClick={() => decide(a.id, 'approved')}>
                          অনুমোদন
                        </Button>
                        <Button size="small" variant="outlined" color="error" startIcon={<FaTimes />} onClick={() => decide(a.id, 'rejected')}>
                          বাতিল
                        </Button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
              {applications.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-slate-500">কোনো ভর্তি আবেদন পাওয়া যায়নি।</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Paper>
    </div>
  );
}
