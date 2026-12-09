import { useEffect, useState } from 'react';
import { Button, MenuItem, Paper, TextField } from '@mui/material';
import { FaCertificate, FaFilePdf } from 'react-icons/fa';
import { api, openAuthenticatedBlob } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const today = new Date().toISOString().slice(0, 10);
const typeLabels = { TC: 'Transfer Certificate', Testimonial: 'Testimonial', ProttoyonPotro: 'To Whom It May Concern' };

export default function CertificatesPage() {
  const { hasRole } = useAuth();
  const { showToast } = useToast();
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [form, setForm] = useState({ student_id: '', certificate_type: 'TC', issue_date: today, ssc_board: '', ssc_center: '', ssc_roll: '', ssc_reg_no: '', ssc_session: '', ssc_gpa: '', leaving_reason: '', conduct_remark: 'Good moral character', body_text: '' });

  const loadData = async () => {
    try {
      const [studentRes, classRes, certRes] = await Promise.all([
        api.get('/api/v1/students'),
        api.get('/api/v1/academic/classes'),
        api.get('/api/v1/documents/certificates'),
      ]);
      setStudents(studentRes.data);
      setClasses(classRes.data);
      setCertificates(certRes.data);
      setForm((prev) => ({ ...prev, student_id: prev.student_id || studentRes.data[0]?.id || '' }));
    } catch (err) { showToast(err.response?.data?.detail || 'সার্টিফিকেট তথ্য লোড করা যায়নি।', 'error'); }
  };

  useEffect(() => { loadData(); }, []);
  const classMap = Object.fromEntries(classes.map((item) => [item.id, item.name]));
  const studentMap = Object.fromEntries(students.map((item) => [item.id, item]));

  const issueCertificate = async (event) => {
    event.preventDefault();
    try {
      const payload = { ...form, student_id: Number(form.student_id), issue_date: form.issue_date || null };
      if (form.certificate_type !== 'Testimonial') {
        ['ssc_board', 'ssc_center', 'ssc_roll', 'ssc_reg_no', 'ssc_session', 'ssc_gpa'].forEach((key) => { payload[key] = null; });
      }
      if (form.certificate_type !== 'TC') payload.leaving_reason = null;
      const { data } = await api.post('/api/v1/documents/certificates', payload);
      showToast(`${typeLabels[data.certificate_type]} তৈরি হয়েছে · ${data.serial_no}`);
      await loadData();
    } catch (err) { showToast(err.response?.data?.detail || 'সার্টিফিকেট ইস্যু করা যায়নি।', 'error'); }
  };

  return (
    <div className="space-y-5">
      <div><h2 className="flex items-center gap-2 text-xl font-bold text-slate-800"><FaCertificate className="text-teal-700" /> সার্টিফিকেট ও অফিসিয়াল ডকুমেন্ট</h2><p className="mt-1 text-sm text-slate-500">TC, Testimonial এবং প্রত্যয়নপত্র ইস্যু ও PDF ডাউনলোড।</p></div>
      {hasRole('admin', 'principal') && <Paper className="rounded-2xl border border-slate-200 p-5">
        <h3 className="mb-4 font-bold text-slate-800">নতুন সার্টিফিকেট ইস্যু</h3>
        <form onSubmit={issueCertificate} className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <TextField select label="শিক্ষার্থী" value={form.student_id} onChange={(e) => setForm({ ...form, student_id: e.target.value })} required>{students.map((student) => <MenuItem key={student.id} value={student.id}>{student.name} · {student.student_code}</MenuItem>)}</TextField>
          <TextField select label="সার্টিফিকেট ধরন" value={form.certificate_type} onChange={(e) => setForm({ ...form, certificate_type: e.target.value })}>{Object.entries(typeLabels).map(([value, label]) => <MenuItem key={value} value={value}>{label}</MenuItem>)}</TextField>
          <TextField type="date" label="ইস্যুর তারিখ" InputLabelProps={{ shrink: true }} value={form.issue_date} onChange={(e) => setForm({ ...form, issue_date: e.target.value })} />
          {form.certificate_type === 'Testimonial' && <>
            <TextField label="SSC বোর্ড" value={form.ssc_board} onChange={(e) => setForm({ ...form, ssc_board: e.target.value })} />
            <TextField label="SSC কেন্দ্র" value={form.ssc_center} onChange={(e) => setForm({ ...form, ssc_center: e.target.value })} />
            <TextField label="SSC রোল" value={form.ssc_roll} onChange={(e) => setForm({ ...form, ssc_roll: e.target.value })} />
            <TextField label="রেজিস্ট্রেশন নম্বর" value={form.ssc_reg_no} onChange={(e) => setForm({ ...form, ssc_reg_no: e.target.value })} />
            <TextField label="সেশন" value={form.ssc_session} onChange={(e) => setForm({ ...form, ssc_session: e.target.value })} />
            <TextField label="GPA ও গ্রেড" value={form.ssc_gpa} onChange={(e) => setForm({ ...form, ssc_gpa: e.target.value })} />
          </>}
          {form.certificate_type === 'TC' && <TextField label="ছাড়ার কারণ" value={form.leaving_reason} onChange={(e) => setForm({ ...form, leaving_reason: e.target.value })} />}
          <TextField label="আচরণ/Conduct" value={form.conduct_remark} onChange={(e) => setForm({ ...form, conduct_remark: e.target.value })} />
          <TextField className="md:col-span-2" multiline minRows={2} label="অতিরিক্ত বক্তব্য (ঐচ্ছিক)" value={form.body_text} onChange={(e) => setForm({ ...form, body_text: e.target.value })} />
          <div className="flex justify-end md:col-span-3"><Button type="submit" variant="contained">সার্টিফিকেট ইস্যু করুন</Button></div>
        </form>
      </Paper>}
      <Paper className="overflow-hidden rounded-2xl border border-slate-200">
        <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-100"><tr><th className="p-3">রেফারেন্স</th><th className="p-3">ধরন</th><th className="p-3">শিক্ষার্থী</th><th className="p-3">শ্রেণি</th><th className="p-3">ইস্যুর তারিখ</th><th className="p-3">ডাউনলোড</th></tr></thead><tbody className="divide-y">{certificates.map((cert) => <tr key={cert.id}><td className="p-3 font-semibold">{cert.serial_no}</td><td className="p-3">{typeLabels[cert.certificate_type] || cert.certificate_type}</td><td className="p-3">{studentMap[cert.student_id]?.name || cert.student_id}</td><td className="p-3">{classMap[studentMap[cert.student_id]?.class_id] || '—'}</td><td className="p-3">{cert.issue_date || '—'}</td><td className="p-3"><Button size="small" variant="outlined" startIcon={<FaFilePdf />} onClick={() => openAuthenticatedBlob(`/api/v1/documents/certificates/${cert.id}/pdf`, `${cert.serial_no}.pdf`)}>PDF</Button></td></tr>)}{certificates.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-slate-500">ইস্যু করা সার্টিফিকেট নেই।</td></tr>}</tbody></table></div>
      </Paper>
    </div>
  );
}
