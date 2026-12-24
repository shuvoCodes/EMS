import { useCallback, useEffect, useState } from 'react';
import { Button, Checkbox, Chip, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, LinearProgress, MenuItem, Paper, Tab, Tabs, TextField } from '@mui/material';
import { FaEdit, FaFilePdf, FaPlus, FaSave, FaTrash } from 'react-icons/fa';
import { api, openAuthenticatedBlob } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const PARTS = [['tutorial', 'টিউটোরিয়াল'], ['written', 'লিখিত (CQ)'], ['mcq', 'MCQ'], ['practical', 'ব্যবহারিক']];
const today = () => new Date().toLocaleDateString('en-CA');
const emptySchedule = () => ({ subject_id: '', exam_date: today(), start_time: '10:00', end_time: '13:00', room: '' });

function Select({ label, value, onChange, items, ...props }) {
  return (
    <TextField select size="small" label={label} value={items.some((i) => i.id === value) ? value : ''} onChange={(e) => onChange(e.target.value)} sx={{ minWidth: 180 }} {...props}>
      {items.map((i) => <MenuItem key={i.id} value={i.id}>{i.name}</MenuItem>)}
    </TextField>
  );
}

function DataTable({ head, empty, children }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-slate-600"><tr>{head.map((h) => <th key={h} className="p-3 font-semibold">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-slate-100">
          {children.length ? children : <tr><td colSpan={head.length} className="p-8 text-center text-slate-500">{empty}</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

export default function ExamsResultsPage() {
  const { hasRole } = useAuth();
  const { showToast } = useToast();
  const isManager = hasRole('admin', 'principal');
  const canMark = hasRole('admin', 'principal', 'teacher');

  const [data, setData] = useState({ years: [], classes: [], subjects: [], students: [], exams: [] });
  const [tab, setTab] = useState(0);
  const [examId, setExamId] = useState('');
  const [classId, setClassId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [search, setSearch] = useState('');
  const [schedules, setSchedules] = useState([]);
  const [saved, setSaved] = useState({});
  const [marks, setMarks] = useState({});
  const [results, setResults] = useState([]);
  const [busy, setBusy] = useState(false);
  const [examForm, setExamForm] = useState(null);
  const [scheduleForm, setScheduleForm] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const fail = useCallback((err, fallback) => {
    const detail = err.response?.data?.detail;
    showToast(typeof detail === 'string' ? detail : fallback, 'error');
  }, [showToast]);

  const run = async (task, success, fallback) => {
    setBusy(true);
    try {
      await task();
      if (success) showToast(success);
      return true;
    } catch (err) {
      fail(err, fallback);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const loadAll = () => run(async () => {
    const urls = ['academic/years', 'academic/classes', 'academic/subjects', 'students', 'exams'];
    const [years, classes, subjects, students, exams] = (await Promise.all(urls.map((u) => api.get(`/api/v1/${u}`)))).map((r) => r.data);
    setData({ years, classes, subjects, students, exams });
    setExamId((v) => v || exams[0]?.id || '');
    setClassId((v) => v || students[0]?.class_id || classes[0]?.id || '');
  }, null, 'তথ্য লোড করা যায়নি।');

  useEffect(() => { loadAll(); }, []);

  const classStudents = data.students.filter((s) => s.class_id === classId);
  const classSubjects = data.subjects.filter((s) => s.class_id === classId);
  const subject = classSubjects.find((s) => s.id === subjectId);
  const fullMarks = Number(subject?.full_marks || 100);
  const exam = data.exams.find((e) => e.id === examId);
  const match = (s) => !search || `${s?.name} ${s?.class_roll} ${s?.student_code}`.toLowerCase().includes(search.toLowerCase());
  const visible = classStudents.filter(match);
  const studentMap = Object.fromEntries(data.students.map((s) => [s.id, s]));

  useEffect(() => {
    if (!classSubjects.some((s) => s.id === subjectId)) setSubjectId(classSubjects[0]?.id || '');
  }, [classId, data.subjects]);

  const loadSchedules = async () => {
    const res = await api.get(`/api/v1/exams/${examId}/schedules`, { params: { class_id: classId } });
    setSchedules(res.data);
  };
  const loadSaved = async () => {
    const res = await api.get(`/api/v1/exams/${examId}/marks`, { params: { class_id: classId, subject_id: subjectId } });
    setSaved(Object.fromEntries(res.data.map((m) => [m.student_id, m])));
  };
  const loadResults = async () => {
    const res = await api.get(`/api/v1/exams/${examId}/results`, { params: { class_id: classId } });
    setResults([...res.data].sort((a, b) => a.class_rank - b.class_rank));
  };

  useEffect(() => {
    setSchedules([]); setResults([]);
    if (!examId || !classId) return;
    loadSchedules().catch((e) => fail(e, 'সময়সূচি লোড করা যায়নি।'));
    loadResults().catch((e) => fail(e, 'ফলাফল লোড করা যায়নি।'));
  }, [examId, classId]);

  useEffect(() => {
    setSaved({}); setMarks({});
    if (examId && subject) loadSaved().catch((e) => fail(e, 'নম্বর লোড করা যায়নি।'));
  }, [examId, classId, subjectId]);

  const setMark = (id, key, value) => setMarks((p) => ({ ...p, [id]: { ...p[id], [key]: value } }));
  const total = (m = {}) => PARTS.reduce((sum, [k]) => sum + Number(m[k] || 0), 0);
  const invalid = (m = {}) => !m.is_absent && (total(m) > fullMarks || PARTS.some(([k]) => Number(m[k] || 0) < 0));
  // Only edited rows are sent, so untouched saved marks are never overwritten with zero.
  const edited = classStudents.filter((s) => marks[s.id] && (marks[s.id].is_absent || PARTS.some(([k]) => (marks[s.id][k] ?? '') !== '')));

  const saveMarks = () => run(async () => {
    await api.post('/api/v1/exams/marks', {
      exam_id: examId,
      subject_id: subjectId,
      entries: edited.map((s) => ({
        student_id: s.id,
        full_marks: fullMarks,
        ...Object.fromEntries(PARTS.map(([k]) => [`${k}_marks`, marks[s.id].is_absent ? 0 : Number(marks[s.id][k] || 0)])),
        is_absent: Boolean(marks[s.id].is_absent),
      })),
    });
    setMarks({});
    await loadSaved();
  }, 'নম্বর সংরক্ষিত হয়েছে।', 'নম্বর সংরক্ষণ করা যায়নি।');

  const submitExam = async (e) => {
    e.preventDefault();
    const { id, name, academic_year_id, start_date, end_date } = examForm;
    const body = { name, start_date: start_date || null, end_date: end_date || null };
    const ok = await run(async () => {
      const res = id ? await api.patch(`/api/v1/exams/${id}`, body) : await api.post('/api/v1/exams', { ...body, academic_year_id });
      await loadAll();
      setExamId(res.data.id);
    }, 'পরীক্ষা সংরক্ষিত হয়েছে।', 'পরীক্ষা সংরক্ষণ করা যায়নি।');
    if (ok) setExamForm(null);
  };

  const submitSchedule = async (e) => {
    e.preventDefault();
    const { id, subject_id, exam_date, start_time, end_time, room } = scheduleForm;
    if (end_time <= start_time) return showToast('শেষের সময় শুরুর সময়ের পরে হতে হবে।', 'error');
    const body = { subject_id, exam_date, start_time, end_time, room: room || null };
    const ok = await run(async () => {
      if (id) await api.patch(`/api/v1/exams/schedules/${id}`, body);
      else await api.post('/api/v1/exams/schedules', { ...body, exam_id: examId, class_id: classId });
      await loadSchedules();
    }, 'সময়সূচি সংরক্ষিত হয়েছে।', 'সময়সূচি সংরক্ষণ করা যায়নি।');
    if (ok) setScheduleForm(null);
  };

  const askDelete = (row) => setConfirm({
    text: 'এই সময়সূচিটি মুছে ফেলবেন?',
    action: () => run(async () => { await api.delete(`/api/v1/exams/schedules/${row.id}`); await loadSchedules(); }, 'সময়সূচি মুছে ফেলা হয়েছে।', 'মুছে ফেলা যায়নি।'),
  });
  const askPublish = (publish) => setConfirm({
    text: publish ? 'এই শ্রেণির ফলাফল প্রকাশ করবেন?' : 'এই শ্রেণির প্রকাশিত ফলাফল প্রত্যাহার করবেন?',
    action: () => run(async () => {
      await api.post(`/api/v1/exams/${examId}/${publish ? 'publish' : 'unpublish'}`, null, { params: { class_id: classId } });
      await loadResults();
    }, publish ? 'ফলাফল প্রকাশিত হয়েছে।' : 'ফলাফল প্রত্যাহার করা হয়েছে।', 'কাজটি সম্পন্ন করা যায়নি।'),
  });

  const pdf = (path, name, label) => (
    <Button size="small" variant="outlined" startIcon={<FaFilePdf />} disabled={!examId || !classId} onClick={() => openAuthenticatedBlob(`/api/v1/documents/exams/${examId}/${path}/pdf`, name).catch?.((e) => fail(e, 'ফাইল ডাউনলোড করা যায়নি।'))}>{label}</Button>
  );

  const passed = results.filter((r) => r.is_passed).length;
  const stats = [
    ['শিক্ষার্থী', classStudents.length],
    ['নির্ধারিত বিষয়', `${schedules.length} / ${classSubjects.length}`],
    ['পাসের হার', results.length ? `${Math.round((passed / results.length) * 100)}%` : '—'],
    ['সর্বোচ্চ GPA', results.length ? Math.max(...results.map((r) => Number(r.gpa))).toFixed(2) : '—'],
  ];
  const field = (form, setForm, key, label, type = 'text', required = true) => (
    <TextField size="small" type={type} label={label} required={required} InputLabelProps={type === 'text' ? undefined : { shrink: true }} value={form[key] || ''} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">পরীক্ষা ও ফলাফল</h2>
          <p className="text-sm text-slate-500">সময়সূচি, নম্বর এন্ট্রি, ফলাফল প্রকাশ ও রিপোর্ট</p>
        </div>
        {isManager && <Button variant="contained" startIcon={<FaPlus />} onClick={() => setExamForm({ name: '', academic_year_id: data.years[0]?.id || '' })}>নতুন পরীক্ষা</Button>}
      </div>

      <Paper variant="outlined" className="flex flex-wrap items-center gap-3 p-4">
        <Select label="পরীক্ষা" value={examId} onChange={setExamId} items={data.exams} />
        {isManager && exam && <IconButton aria-label="পরীক্ষা সম্পাদনা" onClick={() => setExamForm({ ...exam })}><FaEdit size={16} /></IconButton>}
        <Select label="শ্রেণি" value={classId} onChange={setClassId} items={data.classes} />
        <TextField size="small" label="নাম, রোল বা আইডি খুঁজুন" value={search} onChange={(e) => setSearch(e.target.value)} />
      </Paper>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map(([label, value]) => (
          <Paper key={label} variant="outlined" className="p-4">
            <div className="text-sm text-slate-500">{label}</div>
            <div className="text-2xl font-bold text-teal-800">{value}</div>
          </Paper>
        ))}
      </div>

      <Paper variant="outlined">
        {busy && <LinearProgress />}
        <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable">
          <Tab label="সময়সূচি ও এডমিট" />
          <Tab label="নম্বর এন্ট্রি" />
          <Tab label="ফলাফল" />
        </Tabs>
        <div className="space-y-4 p-4">
          {tab === 0 && (
            <>
              <div className="flex flex-wrap gap-2">
                {isManager && <Button size="small" variant="contained" startIcon={<FaPlus />} disabled={!examId || !classId} onClick={() => setScheduleForm(emptySchedule())}>সময়সূচি যোগ</Button>}
                {pdf(`seat-plan/${classId}`, 'seat_plan.pdf', 'সিট প্ল্যান')}
                {pdf(`admit-card/class/${classId}`, 'admit_cards.pdf', 'সব এডমিট কার্ড')}
              </div>
              <DataTable head={['তারিখ', 'বিষয়', 'সময়', 'কক্ষ', '']} empty="এখনো কোনো সময়সূচি যোগ করা হয়নি।">
                {[...schedules].sort((a, b) => a.exam_date.localeCompare(b.exam_date)).map((r) => (
                  <tr key={r.id}>
                    <td className="p-3">{r.exam_date}</td>
                    <td className="p-3 font-semibold">{data.subjects.find((s) => s.id === r.subject_id)?.name || r.subject_id}</td>
                    <td className="p-3">{r.start_time} – {r.end_time}</td>
                    <td className="p-3">{r.room || '—'}</td>
                    <td className="p-3 text-right whitespace-nowrap">
                      {isManager && <>
                        <IconButton size="small" aria-label="সম্পাদনা" onClick={() => setScheduleForm({ ...r })}><FaEdit /></IconButton>
                        <IconButton size="small" color="error" aria-label="মুছুন" onClick={() => askDelete(r)}><FaTrash /></IconButton>
                      </>}
                    </td>
                  </tr>
                ))}
              </DataTable>
              <DataTable head={['রোল', 'শিক্ষার্থী', 'এডমিট কার্ড']} empty="কোনো শিক্ষার্থী পাওয়া যায়নি।">
                {visible.map((s) => (
                  <tr key={s.id}>
                    <td className="p-3">{s.class_roll}</td>
                    <td className="p-3">{s.name} <span className="text-slate-500">({s.student_code})</span></td>
                    <td className="p-3">{pdf(`admit-card/${s.id}`, `admit_${s.student_code}.pdf`, 'ডাউনলোড')}</td>
                  </tr>
                ))}
              </DataTable>
            </>
          )}

          {tab === 1 && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Select label="বিষয়" value={subjectId} onChange={setSubjectId} items={classSubjects} disabled={edited.length > 0} helperText={`পূর্ণমান ${fullMarks}`} />
                <div className="flex gap-2">
                  {canMark && <Button variant="outlined" disabled={!examId || !subject} onClick={() => openAuthenticatedBlob(`/api/v1/exams/${examId}/mark-list?subject_id=${subjectId}&download_csv=true`, 'marks.csv')}>CSV ডাউনলোড</Button>}
                  <Button variant="contained" startIcon={<FaSave />} onClick={saveMarks} disabled={!canMark || busy || !examId || !subject || !edited.length || edited.some((s) => invalid(marks[s.id]))}>সংরক্ষণ ({edited.length})</Button>
                </div>
              </div>
              <DataTable head={['রোল', 'শিক্ষার্থী', ...PARTS.map((p) => p[1]), 'অনুপস্থিত', 'নতুন মোট', 'সংরক্ষিত']} empty="কোনো শিক্ষার্থী পাওয়া যায়নি।">
                {visible.map((s) => {
                  const m = marks[s.id] || {};
                  return (
                    <tr key={s.id}>
                      <td className="p-3">{s.class_roll}</td>
                      <td className="p-3 font-semibold">{s.name}</td>
                      {PARTS.map(([k, label]) => (
                        <td key={k} className="p-2"><TextField size="small" type="number" sx={{ width: 84 }} inputProps={{ min: 0, max: fullMarks, 'aria-label': label }} disabled={!canMark || m.is_absent} error={invalid(m)} value={m[k] ?? ''} onChange={(e) => setMark(s.id, k, e.target.value)} /></td>
                      ))}
                      <td className="p-2"><Checkbox disabled={!canMark} checked={Boolean(m.is_absent)} onChange={(e) => setMark(s.id, 'is_absent', e.target.checked)} /></td>
                      <td className="p-3">{marks[s.id] && !m.is_absent ? total(m) : '—'}</td>
                      <td className="p-3 font-bold">{saved[s.id] ? (saved[s.id].is_absent ? 'অনুপস্থিত' : saved[s.id].total_obtained) : '—'}</td>
                    </tr>
                  );
                })}
              </DataTable>
              <p className="text-sm text-slate-500">কোনো সারি পরিবর্তন করলে সব অংশের নম্বর আবার লিখুন; ফাঁকা ঘর ০ হিসেবে সংরক্ষিত হবে।</p>
            </>
          )}

          {tab === 2 && (
            <>
              <div className="flex flex-wrap gap-2">
                {isManager && <>
                  <Button size="small" variant="contained" disabled={!examId || !classId || busy} onClick={() => askPublish(true)}>ফলাফল প্রকাশ</Button>
                  <Button size="small" color="warning" disabled={!results.length || busy} onClick={() => askPublish(false)}>প্রত্যাহার</Button>
                </>}
                {pdf(`tabulation-sheet/${classId}`, 'tabulation.pdf', 'টেব্যুলেশন শিট')}
                {pdf(`report-card/class/${classId}`, 'marksheets.pdf', 'সব মার্কশিট')}
              </div>
              <DataTable head={['মেধাক্রম', 'শিক্ষার্থী', 'নম্বর', 'শতকরা', 'GPA', 'গ্রেড', 'অবস্থা', 'মার্কশিট']} empty="এই শ্রেণির ফলাফল এখনো প্রকাশিত হয়নি।">
                {results.filter((r) => match(studentMap[r.student_id])).map((r) => (
                  <tr key={r.id}>
                    <td className="p-3 font-bold text-teal-800">{r.class_rank}</td>
                    <td className="p-3 font-semibold">{studentMap[r.student_id]?.name || r.student_id}</td>
                    <td className="p-3">{r.obtained_total_marks} / {r.total_exam_marks}</td>
                    <td className="p-3">{r.percentage}%</td>
                    <td className="p-3">{r.gpa}</td>
                    <td className="p-3">{r.letter_grade}</td>
                    <td className="p-3"><Chip size="small" color={r.is_passed ? 'success' : 'error'} label={r.is_passed ? 'উত্তীর্ণ' : 'অনুত্তীর্ণ'} /></td>
                    <td className="p-3">{pdf(`report-card/${r.student_id}`, `marksheet_${r.student_id}.pdf`, 'PDF')}</td>
                  </tr>
                ))}
              </DataTable>
            </>
          )}
        </div>
      </Paper>

      <Dialog open={Boolean(examForm)} onClose={() => setExamForm(null)} fullWidth maxWidth="xs">
        {examForm && (
          <form onSubmit={submitExam}>
            <DialogTitle>{examForm.id ? 'পরীক্ষা সম্পাদনা' : 'নতুন পরীক্ষা'}</DialogTitle>
            <DialogContent><div className="grid gap-3 pt-2">
              {!examForm.id && <Select label="শিক্ষাবর্ষ" value={examForm.academic_year_id} items={data.years} onChange={(v) => setExamForm({ ...examForm, academic_year_id: v })} required />}
              {field(examForm, setExamForm, 'name', 'পরীক্ষার নাম')}
              {field(examForm, setExamForm, 'start_date', 'শুরুর তারিখ', 'date', false)}
              {field(examForm, setExamForm, 'end_date', 'শেষের তারিখ', 'date', false)}
            </div></DialogContent>
            <DialogActions><Button onClick={() => setExamForm(null)}>বাতিল</Button><Button type="submit" variant="contained" disabled={busy}>সংরক্ষণ</Button></DialogActions>
          </form>
        )}
      </Dialog>

      <Dialog open={Boolean(scheduleForm)} onClose={() => setScheduleForm(null)} fullWidth maxWidth="xs">
        {scheduleForm && (
          <form onSubmit={submitSchedule}>
            <DialogTitle>পরীক্ষার সময়সূচি</DialogTitle>
            <DialogContent><div className="grid gap-3 pt-2">
              <Select label="বিষয়" value={scheduleForm.subject_id} items={classSubjects} onChange={(v) => setScheduleForm({ ...scheduleForm, subject_id: v })} required />
              {field(scheduleForm, setScheduleForm, 'exam_date', 'তারিখ', 'date')}
              {field(scheduleForm, setScheduleForm, 'start_time', 'শুরু', 'time')}
              {field(scheduleForm, setScheduleForm, 'end_time', 'শেষ', 'time')}
              {field(scheduleForm, setScheduleForm, 'room', 'কক্ষ', 'text', false)}
            </div></DialogContent>
            <DialogActions><Button onClick={() => setScheduleForm(null)}>বাতিল</Button><Button type="submit" variant="contained" disabled={busy || !scheduleForm.subject_id}>সংরক্ষণ</Button></DialogActions>
          </form>
        )}
      </Dialog>

      <Dialog open={Boolean(confirm)} onClose={() => setConfirm(null)}>
        <DialogTitle>{confirm?.text}</DialogTitle>
        <DialogActions>
          <Button onClick={() => setConfirm(null)}>বাতিল</Button>
          <Button variant="contained" onClick={() => { confirm.action(); setConfirm(null); }}>নিশ্চিত করুন</Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}