import { useEffect, useState } from 'react';
import { Alert, Button, MenuItem, Paper, TextField } from '@mui/material';
import { FaCalendarCheck, FaMobileAlt, FaSyncAlt } from 'react-icons/fa';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function MobilePreviewPage() {
  const { user, hasRole } = useAuth();
  const [classes, setClasses] = useState([]);
  const [classId, setClassId] = useState('');
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const loadDashboard = async (selectedClass = classId) => {
    setLoading(true);
    setError('');
    try {
      if (hasRole('teacher', 'admin', 'principal')) {
        const { data } = await api.get('/api/v1/mobile/teacher/dashboard', { params: selectedClass ? { class_id: Number(selectedClass) } : {} });
        setDashboard(data);
      } else {
        const { data } = await api.get('/api/v1/mobile/student/dashboard');
        setDashboard(data);
      }
    } catch (err) {
      setDashboard(null);
      setError(err.response?.data?.detail || 'মোবাইল ড্যাশবোর্ড লোড করা যায়নি।');
    } finally { setLoading(false); }
  };

  useEffect(() => {
    if (hasRole('teacher')) {
      api.get('/api/v1/academic/classes')
        .then(({ data }) => {
          setClasses(data);
          const defaultClass = data[0]?.id || '';
          setClassId(defaultClass);
          loadDashboard(defaultClass);
        })
        .catch((err) => setError(err.response?.data?.detail || 'শ্রেণির তথ্য লোড করা যায়নি।'));
    } else {
      loadDashboard('');
    }
  }, []);

  const teacher = dashboard?.teacher;
  const student = dashboard?.student;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="flex items-center gap-2 text-xl font-bold text-slate-800"><FaMobileAlt className="text-teal-700" /> মোবাইল অ্যাপ ড্যাশবোর্ড প্রিভিউ</h2><p className="mt-1 text-sm text-slate-500">লগইন করা {hasRole('teacher') ? 'শিক্ষক' : 'শিক্ষার্থী/অভিভাবক'} অ্যাকাউন্টের FastAPI মোবাইল ফিড।</p></div>
        <div className="flex gap-2">{hasRole('teacher') && <TextField select size="small" label="শ্রেণি" value={classId} onChange={(e) => setClassId(e.target.value)} sx={{ minWidth: 140 }}>{classes.map((schoolClass) => <MenuItem key={schoolClass.id} value={schoolClass.id}>{schoolClass.name}</MenuItem>)}</TextField>}<Button variant="outlined" startIcon={<FaSyncAlt />} disabled={loading} onClick={() => loadDashboard()}>রিফ্রেশ</Button></div>
      </div>
      {error && <Alert severity="warning">{error}{hasRole('guardian') && !user?.student_profile_id ? ' এই guardian account-এ শিক্ষার্থী প্রোফাইল সংযুক্ত নেই।' : ''}</Alert>}
      {dashboard && (
        <div className="space-y-5">
          <Paper className="rounded-2xl border border-slate-200 p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">{dashboard.institution || 'Edu Expert'}</p>
            <h3 className="mt-1 text-xl font-bold text-slate-800">{teacher?.name || student?.name}</h3>
            <p className="text-sm text-slate-500">{teacher ? `${teacher.designation} · ${teacher.employee_code || user?.username}` : `${student?.student_code} · রোল ${student?.class_roll}`}</p>
          </Paper>
          {teacher ? <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Paper className="rounded-2xl border border-slate-200 p-5"><h3 className="mb-3 flex items-center gap-2 font-bold"><FaCalendarCheck className="text-teal-700" /> আজকের হাজিরা</h3>{dashboard.my_attendance_today ? <p className="text-sm text-slate-600">{dashboard.my_attendance_today.status} · ইন {dashboard.my_attendance_today.in_time || '—'} · আউট {dashboard.my_attendance_today.out_time || '—'}</p> : <p className="text-sm text-slate-500">আজকের হাজিরা রেকর্ড নেই।</p>}</Paper>
              <Paper className="rounded-2xl border border-slate-200 p-5"><h3 className="mb-3 font-bold">গত ৩ দিনের শ্রেণি হাজিরা</h3><div className="space-y-2">{dashboard.previous_3_days_attendance?.map((row) => <p key={row.date} className="text-sm text-slate-600">{row.date} · উপস্থিত {row.present}/{row.total} · অনুপস্থিত {row.absent}</p>) || <p className="text-sm text-slate-500">শ্রেণি নির্বাচন করে হাজিরার সারাংশ দেখুন।</p>}</div></Paper>
            </div>
          </> : <>
            <div className="grid grid-cols-2 gap-3"><div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4"><p className="text-xs text-slate-500">মোট জমা</p><p className="text-xl font-bold">৳ {dashboard.fee_summary?.total_paid || 0}</p></div><div className="rounded-xl border border-amber-100 bg-amber-50 p-4"><p className="text-xs text-slate-500">মোট বকেয়া</p><p className="text-xl font-bold">৳ {dashboard.fee_summary?.total_due || 0}</p></div></div>
            <Paper className="rounded-2xl border border-slate-200 p-5"><h3 className="font-bold text-slate-800">সর্বশেষ ফলাফল</h3>{dashboard.latest_result ? <p className="mt-2 text-sm text-slate-600">{dashboard.latest_result.exam_name} · GPA {dashboard.latest_result.gpa} · Grade {dashboard.latest_result.letter_grade} · Rank #{dashboard.latest_result.class_rank}</p> : <p className="mt-2 text-sm text-slate-500">প্রকাশিত ফলাফল নেই।</p>}</Paper>
            <Paper className="rounded-2xl border border-slate-200 p-5"><h3 className="font-bold text-slate-800">মাসিক ক্যালেন্ডার</h3><div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">{(dashboard.monthly_calendar?.days || []).map((day) => <div key={day.date} className={`rounded-lg p-2 text-xs ${day.open_day ? 'bg-slate-50' : 'bg-amber-50'}`}><span className="font-semibold">{day.date}</span> · {day.attendance_code || (day.open_day ? 'ক্লাস' : 'ছুটি')} {day.event_titles?.length ? `· ${day.event_titles.join(', ')}` : ''}</div>)}</div></Paper>
          </>}
          <Paper className="rounded-2xl border border-slate-200 p-5"><h3 className="font-bold text-slate-800">সাম্প্রতিক নোটিশ</h3><div className="mt-3 space-y-2">{dashboard.latest_notices?.map((item) => <div key={item.id} className="rounded-lg bg-slate-50 p-3 text-sm"><p className="font-semibold">{item.title}</p><p className="text-xs text-slate-500">{new Date(item.published_at).toLocaleString()}</p></div>)}{!dashboard.latest_notices?.length && <p className="text-sm text-slate-500">নতুন নোটিশ নেই।</p>}</div></Paper>
        </div>
      )}
    </div>
  );
}
