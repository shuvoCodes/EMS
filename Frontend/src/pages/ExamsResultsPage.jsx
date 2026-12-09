import { useEffect, useState } from 'react';
import { Button, MenuItem, Paper, Tab, Tabs, TextField } from '@mui/material';
import { FaAward, FaFilePdf, FaPrint, FaSave } from 'react-icons/fa';
import { api, openAuthenticatedBlob } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function ExamsResultsPage() {
  const { hasRole } = useAuth();
  const { showToast } = useToast();
  const [tab, setTab] = useState(0);
  const [years, setYears] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [exams, setExams] = useState([]);

  const [newExam, setNewExam] = useState({ academic_year_id: '', name: '' });
  const [selectedExam, setSelectedExam] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [marksMap, setMarksMap] = useState({});
  const [results, setResults] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [scheduleForm, setScheduleForm] = useState({ exam_date: new Date().toISOString().slice(0, 10), start_time: '10:00', end_time: '13:00', room: '' });

  const loadAll = async () => {
    const [yrRes, clsRes, subRes, stRes, exRes] = await Promise.all([
      api.get('/api/v1/academic/years'),
      api.get('/api/v1/academic/classes'),
      api.get('/api/v1/academic/subjects'),
      api.get('/api/v1/students'),
      api.get('/api/v1/exams'),
    ]);
    setYears(yrRes.data);
    setClasses(clsRes.data);
    setSubjects(subRes.data);
    setStudents(stRes.data);
    setExams(exRes.data);

    if (yrRes.data[0]) setNewExam((e) => ({ ...e, academic_year_id: e.academic_year_id || yrRes.data[0].id }));
    if (exRes.data[0]) setSelectedExam((prev) => prev || exRes.data[0].id);
    const defCls = stRes.data[0]?.class_id || clsRes.data[0]?.id || '';
    setSelectedClass((prev) => prev || defCls);
    if (subRes.data[0]) setSelectedSubject((prev) => prev || subRes.data[0].id);
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    if (!selectedExam) {
      setSchedules([]);
      return;
    }
    api.get(`/api/v1/exams/${selectedExam}/schedules`, {
      params: selectedClass ? { class_id: Number(selectedClass) } : {},
    })
      .then(({ data }) => setSchedules(data))
      .catch((err) => showToast(err.response?.data?.detail || 'পরীক্ষার সময়সূচি লোড করা যায়নি।', 'error'));
  }, [selectedExam, selectedClass]);

  const createExam = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/v1/exams', { ...newExam, academic_year_id: Number(newExam.academic_year_id) });
      showToast('নতুন পরীক্ষা তৈরি হয়েছে।');
      setNewExam((x) => ({ ...x, name: '' }));
      await loadAll();
    } catch (err) {
      showToast(err.response?.data?.detail || 'পরীক্ষা তৈরি করা যায়নি।', 'error');
    }
  };

  const classStudents = students.filter((s) => !selectedClass || s.class_id === Number(selectedClass));
  const classSubjects = subjects.filter((subject) => !selectedClass || subject.class_id === Number(selectedClass));

  const createSchedule = async (event) => {
    event.preventDefault();
    try {
      await api.post('/api/v1/exams/schedules', {
        exam_id: Number(selectedExam),
        class_id: Number(selectedClass),
        subject_id: Number(selectedSubject),
        ...scheduleForm,
        room: scheduleForm.room || null,
      });
      showToast('পরীক্ষার সময়সূচি সংরক্ষিত হয়েছে।');
      const { data } = await api.get(`/api/v1/exams/${selectedExam}/schedules`, { params: { class_id: Number(selectedClass) } });
      setSchedules(data);
    } catch (err) {
      showToast(err.response?.data?.detail || 'পরীক্ষার সময়সূচি সংরক্ষণ করা যায়নি।', 'error');
    }
  };

  const saveMarks = async () => {
    if (!selectedExam || !selectedSubject) return;
    await api.post('/api/v1/exams/marks', {
      exam_id: Number(selectedExam),
      subject_id: Number(selectedSubject),
      entries: classStudents.map((st) => ({
        student_id: st.id,
        full_marks: 100,
        tutorial_marks: Number(marksMap[st.id]?.tutorial || 0),
        written_marks: Number(marksMap[st.id]?.written || 0),
        mcq_marks: Number(marksMap[st.id]?.mcq || 0),
        practical_marks: Number(marksMap[st.id]?.practical || 0),
        is_absent: Boolean(marksMap[st.id]?.is_absent),
      })),
    });
    showToast('বিষয়ভিত্তিক নম্বর সংরক্ষিত হয়েছে।');
  };

  const publishResults = async () => {
    if (!selectedExam || !selectedClass) return;
    const { data } = await api.post(`/api/v1/exams/${selectedExam}/publish?class_id=${selectedClass}`);
    setResults(data);
    showToast('ফলাফল ও GPA/মেধাক্রম সফলভাবে প্রকাশিত হয়েছে!');
  };

  const fetchResults = async () => {
    if (!selectedExam) return;
    const { data } = await api.get(`/api/v1/exams/${selectedExam}/results`);
    setResults(data);
  };

  const studentMap = Object.fromEntries(students.map((s) => [s.id, s]));

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
        <FaAward className="text-teal-700" /> পরীক্ষা, মার্কস এন্ট্রি, রেজাল্ট ও প্রিন্টেবল রিপোর্ট
      </h2>

      <Paper className="rounded-2xl border border-slate-200 overflow-hidden">
        <Tabs value={tab} onChange={(_, v) => setTab(v)}>
          <Tab label="পরীক্ষা সেটআপ ও এডমিট/সিট প্ল্যান" />
          <Tab label="নম্বর এন্ট্রি ও মার্ক লিস্ট" />
          <Tab label="ফলাফল প্রকাশ, মার্কশিট ও টেব্যুলেশন" />
        </Tabs>

        <div className="p-5">
          {tab === 0 && (
            <div className="space-y-5">
              {hasRole('admin', 'principal') && (
                <form onSubmit={createExam} className="flex flex-wrap gap-3 items-center">
                  <TextField select size="small" label="শিক্ষাবর্ষ" value={newExam.academic_year_id} onChange={(e) => setNewExam({ ...newExam, academic_year_id: e.target.value })} sx={{ minWidth: 130 }}>
                    {years.map((y) => <MenuItem key={y.id} value={y.id}>{y.name}</MenuItem>)}
                  </TextField>
                  <TextField size="small" label="পরীক্ষার নাম (যেমন: বার্ষিক পরীক্ষা ২০২৬)" value={newExam.name} onChange={(e) => setNewExam({ ...newExam, name: e.target.value })} required sx={{ minWidth: 280 }} />
                  <Button type="submit" variant="contained">পরীক্ষা তৈরি করুন</Button>
                </form>
              )}

              <div className="flex flex-wrap gap-3 items-center">
                <TextField select size="small" label="পরীক্ষা" value={selectedExam} onChange={(e) => setSelectedExam(e.target.value)} sx={{ minWidth: 200 }}>
                  {exams.map((ex) => <MenuItem key={ex.id} value={ex.id}>{ex.name}</MenuItem>)}
                </TextField>
                <TextField select size="small" label="শ্রেণি" value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)} sx={{ minWidth: 160 }}>
                  {classes.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
                </TextField>
                {selectedExam && selectedClass && (
                  <Button
                    variant="outlined"
                    startIcon={<FaPrint />}
                    onClick={() => openAuthenticatedBlob(`/api/v1/documents/exams/${selectedExam}/seat-plan/${selectedClass}/pdf`, 'seat_plan.pdf')}
                  >
                    ৪-আপ সিট প্ল্যান টোকেন PDF
                  </Button>
                )}
              </div>

              {hasRole('admin', 'principal') && (
                <form onSubmit={createSchedule} className="grid grid-cols-1 gap-2 rounded-xl border border-teal-100 bg-teal-50/50 p-4 md:grid-cols-6">
                  <TextField select size="small" label="বিষয়" value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)} required>
                    {classSubjects.map((subject) => <MenuItem key={subject.id} value={subject.id}>{subject.name}</MenuItem>)}
                  </TextField>
                  <TextField size="small" type="date" label="পরীক্ষার তারিখ" InputLabelProps={{ shrink: true }} value={scheduleForm.exam_date} onChange={(e) => setScheduleForm({ ...scheduleForm, exam_date: e.target.value })} required />
                  <TextField size="small" label="শুরু" value={scheduleForm.start_time} onChange={(e) => setScheduleForm({ ...scheduleForm, start_time: e.target.value })} required />
                  <TextField size="small" label="শেষ" value={scheduleForm.end_time} onChange={(e) => setScheduleForm({ ...scheduleForm, end_time: e.target.value })} required />
                  <TextField size="small" label="কক্ষ" value={scheduleForm.room} onChange={(e) => setScheduleForm({ ...scheduleForm, room: e.target.value })} />
                  <Button type="submit" variant="contained" disabled={!selectedExam || !selectedClass}>সময়সূচি যোগ</Button>
                </form>
              )}
              {schedules.length > 0 && <div className="overflow-x-auto rounded-xl border border-slate-200"><table className="w-full text-left text-sm"><thead className="bg-slate-100"><tr><th className="p-3">তারিখ</th><th className="p-3">বিষয়</th><th className="p-3">সময়</th><th className="p-3">কক্ষ</th></tr></thead><tbody className="divide-y">{schedules.map((schedule) => <tr key={schedule.id}><td className="p-3">{schedule.exam_date}</td><td className="p-3">{subjects.find((subject) => subject.id === schedule.subject_id)?.name || schedule.subject_id}</td><td className="p-3">{schedule.start_time} – {schedule.end_time}</td><td className="p-3">{schedule.room || '—'}</td></tr>)}</tbody></table></div>}

              <div className="overflow-x-auto border rounded-xl">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-100">
                    <tr>
                      <th className="p-3">রোল</th>
                      <th className="p-3">শিক্ষার্থী</th>
                      <th className="p-3">এডমিট কার্ড PDF</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {classStudents.map((st) => (
                      <tr key={st.id}>
                        <td className="p-3">{st.class_roll}</td>
                        <td className="p-3 font-semibold">{st.name} ({st.student_code})</td>
                        <td className="p-3">
                          {selectedExam && (
                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<FaFilePdf />}
                              onClick={() => openAuthenticatedBlob(`/api/v1/documents/exams/${selectedExam}/admit-card/${st.id}/pdf`, `admit_${st.student_code}.pdf`)}
                            >
                              এডমিট কার্ড ডাউনলোড
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 1 && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-3 items-center justify-between">
                <div className="flex flex-wrap gap-3">
                  <TextField select size="small" label="পরীক্ষা" value={selectedExam} onChange={(e) => setSelectedExam(e.target.value)} sx={{ minWidth: 200 }}>
                    {exams.map((ex) => <MenuItem key={ex.id} value={ex.id}>{ex.name}</MenuItem>)}
                  </TextField>
                  <TextField select size="small" label="বিষয়" value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)} sx={{ minWidth: 200 }}>
                    {subjects.map((s) => <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>)}
                  </TextField>
                </div>
                <div className="flex gap-2">
                  {selectedExam && selectedSubject && (
                    <Button
                      variant="outlined"
                      onClick={() => openAuthenticatedBlob(`/api/v1/exams/${selectedExam}/mark-list?subject_id=${selectedSubject}&download_csv=true`, 'marks.csv')}
                    >
                      CSV ডাউনলোড
                    </Button>
                  )}
                  <Button variant="contained" startIcon={<FaSave />} onClick={saveMarks}>নম্বর সংরক্ষণ</Button>
                </div>
              </div>

              <div className="overflow-x-auto border rounded-xl">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-100">
                    <tr>
                      <th className="p-3">রোল</th>
                      <th className="p-3">শিক্ষার্থীর নাম</th>
                      <th className="p-3">টিউটোরিয়াল</th>
                      <th className="p-3">লিখিত (CQ)</th>
                      <th className="p-3">এমসিকিউ (MCQ)</th>
                      <th className="p-3">ব্যবহারিক</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {classStudents.map((st) => (
                      <tr key={st.id}>
                        <td className="p-3">{st.class_roll}</td>
                        <td className="p-3 font-semibold">{st.name}</td>
                        {['tutorial', 'written', 'mcq', 'practical'].map((field) => (
                          <td key={field} className="p-2">
                            <TextField
                              size="small"
                              type="number"
                              sx={{ width: 90 }}
                              value={marksMap[st.id]?.[field] ?? ''}
                              onChange={(e) =>
                                setMarksMap((p) => ({
                                  ...p,
                                  [st.id]: { ...p[st.id], [field]: e.target.value },
                                }))
                              }
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 2 && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-3 items-center">
                <TextField select size="small" label="পরীক্ষা" value={selectedExam} onChange={(e) => setSelectedExam(e.target.value)} sx={{ minWidth: 200 }}>
                  {exams.map((ex) => <MenuItem key={ex.id} value={ex.id}>{ex.name}</MenuItem>)}
                </TextField>
                <TextField select size="small" label="শ্রেণি" value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)} sx={{ minWidth: 160 }}>
                  {classes.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
                </TextField>
                {hasRole('admin', 'principal') && (
                  <Button variant="contained" onClick={publishResults}>ফলাফল প্রকাশ ও GPA হিসাব</Button>
                )}
                <Button variant="outlined" onClick={fetchResults}>প্রকাশিত তালিকা দেখুন</Button>
                {selectedExam && selectedClass && (
                  <Button
                    variant="outlined"
                    startIcon={<FaFilePdf />}
                    onClick={() => openAuthenticatedBlob(`/api/v1/documents/exams/${selectedExam}/tabulation-sheet/${selectedClass}/pdf`, 'tabulation.pdf')}
                  >
                    টেব্যুলেশন শিট PDF
                  </Button>
                )}
              </div>

              <div className="overflow-x-auto border rounded-xl">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-100">
                    <tr>
                      <th className="p-3">মেধাক্রম</th>
                      <th className="p-3">শিক্ষার্থী</th>
                      <th className="p-3">মোট প্রাপ্ত নম্বর</th>
                      <th className="p-3">শতকরা (%)</th>
                      <th className="p-3">GPA</th>
                      <th className="p-3">গ্রেড</th>
                      <th className="p-3">মার্কশিট PDF</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {results.map((r) => (
                      <tr key={r.id}>
                        <td className="p-3 font-bold text-teal-700">#{r.class_rank}</td>
                        <td className="p-3 font-semibold">{studentMap[r.student_id]?.name || r.student_id}</td>
                        <td className="p-3">{r.obtained_total_marks} / {r.total_exam_marks}</td>
                        <td className="p-3">{r.percentage}%</td>
                        <td className="p-3 font-bold">{r.gpa}</td>
                        <td className="p-3 font-bold">{r.letter_grade}</td>
                        <td className="p-3">
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<FaFilePdf />}
                            onClick={() => openAuthenticatedBlob(`/api/v1/documents/exams/${r.exam_id}/report-card/${r.student_id}/pdf`, `marksheet_${r.student_id}.pdf`)}
                          >
                            মার্কশিট PDF
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </Paper>
    </div>
  );
}
