import { useEffect, useState } from 'react';
import { Button, Checkbox, Chip, MenuItem, Paper, Tab, Tabs, TextField } from '@mui/material';
import { FaCalendarCheck, FaCheck, FaClock, FaSignInAlt, FaSignOutAlt, FaTimes } from 'react-icons/fa';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const today = new Date().toISOString().slice(0, 10);

export default function AttendanceLeavePage() {
  const { hasRole } = useAuth();
  const { showToast } = useToast();
  const [tab, setTab] = useState(0);
  const [years, setYears] = useState([]);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [attDate, setAttDate] = useState(today);
  const [selectedClass, setSelectedClass] = useState('');
  const [attState, setAttState] = useState({});
  const [prev3Days, setPrev3Days] = useState([]);
  const [attendanceMatrix, setAttendanceMatrix] = useState([]);
  const [reportRange, setReportRange] = useState({ start_date: today.slice(0, 8) + '01', end_date: today });

  const [empDash, setEmpDash] = useState(null);
  const [selectedEmpId, setSelectedEmpId] = useState('');
  const [leaves, setLeaves] = useState([]);
  const [leaveForm, setLeaveForm] = useState({ employee_id: '', leave_type: 'Casual Leave (CL)', leave_from: today, leave_to: today, reason: '' });

  const loadBase = async () => {
    const [yrRes, clsRes, stRes, empRes, lvRes] = await Promise.all([
      api.get('/api/v1/academic/years'),
      api.get('/api/v1/academic/classes'),
      api.get('/api/v1/students'),
      api.get('/api/v1/hr/employees'),
      api.get('/api/v1/leaves'),
    ]);
    setYears(yrRes.data);
    setClasses(clsRes.data);
    setStudents(stRes.data);
    setEmployees(empRes.data);
    setLeaves(lvRes.data);

    const defaultCls = stRes.data[0]?.class_id || clsRes.data[0]?.id || '';
    setSelectedClass(defaultCls);
    if (empRes.data[0]) {
      setSelectedEmpId(empRes.data[0].id);
      setLeaveForm((f) => ({ ...f, employee_id: empRes.data[0].id }));
    }
    const initAtt = {};
    stRes.data.forEach((s) => {
      initAtt[s.id] = { status: 'Present', is_late: false };
    });
    setAttState(initAtt);

    const dash = await api.get('/api/v1/attendance/employees/daily-dashboard');
    setEmpDash(dash.data);
    if (defaultCls) {
      const p3 = await api.get(`/api/v1/attendance/students/previous-3-days?class_id=${defaultCls}`);
      setPrev3Days(p3.data);
    }
  };

  useEffect(() => {
    loadBase();
  }, []);

  const classStudents = students.filter((s) => !selectedClass || s.class_id === Number(selectedClass));

  const submitStudentAttendance = async () => {
    if (!years[0] || !selectedClass) return;
    await api.post('/api/v1/attendance/students/mark', {
      academic_year_id: years[0].id,
      class_id: Number(selectedClass),
      attendance_date: attDate,
      records: classStudents.map((s) => ({
        student_id: s.id,
        status: attState[s.id]?.status || 'Present',
        is_late: Boolean(attState[s.id]?.is_late),
      })),
    });
    showToast('শিক্ষার্থী উপস্থিতি সংরক্ষিত হয়েছে।');
    const p3 = await api.get(`/api/v1/attendance/students/previous-3-days?class_id=${selectedClass}`);
    setPrev3Days(p3.data);
  };

  const loadAttendanceMatrix = async () => {
    if (!selectedClass) return;
    try {
      const { data } = await api.get('/api/v1/attendance/students/matrix', {
        params: { class_id: Number(selectedClass), ...reportRange },
      });
      setAttendanceMatrix(data);
    } catch (err) {
      showToast(err.response?.data?.detail || 'উপস্থিতি রিপোর্ট লোড করা যায়নি।', 'error');
    }
  };

  const handlePunch = async (type) => {
    try {
      await api.post(`/api/v1/attendance/employees/${type}`, { employee_id: Number(selectedEmpId) });
      showToast(type === 'punch-in' ? 'ইন-টাইম পাঞ্চ সম্পন্ন হয়েছে!' : 'আউট-টাইম পাঞ্চ সম্পন্ন হয়েছে!');
      const dash = await api.get('/api/v1/attendance/employees/daily-dashboard');
      setEmpDash(dash.data);
    } catch (err) {
      showToast(err.response?.data?.detail || 'পাঞ্চ ব্যর্থ হয়েছে', 'error');
    }
  };

  const submitLeave = async (e) => {
    e.preventDefault();
    await api.post('/api/v1/leaves', { ...leaveForm, employee_id: Number(leaveForm.employee_id) });
    showToast('ছুটির আবেদন জমা হয়েছে।');
    setLeaveForm((f) => ({ ...f, reason: '' }));
    loadBase();
  };

  const reviewLeave = async (id, status) => {
    await api.post(`/api/v1/leaves/${id}/review`, { status });
    showToast(status === 'approved' ? 'ছুটি অনুমোদিত হয়েছে।' : 'ছুটি বাতিল হয়েছে।');
    loadBase();
  };

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
        <FaCalendarCheck className="text-teal-700" /> উপস্থিতি ও লিভ ম্যানেজমেন্ট
      </h2>

      <Paper className="rounded-2xl border border-slate-200 overflow-hidden">
        <Tabs value={tab} onChange={(_, v) => setTab(v)}>
          <Tab label="শিক্ষার্থী উপস্থিতি" />
          <Tab label="কর্মচারী হাজিরা ও সেলফ পাঞ্চ" />
          <Tab label="লিভ (ছুটি) অনুমোদন" />
        </Tabs>

        <div className="p-5">
          {tab === 0 && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-3 items-center justify-between">
                <div className="flex flex-wrap gap-3">
                  <TextField select size="small" label="শ্রেণি" value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)} sx={{ minWidth: 160 }}>
                    {classes.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
                  </TextField>
                  <TextField size="small" type="date" label="তারিখ" InputLabelProps={{ shrink: true }} value={attDate} onChange={(e) => setAttDate(e.target.value)} />
                </div>
                <Button variant="contained" onClick={submitStudentAttendance}>হাজিরা সংরক্ষণ করুন</Button>
              </div>

              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 p-3">
                <span className="mr-1 text-sm font-semibold text-slate-700">উপস্থিতি রিপোর্ট</span>
                <TextField size="small" type="date" label="শুরু" InputLabelProps={{ shrink: true }} value={reportRange.start_date} onChange={(e) => setReportRange({ ...reportRange, start_date: e.target.value })} />
                <TextField size="small" type="date" label="শেষ" InputLabelProps={{ shrink: true }} value={reportRange.end_date} onChange={(e) => setReportRange({ ...reportRange, end_date: e.target.value })} />
                <Button variant="outlined" onClick={loadAttendanceMatrix}>রিপোর্ট দেখুন</Button>
              </div>
              {attendanceMatrix.length > 0 && <div className="overflow-x-auto rounded-xl border border-slate-200"><table className="w-full text-left text-sm"><thead className="bg-slate-100"><tr><th className="p-3">রোল</th><th className="p-3">শিক্ষার্থী</th><th className="p-3">মোট ক্লাস</th><th className="p-3">উপস্থিত</th><th className="p-3">অনুপস্থিত</th><th className="p-3">বিলম্ব</th></tr></thead><tbody className="divide-y">{attendanceMatrix.map((row) => <tr key={row.student_id}><td className="p-3">{row.class_roll}</td><td className="p-3">{row.name}</td><td className="p-3">{row.total_class_days}</td><td className="p-3 text-emerald-700">{row.present_days}</td><td className="p-3 text-rose-700">{row.absent_days}</td><td className="p-3">{row.late_days}</td></tr>)}</tbody></table></div>}

              {/* Previous 3 Days Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {prev3Days.map((d) => (
                  <div key={d.date} className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs">
                    <p className="font-bold text-slate-700">তারিখ: {d.date}</p>
                    <p className="mt-1 text-slate-600">
                      মোট: {d.total} | উপস্থিত: <span className="text-emerald-700 font-bold">{d.present}</span> | অনুপস্থিত: <span className="text-rose-600 font-bold">{d.absent}</span> | বিলম্ব: {d.late}
                    </p>
                  </div>
                ))}
              </div>

              <div className="overflow-x-auto border rounded-xl">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-100">
                    <tr>
                      <th className="p-3">রোল</th>
                      <th className="p-3">শিক্ষার্থীর নাম</th>
                      <th className="p-3">উপস্থিত / অনুপস্থিত</th>
                      <th className="p-3">বিলম্ব (Late)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {classStudents.map((st) => (
                      <tr key={st.id}>
                        <td className="p-3">{st.class_roll}</td>
                        <td className="p-3 font-semibold">{st.name}</td>
                        <td className="p-3 flex gap-2">
                          <Button
                            size="small"
                            variant={attState[st.id]?.status !== 'Absent' ? 'contained' : 'outlined'}
                            color="success"
                            onClick={() => setAttState((p) => ({ ...p, [st.id]: { ...p[st.id], status: 'Present' } }))}
                          >
                            উপস্থিত (P)
                          </Button>
                          <Button
                            size="small"
                            variant={attState[st.id]?.status === 'Absent' ? 'contained' : 'outlined'}
                            color="error"
                            onClick={() => setAttState((p) => ({ ...p, [st.id]: { ...p[st.id], status: 'Absent' } }))}
                          >
                            অনুপস্থিত (A)
                          </Button>
                        </td>
                        <td className="p-3">
                          <Checkbox
                            checked={Boolean(attState[st.id]?.is_late)}
                            onChange={(e) => setAttState((p) => ({ ...p, [st.id]: { ...p[st.id], is_late: e.target.checked } }))}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 1 && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <TextField select size="small" label="কর্মচারী নির্বাচন" value={selectedEmpId} onChange={(e) => setSelectedEmpId(e.target.value)} sx={{ minWidth: 220 }}>
                  {employees.map((e) => <MenuItem key={e.id} value={e.id}>{e.name} ({e.employee_code})</MenuItem>)}
                </TextField>
                <Button variant="contained" color="success" startIcon={<FaSignInAlt />} onClick={() => handlePunch('punch-in')}>
                  সেলফ পাঞ্চ ইন (In Time)
                </Button>
                <Button variant="outlined" color="warning" startIcon={<FaSignOutAlt />} onClick={() => handlePunch('punch-out')}>
                  সেলফ পাঞ্চ আউট (Out Time)
                </Button>
              </div>

              {empDash && (
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-center">
                  <div className="rounded-xl bg-slate-100 p-3"><p className="text-xs">মোট কর্মচারী</p><p className="text-xl font-bold">{empDash.total_employees}</p></div>
                  <div className="rounded-xl bg-emerald-50 p-3"><p className="text-xs">উপস্থিত (Pr)</p><p className="text-xl font-bold text-emerald-700">{empDash.present}</p></div>
                  <div className="rounded-xl bg-rose-50 p-3"><p className="text-xs">অনুপস্থিত (Ab)</p><p className="text-xl font-bold text-rose-700">{empDash.absent}</p></div>
                  <div className="rounded-xl bg-amber-50 p-3"><p className="text-xs">বিলম্ব (Late)</p><p className="text-xl font-bold text-amber-700">{empDash.late}</p></div>
                  <div className="rounded-xl bg-sky-50 p-3"><p className="text-xs">অন ডিউটি</p><p className="text-xl font-bold text-sky-700">{empDash.on_duty}</p></div>
                </div>
              )}
            </div>
          )}

          {tab === 2 && (
            <div className="space-y-5">
              <form onSubmit={submitLeave} className="grid grid-cols-1 md:grid-cols-5 gap-2 items-center">
                <TextField select size="small" label="কর্মচারী" value={leaveForm.employee_id} onChange={(e) => setLeaveForm({ ...leaveForm, employee_id: e.target.value })}>
                  {employees.map((e) => <MenuItem key={e.id} value={e.id}>{e.name}</MenuItem>)}
                </TextField>
                <TextField size="small" label="ছুটির ধরন" value={leaveForm.leave_type} onChange={(e) => setLeaveForm({ ...leaveForm, leave_type: e.target.value })} />
                <TextField size="small" type="date" label="শুরু" InputLabelProps={{ shrink: true }} value={leaveForm.leave_from} onChange={(e) => setLeaveForm({ ...leaveForm, leave_from: e.target.value })} />
                <TextField size="small" type="date" label="শেষ" InputLabelProps={{ shrink: true }} value={leaveForm.leave_to} onChange={(e) => setLeaveForm({ ...leaveForm, leave_to: e.target.value })} />
                <TextField size="small" label="কারণ" value={leaveForm.reason} onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })} required />
                <Button type="submit" variant="contained" startIcon={<FaClock />} className="md:col-span-5 justify-self-end">
                  ছুটির আবেদন জমা দিন
                </Button>
              </form>

              <div className="overflow-x-auto border rounded-xl">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-100">
                    <tr>
                      <th className="p-3">ধরন</th>
                      <th className="p-3">সময়কাল</th>
                      <th className="p-3">মোট দিন</th>
                      <th className="p-3">কারণ</th>
                      <th className="p-3">অবস্থা</th>
                      <th className="p-3">অনুমোদন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {leaves.map((lv) => (
                      <tr key={lv.id}>
                        <td className="p-3 font-medium">{lv.leave_type}</td>
                        <td className="p-3">{lv.leave_from} → {lv.leave_to}</td>
                        <td className="p-3">{lv.leave_days} দিন</td>
                        <td className="p-3">{lv.reason}</td>
                        <td className="p-3">
                          <Chip
                            size="small"
                            label={lv.status === 'approved' ? 'অনুমোদিত' : lv.status === 'cancelled' ? 'বাতিল' : 'অপেক্ষমান'}
                            color={lv.status === 'approved' ? 'success' : lv.status === 'cancelled' ? 'error' : 'warning'}
                          />
                        </td>
                        <td className="p-3 flex gap-2">
                          {lv.status === 'pending' && hasRole('admin', 'principal') && (
                            <>
                              <Button size="small" variant="contained" color="success" startIcon={<FaCheck />} onClick={() => reviewLeave(lv.id, 'approved')}>অনুমোদন</Button>
                              <Button size="small" variant="outlined" color="error" startIcon={<FaTimes />} onClick={() => reviewLeave(lv.id, 'cancelled')}>বাতিল</Button>
                            </>
                          )}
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
