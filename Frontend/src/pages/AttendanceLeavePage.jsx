import { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Checkbox, Chip, LinearProgress, MenuItem, Paper, Tab, Tabs, TextField, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { FaCheck, FaDownload, FaSignInAlt, FaSignOutAlt, FaTimes } from 'react-icons/fa';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

// Local date (toISOString gives yesterday before 6 AM in Bangladesh)
const today = new Date().toLocaleDateString('en-CA');
const monthStart = today.slice(0, 8) + '01';
const LEAVE_TYPES = ['Casual Leave (CL)', 'Sick Leave (SL)', 'Earned Leave (EL)'];
const STATUS = { approved: ['অনুমোদিত', 'success'], cancelled: ['বাতিল', 'error'], pending: ['অপেক্ষমান', 'warning'] };

const errorText = (err, fallback) =>
  typeof err.response?.data?.detail === 'string' ? err.response.data.detail : fallback;

function downloadCsv(name, rows) {
  if (!rows.length) return;
  const keys = Object.keys(rows[0]);
  const cell = (v) => {
    let s = typeof v === 'object' && v !== null ? JSON.stringify(v) : String(v ?? '');
    if (/^[=+\-@]/.test(s)) s = `'${s}`; // block spreadsheet formulas
    return `"${s.replace(/"/g, '""')}"`;
  };
  const csv = [keys, ...rows.map((r) => keys.map((k) => r[k]))].map((r) => r.map(cell).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' }));
  Object.assign(document.createElement('a'), { href: url, download: name }).click();
  URL.revokeObjectURL(url);
}

const DateField = (props) => <TextField size="small" type="date" InputLabelProps={{ shrink: true }} {...props} />;

const Select = ({ options, ...props }) => (
  <TextField select size="small" sx={{ minWidth: 170 }} {...props}>
    {options.map(([value, text]) => <MenuItem key={value} value={value}>{text}</MenuItem>)}
  </TextField>
);

const Stats = ({ items }) => (
  <dl className="flex flex-wrap gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200">
    {items.map(([label, value, tone = 'text-slate-900']) => (
      <div key={label} className="min-w-[9rem] flex-1 bg-white px-4 py-3">
        <dt className="text-xs text-slate-500">{label}</dt>
        <dd className={`text-2xl font-semibold tabular-nums ${tone}`}>{value ?? '—'}</dd>
      </div>
    ))}
  </dl>
);

const Table = ({ head, children, empty }) => (
  <div className="overflow-x-auto rounded-lg border border-slate-200">
    <table className="w-full text-left text-sm">
      <thead className="bg-slate-50 text-slate-600">
        <tr>{head.map((h) => <th key={h} className="px-3 py-2 font-medium">{h}</th>)}</tr>
      </thead>
      <tbody className="divide-y divide-slate-100">{children}</tbody>
    </table>
    {empty && <p className="p-6 text-center text-sm text-slate-500">{empty}</p>}
  </div>
);

const Td = ({ children }) => <td className="px-3 py-2">{children}</td>;

export default function AttendanceLeavePage() {
  const { hasRole } = useAuth();
  const { showToast } = useToast();
  const canReview = hasRole('admin', 'principal');
  const canMark = hasRole('admin', 'principal', 'teacher');

  const [tab, setTab] = useState(0);
  const [busy, setBusy] = useState(false);
  const [base, setBase] = useState({ years: [], classes: [], students: [], employees: [] });
  const [classId, setClassId] = useState('');
  const [sectionId, setSectionId] = useState('');
  const [sections, setSections] = useState([]);
  const [date, setDate] = useState(today);
  const [search, setSearch] = useState('');
  const [marks, setMarks] = useState({});
  const [saved, setSaved] = useState(false);
  const [prevDays, setPrevDays] = useState([]);
  const [range, setRange] = useState({ start_date: monthStart, end_date: today });
  const [report, setReport] = useState([]);
  const [empId, setEmpId] = useState('');
  const [dash, setDash] = useState(null);
  const [empReport, setEmpReport] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [filter, setFilter] = useState('all');
  const [balance, setBalance] = useState(null);
  const [form, setForm] = useState({ employee_id: '', leave_type: LEAVE_TYPES[0], leave_from: today, leave_to: today, reason: '' });

  // Runs a request with a loading bar and an error toast
  const run = useCallback(async (task, failMessage) => {
    setBusy(true);
    try {
      await task();
    } catch (err) {
      showToast(errorText(err, failMessage), 'error');
    } finally {
      setBusy(false);
    }
  }, [showToast]);

  const loadLeaves = async () => setLeaves((await api.get('/api/v1/leaves')).data);
  const loadDash = async () => setDash((await api.get('/api/v1/attendance/employees/daily-dashboard')).data);

  useEffect(() => {
    (async () => {
      const urls = ['academic/years', 'academic/classes', 'students', 'hr/employees'];
      const results = await Promise.allSettled(urls.map((u) => api.get(`/api/v1/${u}`)));
      const [years, classes, students, employees] = results.map((r) => r.value?.data ?? []);
      setBase({ years, classes, students, employees });
      setClassId(students[0]?.class_id ?? classes[0]?.id ?? '');
      setEmpId(employees[0]?.id ?? '');
      setForm((f) => ({ ...f, employee_id: employees[0]?.id ?? '' }));
      if (results.some((r) => r.status === 'rejected')) showToast('কিছু তথ্য লোড করা যায়নি।', 'error');
      run(async () => { await Promise.all([loadLeaves(), loadDash()]); }, 'ড্যাশবোর্ড লোড করা যায়নি।');
    })();
  }, []);

  useEffect(() => {
    setSectionId('');
    setSections([]);
    setReport([]);
    if (!classId) return;
    api.get('/api/v1/academic/sections', { params: { class_id: classId } })
      .then((r) => setSections(r.data))
      .catch(() => setSections([]));
  }, [classId]);

  // Load what is already saved for this class and date, so saving does not overwrite it blindly
  useEffect(() => {
    let stale = false;
    setMarks({});
    setSaved(false);
    setPrevDays([]);
    if (!classId) return;
    api.get('/api/v1/attendance/students', { params: { class_id: classId, section_id: sectionId || undefined, date: `${date}T00:00:00` } })
      .then(({ data }) => {
        if (stale) return;
        const rows = data.filter((r) => String(r.attendance_date).startsWith(date));
        setMarks(Object.fromEntries(rows.map((r) => [r.student_id, { status: String(r.status).toLowerCase() === 'absent' ? 'Absent' : 'Present', is_late: Boolean(r.is_late) }])));
        setSaved(rows.length > 0);
      })
      .catch(() => !stale && showToast('আগের হাজিরা লোড করা যায়নি।', 'error'));
    if (canMark) {
      api.get('/api/v1/attendance/students/previous-3-days', { params: { class_id: classId, reference_date: date } })
        .then((r) => !stale && setPrevDays(r.data))
        .catch(() => {});
    }
    return () => { stale = true; };
  }, [classId, sectionId, date]);

  useEffect(() => {
    let stale = false;
    setBalance(null);
    if (!form.employee_id) return;
    api.get('/api/v1/leaves/balance', { params: { employee_id: form.employee_id } })
      .then((r) => !stale && setBalance(r.data))
      .catch(() => {});
    return () => { stale = true; };
  }, [form.employee_id, leaves]);

  const roster = base.students.filter((s) => s.class_id === Number(classId) && (!sectionId || s.section_id === Number(sectionId)));
  const shown = roster.filter((s) => `${s.class_roll} ${s.name}`.toLowerCase().includes(search.toLowerCase()));
  const mark = (id) => marks[id] ?? { status: 'Present', is_late: false };
  const setMark = (id, patch) => setMarks((m) => ({ ...m, [id]: { status: 'Present', is_late: false, ...m[id], ...patch } }));
  const absent = roster.filter((s) => mark(s.id).status === 'Absent').length;
  const late = roster.filter((s) => mark(s.id).status !== 'Absent' && mark(s.id).is_late).length;
  const year = base.years.find((y) => y.is_current) ?? base.years[0];
  const empName = (id) => base.employees.find((e) => e.id === id)?.name ?? `#${id}`;
  const empOptions = base.employees.map((e) => [e.id, `${e.name} (${e.employee_code})`]);
  const badRange = range.start_date > range.end_date;

  const saveAttendance = () => run(async () => {
    await api.post('/api/v1/attendance/students/mark', {
      academic_year_id: year.id,
      class_id: Number(classId),
      section_id: sectionId ? Number(sectionId) : null,
      attendance_date: date,
      records: roster.map((s) => {
        const m = mark(s.id);
        return { student_id: s.id, status: m.status, is_late: m.status !== 'Absent' && m.is_late };
      }),
    });
    setSaved(true);
    showToast('শিক্ষার্থী উপস্থিতি সংরক্ষিত হয়েছে।');
  }, 'হাজিরা সংরক্ষণ করা যায়নি।');

  const loadReport = () => run(async () => {
    const { data } = await api.get('/api/v1/attendance/students/matrix', { params: { class_id: classId, ...range } });
    setReport(data);
    if (!data.length) showToast('এই সময়ে কোনো তথ্য নেই।', 'info');
  }, 'উপস্থিতি রিপোর্ট লোড করা যায়নি।');

  const loadEmpReport = () => run(async () => {
    const { data } = await api.get('/api/v1/attendance/employees/summary-matrix', { params: range });
    setEmpReport(data);
    if (!data.length) showToast('এই সময়ে কোনো তথ্য নেই।', 'info');
  }, 'কর্মচারী রিপোর্ট লোড করা যায়নি।');

  const punch = (type) => run(async () => {
    await api.post(`/api/v1/attendance/employees/${type}`, { employee_id: Number(empId) });
    showToast(type === 'punch-in' ? 'ইন-টাইম পাঞ্চ সম্পন্ন হয়েছে!' : 'আউট-টাইম পাঞ্চ সম্পন্ন হয়েছে!');
    await loadDash();
  }, 'পাঞ্চ ব্যর্থ হয়েছে।');

  const submitLeave = (e) => {
    e.preventDefault();
    if (form.leave_from > form.leave_to) return showToast('শেষ তারিখ শুরুর তারিখের আগে হতে পারে না।', 'error');
    run(async () => {
      await api.post('/api/v1/leaves', { ...form, employee_id: Number(form.employee_id) });
      showToast('ছুটির আবেদন জমা হয়েছে।');
      setForm((f) => ({ ...f, reason: '' }));
      await loadLeaves();
    }, 'আবেদন জমা দেওয়া যায়নি।');
  };

  const review = (id, status) => {
    if (status === 'cancelled' && !window.confirm('আবেদনটি বাতিল করবেন?')) return;
    run(async () => {
      await api.post(`/api/v1/leaves/${id}/review`, { status });
      showToast(status === 'approved' ? 'ছুটি অনুমোদিত হয়েছে।' : 'ছুটি বাতিল হয়েছে।');
      await loadLeaves();
    }, 'পর্যালোচনা সম্পন্ন হয়নি।');
  };

  const rangeFields = (onLoad) => (
    <div className="flex flex-wrap items-center gap-3">
      <DateField label="শুরু" value={range.start_date} onChange={(e) => setRange({ ...range, start_date: e.target.value })} />
      <DateField label="শেষ" value={range.end_date} error={badRange} onChange={(e) => setRange({ ...range, end_date: e.target.value })} />
      <Button variant="outlined" disabled={busy || badRange} onClick={onLoad}>রিপোর্ট দেখুন</Button>
    </div>
  );

  const shownLeaves = leaves.filter((l) => filter === 'all' || l.status === filter);
  const pending = leaves.filter((l) => l.status === 'pending').length;

  return (
    <div className="space-y-4">
      <header className="border-l-4 border-teal-700 pl-3">
        <h2 className="text-2xl font-semibold text-slate-900">উপস্থিতি ও ছুটি ব্যবস্থাপনা</h2>
        <p className="text-sm text-slate-500">হাজিরা নিন, রিপোর্ট দেখুন এবং ছুটির আবেদন পরিচালনা করুন</p>
      </header>

      <Paper variant="outlined" sx={{ borderRadius: 3, overflow: 'hidden' }}>
        {busy && <LinearProgress />}
        <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tab label="শিক্ষার্থী হাজিরা" />
          <Tab label="কর্মচারী হাজিরা" />
          <Tab label={`ছুটি${pending ? ` (${pending})` : ''}`} />
        </Tabs>

        <div className="space-y-4 p-4 sm:p-6">
          {tab === 0 && (
            <>
              <div className="flex flex-wrap gap-3">
                <Select label="শ্রেণি" value={classId} onChange={(e) => setClassId(e.target.value)} options={base.classes.map((c) => [c.id, c.name])} />
                <Select label="শাখা" value={sectionId} onChange={(e) => setSectionId(e.target.value)} options={[['', 'সব শাখা'], ...sections.map((s) => [s.id, s.name])]} SelectProps={{ displayEmpty: true }} InputLabelProps={{ shrink: true }} />
                <DateField label="তারিখ" value={date} inputProps={{ max: today }} onChange={(e) => setDate(e.target.value)} />
                <TextField size="small" label="নাম বা রোল খুঁজুন" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>

              <Stats items={[['মোট', roster.length], ['উপস্থিত', roster.length - absent, 'text-emerald-700'], ['অনুপস্থিত', absent, 'text-rose-700'], ['বিলম্ব', late, 'text-amber-700']]} />

              {saved && <Alert severity="info">এই তারিখের হাজিরা আগে সংরক্ষিত আছে। আবার সংরক্ষণের আগে বিলম্বের ঘরগুলো যাচাই করুন।</Alert>}

              <Table head={['রোল', 'নাম', 'অবস্থা', 'বিলম্ব']} empty={!shown.length && 'কোনো শিক্ষার্থী পাওয়া যায়নি।'}>
                {shown.map((s) => (
                  <tr key={s.id} className={mark(s.id).status === 'Absent' ? 'bg-rose-50' : ''}>
                    <Td>{s.class_roll}</Td>
                    <Td><span className="font-medium">{s.name}</span></Td>
                    <Td>
                      <ToggleButtonGroup size="small" exclusive value={mark(s.id).status} onChange={(_, v) => v && setMark(s.id, { status: v })}>
                        <ToggleButton value="Present" color="success">উপস্থিত</ToggleButton>
                        <ToggleButton value="Absent" color="error">অনুপস্থিত</ToggleButton>
                      </ToggleButtonGroup>
                    </Td>
                    <Td>
                      <Checkbox inputProps={{ 'aria-label': `${s.name} বিলম্ব` }} disabled={mark(s.id).status === 'Absent'} checked={mark(s.id).status !== 'Absent' && mark(s.id).is_late} onChange={(e) => setMark(s.id, { is_late: e.target.checked })} />
                    </Td>
                  </tr>
                ))}
              </Table>

              {canMark && (
                <div className="flex flex-wrap justify-end gap-2">
                  <Button onClick={() => roster.forEach((s) => setMark(s.id, { status: 'Present' }))}>সবাই উপস্থিত</Button>
                  <Button variant="contained" disabled={busy || !year || !roster.length} onClick={saveAttendance}>হাজিরা সংরক্ষণ করুন</Button>
                </div>
              )}

              {prevDays.length > 0 && (
                <Table head={['আগের দিন', 'মোট', 'উপস্থিত', 'অনুপস্থিত', 'বিলম্ব']}>
                  {prevDays.map((d) => <tr key={d.date}><Td>{d.date}</Td><Td>{d.total}</Td><Td>{d.present}</Td><Td>{d.absent}</Td><Td>{d.late}</Td></tr>)}
                </Table>
              )}

              <h3 className="pt-2 font-semibold text-slate-800">শ্রেণিভিত্তিক রিপোর্ট</h3>
              {rangeFields(loadReport)}
              {report.length > 0 && (
                <>
                  <Button startIcon={<FaDownload />} onClick={() => downloadCsv('student-attendance.csv', report)}>CSV ডাউনলোড</Button>
                  <Table head={['রোল', 'নাম', 'মোট ক্লাস', 'উপস্থিত', 'অনুপস্থিত', 'বিলম্ব', 'হার']}>
                    {report.map((r) => (
                      <tr key={r.student_id}>
                        <Td>{r.class_roll}</Td><Td>{r.name}</Td><Td>{r.total_class_days}</Td><Td>{r.present_days}</Td><Td>{r.absent_days}</Td><Td>{r.late_days}</Td>
                        <Td>{r.total_class_days ? `${Math.round((r.present_days / r.total_class_days) * 100)}%` : '—'}</Td>
                      </tr>
                    ))}
                  </Table>
                </>
              )}
            </>
          )}

          {tab === 1 && (
            <>
              <div className="flex flex-wrap items-center gap-3">
                <Select label="কর্মচারী" value={empId} onChange={(e) => setEmpId(e.target.value)} options={empOptions} />
                <Button variant="contained" color="success" startIcon={<FaSignInAlt />} disabled={busy || !empId} onClick={() => punch('punch-in')}>পাঞ্চ ইন</Button>
                <Button variant="outlined" color="warning" startIcon={<FaSignOutAlt />} disabled={busy || !empId} onClick={() => punch('punch-out')}>পাঞ্চ আউট</Button>
              </div>
              {dash && <Stats items={[['মোট কর্মচারী', dash.total_employees], ['উপস্থিত', dash.present, 'text-emerald-700'], ['অনুপস্থিত', dash.absent, 'text-rose-700'], ['বিলম্ব', dash.late, 'text-amber-700'], ['ডে অফ', dash.day_off], ['অন ডিউটি', dash.on_duty, 'text-sky-700']]} />}
              <h3 className="pt-2 font-semibold text-slate-800">কর্মচারী সারাংশ রিপোর্ট</h3>
              {rangeFields(loadEmpReport)}
              {empReport.length > 0 && (
                <>
                  <Button startIcon={<FaDownload />} onClick={() => downloadCsv('employee-attendance.csv', empReport)}>CSV ডাউনলোড</Button>
                  <Table head={Object.keys(empReport[0])}>
                    {empReport.map((row, i) => (
                      <tr key={i}>{Object.keys(empReport[0]).map((k) => <Td key={k}>{typeof row[k] === 'object' && row[k] ? `${Object.keys(row[k]).length} টি এন্ট্রি` : String(row[k] ?? '—')}</Td>)}</tr>
                    ))}
                  </Table>
                </>
              )}
            </>
          )}

          {tab === 2 && (
            <>
              <form onSubmit={submitLeave} className="grid grid-cols-1 gap-3 md:grid-cols-4">
                <Select required label="কর্মচারী" value={form.employee_id} onChange={(e) => setForm({ ...form, employee_id: e.target.value })} options={empOptions} />
                <Select label="ছুটির ধরন" value={form.leave_type} onChange={(e) => setForm({ ...form, leave_type: e.target.value })} options={LEAVE_TYPES.map((t) => [t, t])} />
                <DateField label="শুরু" required value={form.leave_from} onChange={(e) => setForm({ ...form, leave_from: e.target.value })} />
                <DateField label="শেষ" required value={form.leave_to} inputProps={{ min: form.leave_from }} onChange={(e) => setForm({ ...form, leave_to: e.target.value })} />
                <TextField size="small" label="কারণ" required multiline minRows={2} className="md:col-span-4" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
                <div className="flex flex-wrap items-center justify-between gap-2 md:col-span-4">
                  <span className="text-sm text-slate-600">{balance && `বার্ষিক ছুটি ${balance.annual_allowance} দিন, ব্যবহৃত ${balance.used}, বাকি ${balance.remaining}`}</span>
                  <Button type="submit" variant="contained" disabled={busy}>আবেদন জমা দিন</Button>
                </div>
              </form>

              <ToggleButtonGroup size="small" exclusive value={filter} onChange={(_, v) => v && setFilter(v)}>
                <ToggleButton value="all">সব</ToggleButton>
                {Object.entries(STATUS).map(([key, [label]]) => <ToggleButton key={key} value={key}>{label}</ToggleButton>)}
              </ToggleButtonGroup>

              <Table head={['কর্মচারী', 'ধরন', 'সময়কাল', 'দিন', 'কারণ', 'অবস্থা', 'অনুমোদন']} empty={!shownLeaves.length && 'কোনো আবেদন নেই।'}>
                {shownLeaves.map((l) => (
                  <tr key={l.id}>
                    <Td>{empName(l.employee_id)}</Td><Td>{l.leave_type}</Td><Td>{l.leave_from} থেকে {l.leave_to}</Td><Td>{l.leave_days}</Td><Td>{l.reason}</Td>
                    <Td><Chip size="small" variant="outlined" label={STATUS[l.status]?.[0] ?? l.status} color={STATUS[l.status]?.[1] ?? 'default'} /></Td>
                    <Td>
                      {l.status === 'pending' && canReview && (
                        <div className="flex gap-2">
                          <Button size="small" variant="contained" color="success" startIcon={<FaCheck />} disabled={busy} onClick={() => review(l.id, 'approved')}>অনুমোদন</Button>
                          <Button size="small" color="error" startIcon={<FaTimes />} disabled={busy} onClick={() => review(l.id, 'cancelled')}>বাতিল</Button>
                        </div>
                      )}
                    </Td>
                  </tr>
                ))}
              </Table>
            </>
          )}
        </div>
      </Paper>
    </div>
  );
}