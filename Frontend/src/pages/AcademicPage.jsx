import { useEffect, useState } from 'react';
import { Button, Checkbox, MenuItem, Paper, Tab, Tabs, TextField } from '@mui/material';
import { FaArrowUp, FaBook, FaCalendarAlt, FaClock } from 'react-icons/fa';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function AcademicPage() {
  const { hasRole } = useAuth();
  const { showToast } = useToast();
  const canManage = hasRole('admin', 'principal');
  const [tab, setTab] = useState(0);
  const [years, setYears] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [routines, setRoutines] = useState([]);
  const [events, setEvents] = useState([]);
  const [exams, setExams] = useState([]);

  const nextYear = new Date().getFullYear() + 1;
  const [newYear, setNewYear] = useState({
    name: String(nextYear),
    start_date: `${nextYear}-01-01`,
    end_date: `${nextYear}-12-31`,
    is_current: false,
  });
  const [newClass, setNewClass] = useState({ name: '', numeric_level: 8 });
  const [newSubject, setNewSubject] = useState({ class_id: '', name: '', code: '', paper_group: '', paper_number: '', is_fourth_subject: false, full_marks: 100 });
  const [newRoutine, setNewRoutine] = useState({ academic_year_id: '', class_id: '', day_of_week: 'Sunday', period_no: 1, start_time: '09:00', end_time: '09:45', subject_id: '', room: 'Room-101' });
  const [newEvent, setNewEvent] = useState({ academic_year_id: '', event_date: '2026-12-25', title: '', event_code: 'H', is_open_day: false });
  const [promo, setPromo] = useState({ source_academic_year_id: '', source_class_id: '', target_academic_year_id: '', target_class_id: '', exam_id: '', promote_only_passed: false });

  const loadAll = async () => {
    try {
      const [y, c, s, r, ev, ex] = await Promise.all([
        api.get('/api/v1/academic/years'),
        api.get('/api/v1/academic/classes'),
        api.get('/api/v1/academic/subjects'),
        api.get('/api/v1/academic/routines'),
        api.get('/api/v1/academic/calendar-events'),
        api.get('/api/v1/exams'),
      ]);
      setYears(y.data);
      setClasses(c.data);
      setSubjects(s.data);
      setRoutines(r.data);
      setEvents(ev.data);
      setExams(ex.data);
      if (y.data[0]) {
        setNewRoutine((p) => ({ ...p, academic_year_id: p.academic_year_id || y.data[0].id }));
        setNewEvent((p) => ({ ...p, academic_year_id: p.academic_year_id || y.data[0].id }));
        setPromo((p) => ({ ...p, source_academic_year_id: p.source_academic_year_id || y.data[0].id, target_academic_year_id: p.target_academic_year_id || y.data[0].id }));
      }
      if (c.data[0]) {
        setNewSubject((p) => ({ ...p, class_id: p.class_id || c.data[0].id }));
        setNewRoutine((p) => ({ ...p, class_id: p.class_id || c.data[0].id }));
      }
    } catch (err) {
      showToast(err.response?.data?.detail || 'একাডেমিক তথ্য লোড করা যায়নি।', 'error');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const addClass = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/v1/academic/classes', newClass);
      showToast('নতুন শ্রেণি যোগ করা হয়েছে।');
      setNewClass({ name: '', numeric_level: 8 });
      await loadAll();
    } catch (err) {
      showToast(err.response?.data?.detail || 'শ্রেণি যোগ করা যায়নি।', 'error');
    }
  };

  const addAcademicYear = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/v1/academic/years', newYear);
      showToast('নতুন শিক্ষাবর্ষ তৈরি হয়েছে।');
      await loadAll();
    } catch (err) {
      showToast(err.response?.data?.detail || 'শিক্ষাবর্ষ তৈরি করা যায়নি।', 'error');
    }
  };

  const addSubject = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/v1/academic/subjects', {
        ...newSubject,
        class_id: Number(newSubject.class_id),
        paper_group: newSubject.paper_group || null,
        paper_number: newSubject.paper_number ? Number(newSubject.paper_number) : null,
      });
      showToast('নতুন বিষয় যোগ করা হয়েছে।');
      await loadAll();
    } catch (err) {
      showToast(err.response?.data?.detail || 'বিষয় যোগ করা যায়নি।', 'error');
    }
  };

  const addRoutine = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/v1/academic/routines', {
        ...newRoutine,
        academic_year_id: Number(newRoutine.academic_year_id),
        class_id: Number(newRoutine.class_id),
        subject_id: Number(newRoutine.subject_id),
      });
      showToast('ক্লাস রুটিন সংরক্ষিত হয়েছে।');
      await loadAll();
    } catch (err) {
      showToast(err.response?.data?.detail || 'ক্লাস রুটিন সংরক্ষণ করা যায়নি।', 'error');
    }
  };

  const addEvent = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/v1/academic/calendar-events', {
        ...newEvent,
        academic_year_id: Number(newEvent.academic_year_id),
      });
      showToast('একাডেমিক ক্যালেন্ডার ইভেন্ট যোগ হয়েছে।');
      await loadAll();
    } catch (err) {
      showToast(err.response?.data?.detail || 'ক্যালেন্ডার ইভেন্ট তৈরি করা যায়নি।', 'error');
    }
  };

  const runPromotion = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/api/v1/academic/auto-promote', {
        ...promo,
        source_academic_year_id: Number(promo.source_academic_year_id),
        source_class_id: Number(promo.source_class_id),
        target_academic_year_id: Number(promo.target_academic_year_id),
        target_class_id: Number(promo.target_class_id),
        exam_id: promo.exam_id ? Number(promo.exam_id) : null,
      });
      showToast(`অটো প্রমোশন সম্পন্ন: ${data.promoted_count} জন উত্তীর্ণ হয়েছে।`);
    } catch (err) {
      showToast(err.response?.data?.detail || 'অটো প্রমোশন সম্পন্ন করা যায়নি।', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <FaBook className="text-teal-700" /> একাডেমিক কাঠামো, রুটিন, ক্যালেন্ডার ও অটো প্রমোশন
        </h2>
      </div>

      <Paper className="rounded-2xl border border-slate-200 overflow-hidden">
        <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" scrollButtons="auto">
          <Tab label="শ্রেণি ও বিষয়সমূহ" />
          <Tab label="ক্লাস রুটিন" />
          <Tab label="একাডেমিক ক্যালেন্ডার" />
          <Tab label="অটো প্রমোশন" />
        </Tabs>

        <div className="p-5">
          {tab === 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {canManage && <form onSubmit={addAcademicYear} className="lg:col-span-2 grid grid-cols-1 md:grid-cols-5 gap-2 rounded-xl border border-teal-100 bg-teal-50/50 p-4">
                <TextField size="small" label="শিক্ষাবর্ষের নাম" value={newYear.name} onChange={(e) => setNewYear({ ...newYear, name: e.target.value })} required />
                <TextField size="small" type="date" label="শুরু" InputLabelProps={{ shrink: true }} value={newYear.start_date} onChange={(e) => setNewYear({ ...newYear, start_date: e.target.value })} />
                <TextField size="small" type="date" label="শেষ" InputLabelProps={{ shrink: true }} value={newYear.end_date} onChange={(e) => setNewYear({ ...newYear, end_date: e.target.value })} />
                <label className="flex items-center text-sm text-slate-700"><Checkbox checked={newYear.is_current} onChange={(e) => setNewYear({ ...newYear, is_current: e.target.checked })} /> বর্তমান শিক্ষাবর্ষ</label>
                <Button type="submit" variant="contained">শিক্ষাবর্ষ যোগ করুন</Button>
              </form>}
              <div className="space-y-4">
                <h3 className="font-bold text-slate-800">শ্রেণি তালিকা ও সংযোজন</h3>
                {canManage && <form onSubmit={addClass} className="flex gap-2">
                  <TextField size="small" label="শ্রেণির নাম" value={newClass.name} onChange={(e) => setNewClass({ ...newClass, name: e.target.value })} required />
                  <TextField size="small" type="number" label="লেভেল" value={newClass.numeric_level} onChange={(e) => setNewClass({ ...newClass, numeric_level: Number(e.target.value) })} sx={{ width: 100 }} />
                  <Button type="submit" variant="contained">যোগ করুন</Button>
                </form>}
                <div className="divide-y divide-slate-100 border rounded-xl">
                  {classes.map((c) => (
                    <div key={c.id} className="p-3 flex justify-between text-sm">
                      <span className="font-semibold">{c.name}</span>
                      <span className="text-xs text-slate-500">লেভেল {c.numeric_level}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-bold text-slate-800">বিষয়সমূহ (Paper I/II ও ৪র্থ বিষয়)</h3>
                {canManage && <form onSubmit={addSubject} className="grid grid-cols-2 gap-2">
                  <TextField select size="small" label="শ্রেণি" value={newSubject.class_id} onChange={(e) => setNewSubject({ ...newSubject, class_id: e.target.value })} required>
                    {classes.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
                  </TextField>
                  <TextField size="small" label="বিষয়ের নাম" value={newSubject.name} onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })} required />
                  <TextField size="small" label="কোড" value={newSubject.code} onChange={(e) => setNewSubject({ ...newSubject, code: e.target.value })} />
                  <TextField size="small" label="পেপার গ্রুপ (যেমন Bengali)" value={newSubject.paper_group} onChange={(e) => setNewSubject({ ...newSubject, paper_group: e.target.value })} />
                  <Button type="submit" variant="contained" className="col-span-2">বিষয় সংরক্ষণ করুন</Button>
                </form>}
                <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 border rounded-xl">
                  {subjects.map((s) => (
                    <div key={s.id} className="p-2.5 flex justify-between text-xs">
                      <span className="font-semibold">{s.name} ({s.code || '-'})</span>
                      <span className="text-slate-500">
                        {s.paper_group ? `${s.paper_group} P-${s.paper_number}` : s.is_fourth_subject ? '৪র্থ বিষয়' : 'আবশ্যিক'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 1 && (
            <div className="space-y-4">
              {canManage && <form onSubmit={addRoutine} className="grid grid-cols-2 md:grid-cols-6 gap-2 items-center">
                <TextField select size="small" label="শ্রেণি" value={newRoutine.class_id} onChange={(e) => setNewRoutine({ ...newRoutine, class_id: e.target.value })}>
                  {classes.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
                </TextField>
                <TextField select size="small" label="বিষয়" value={newRoutine.subject_id} onChange={(e) => setNewRoutine({ ...newRoutine, subject_id: e.target.value })} required>
                  {subjects.map((s) => <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>)}
                </TextField>
                <TextField select size="small" label="বার" value={newRoutine.day_of_week} onChange={(e) => setNewRoutine({ ...newRoutine, day_of_week: e.target.value })}>
                  {['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'].map((d) => <MenuItem key={d} value={d}>{d}</MenuItem>)}
                </TextField>
                <TextField size="small" label="শুরু" value={newRoutine.start_time} onChange={(e) => setNewRoutine({ ...newRoutine, start_time: e.target.value })} />
                <TextField size="small" label="শেষ" value={newRoutine.end_time} onChange={(e) => setNewRoutine({ ...newRoutine, end_time: e.target.value })} />
                <Button type="submit" variant="contained" startIcon={<FaClock />}>রুটিন যোগ</Button>
              </form>}
              <div className="overflow-x-auto border rounded-xl">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-100">
                    <tr>
                      <th className="p-2.5">বার</th>
                      <th className="p-2.5">পিরিয়ড</th>
                      <th className="p-2.5">সময়</th>
                      <th className="p-2.5">রুম</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {routines.map((r) => (
                      <tr key={r.id}>
                        <td className="p-2.5 font-medium">{r.day_of_week}</td>
                        <td className="p-2.5">পিরিয়ড {r.period_no}</td>
                        <td className="p-2.5">{r.start_time} - {r.end_time}</td>
                        <td className="p-2.5">{r.room}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 2 && (
            <div className="space-y-4">
              {canManage && <form onSubmit={addEvent} className="grid grid-cols-1 md:grid-cols-5 gap-2">
                <TextField size="small" type="date" label="তারিখ" InputLabelProps={{ shrink: true }} value={newEvent.event_date} onChange={(e) => setNewEvent({ ...newEvent, event_date: e.target.value })} required />
                <TextField size="small" label="শিরোনাম" value={newEvent.title} onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })} required />
                <TextField select size="small" label="ধরণ" value={newEvent.event_code} onChange={(e) => setNewEvent({ ...newEvent, event_code: e.target.value })}>
                  <MenuItem value="H">H (ছুটি)</MenuItem>
                  <MenuItem value="Ev">Ev (ইভেন্ট)</MenuItem>
                  <MenuItem value="Ex">Ex (পরীক্ষা)</MenuItem>
                </TextField>
                <Button type="submit" variant="contained" startIcon={<FaCalendarAlt />}>ইভেন্ট যোগ</Button>
              </form>}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {events.map((ev) => (
                  <div key={ev.id} className="rounded-xl border border-slate-200 p-3 bg-slate-50">
                    <span className="text-xs font-bold text-teal-700">{ev.event_date} ({ev.event_code})</span>
                    <p className="font-semibold text-sm mt-1">{ev.title}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 3 && canManage && (
            <form onSubmit={runPromotion} className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl">
              <TextField select label="বর্তমান শিক্ষাবর্ষ" value={promo.source_academic_year_id} onChange={(e) => setPromo({ ...promo, source_academic_year_id: e.target.value })} required>
                {years.map((y) => <MenuItem key={y.id} value={y.id}>{y.name}</MenuItem>)}
              </TextField>
              <TextField select label="বর্তমান শ্রেণি" value={promo.source_class_id} onChange={(e) => setPromo({ ...promo, source_class_id: e.target.value })} required>
                {classes.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
              </TextField>
              <TextField select label="লক্ষ্য শিক্ষাবর্ষ" value={promo.target_academic_year_id} onChange={(e) => setPromo({ ...promo, target_academic_year_id: e.target.value })} required>
                {years.map((y) => <MenuItem key={y.id} value={y.id}>{y.name}</MenuItem>)}
              </TextField>
              <TextField select label="পরবর্তী শ্রেণি" value={promo.target_class_id} onChange={(e) => setPromo({ ...promo, target_class_id: e.target.value })} required>
                {classes.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
              </TextField>
              <TextField select label="ভিত্তি পরীক্ষা (ঐচ্ছিক)" value={promo.exam_id} onChange={(e) => setPromo({ ...promo, exam_id: e.target.value })}>
                <MenuItem value="">সকল শিক্ষার্থী প্রমোশন</MenuItem>
                {exams.map((ex) => <MenuItem key={ex.id} value={ex.id}>{ex.name}</MenuItem>)}
              </TextField>
              <Button type="submit" variant="contained" startIcon={<FaArrowUp />}>
                অটো প্রমোশন চালু করুন
              </Button>
            </form>
          )}
        </div>
      </Paper>
    </div>
  );
}
