import { useEffect, useState } from 'react';
import {
  Alert, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle,
  LinearProgress, MenuItem, Paper, Tab, Tabs, TextField,
} from '@mui/material';
import { api, openAuthenticatedBlob } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const opts = (...values) => values.map((v) => [v, v]);
const list = (v) => (Array.isArray(v) ? v : Array.isArray(v?.items) ? v.items : []);
const stateOf = (a) => String(a.status || 'pending').toLowerCase();
const STATUS = { pending: ['অপেক্ষমাণ', 'warning'], approved: ['অনুমোদিত', 'success'], rejected: ['প্রত্যাখ্যাত', 'error'] };

// Shows the HTTP status, so a server or network failure can be told apart.
const errorText = (err) => {
  const res = err.response;
  if (!res) return 'সার্ভার থেকে উত্তর আসেনি (সার্ভার বন্ধ, CORS বা সার্ভার ক্র্যাশ)।';
  const d = res.data?.detail;
  if (Array.isArray(d)) return `${res.status}: ${d.map((x) => `${x.loc?.slice(1).join('.')}: ${x.msg}`).join(', ')}`;
  return `${res.status}: ${typeof d === 'string' ? d : 'সার্ভার ত্রুটি'}`;
};

// [key, label, type, required, options]
const FIELDS = [
  ['academic_year_id', 'শিক্ষাবর্ষ', 'select', true, 'years'], ['class_id', 'শ্রেণি', 'select', true, 'classes'],
  ['medium_id', 'মাধ্যম', 'select', false, 'mediums'], ['shift_id', 'শিফট', 'select', false, 'shifts'], ['group_id', 'গ্রুপ', 'select', false, 'groups'],
  ['admission_type', 'ভর্তির ধরন', 'select', false, opts('New', 'Transfer', 'Re-admission')],
  ['student_type', 'শিক্ষার্থীর ধরন', 'select', false, opts('Regular', 'Irregular')],
  ['student_name', 'শিক্ষার্থীর নাম', 'text', true], ['father_name', 'পিতার নাম', 'text', true], ['mother_name', 'মাতার নাম', 'text', true],
  ['dob', 'জন্ম তারিখ', 'date', true], ['birth_certificate_no', 'জন্ম নিবন্ধন নম্বর', 'text', true],
  ['gender', 'লিঙ্গ', 'select', false, opts('Male', 'Female', 'Other')],
  ['blood_group', 'রক্তের গ্রুপ', 'select', false, opts('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')],
  ['mobile', 'মোবাইল', 'tel', true], ['email', 'ইমেইল', 'email'], ['address', 'ঠিকানা'], ['previous_school', 'পূর্ববর্তী বিদ্যালয়'],
];
const BLANK = { ...Object.fromEntries(FIELDS.map(([k]) => [k, ''])), admission_type: 'New', student_type: 'Regular', religion: 'Islam' };

export default function AdmissionsPage() {
  const { hasRole } = useAuth();
  const { showToast } = useToast();
  const manage = hasRole('admin', 'principal');

  const [tab, setTab] = useState(0);
  const [lookups, setLookups] = useState({ years: [], classes: [], mediums: [], shifts: [], groups: [], sections: [] });
  const [applications, setApplications] = useState([]);
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(BLANK);
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async (task, message) => {
    setBusy(true);
    setError('');
    try {
      await task();
      if (message) showToast(message);
      return true;
    } catch (err) {
      const text = errorText(err);
      setError(`${err.config?.url || ''} → ${text}`);
      showToast(text, 'error');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const loadApplications = async () => setApplications(list((await api.get('/api/v1/admissions')).data));
  const loadStudents = async () => setStudents(list((await api.get('/api/v1/students')).data));

  useEffect(() => {
    Object.entries({ years: 'years', classes: 'classes', mediums: 'mediums', shifts: 'shifts', groups: 'groups', sections: 'sections' })
      .forEach(([key, path]) => run(async () => {
        const res = await api.get(`/api/v1/academic/${path}`);
        setLookups((l) => ({ ...l, [key]: list(res.data) }));
      }));
  }, []);

  useEffect(() => {
    if (tab === 1) run(loadApplications);
    if (tab === 2) run(loadStudents);
  }, [tab]);

  const nameOf = (key, id) => lookups[key].find((x) => x.id === id)?.name || '-';
  const match = (...v) => v.join(' ').toLowerCase().includes(search.toLowerCase());
  const shownApps = applications.filter((a) => (status === 'all' || stateOf(a) === status) && match(a.application_no, a.student_name, a.mobile));
  const shownStudents = students.filter((s) => match(s.name, s.student_code, s.mobile, s.class_roll));

  const toBody = (values) => Object.fromEntries(Object.entries(values).map(([k, v]) => [k, typeof v === 'string' ? v.trim() || null : v]));

  const create = (e) => {
    e.preventDefault();
    if (!/^\d+$/.test(form.birth_certificate_no.trim())) return showToast('জন্ম নিবন্ধন নম্বরে শুধু সংখ্যা দিন।', 'error');
    run(async () => {
      // Sent as text: a 17-digit number loses precision as a JavaScript number.
      await api.post('/api/v1/admissions', toBody({ ...form, religion: 'Islam' }));
      setForm(BLANK);
      setTab(1);
    }, 'ভর্তি আবেদন তৈরি হয়েছে।');
  };

  const submitModal = async (e) => {
    e.preventDefault();
    const { type, row, values } = modal;
    const ok = await run(async () => {
      if (type === 'decide') {
        await api.post(`/api/v1/admissions/${row.id}/decide`, toBody(values));
        await loadApplications();
      } else if (type === 'edit') {
        await api.patch(`/api/v1/admissions/${row.id}`, toBody(values));
        await loadApplications();
      } else {
        const body = Object.fromEntries(Object.entries(values).filter(([, v]) => v !== ''));
        await api.post(`/api/v1/students/${row.id}/transfer`, body);
        await loadStudents();
      }
    }, 'সম্পন্ন হয়েছে।');
    if (ok) setModal(null);
  };

  const input = (values, set, [key, label, type = 'text', required = false, options]) => {
    const items = typeof options === 'string' ? lookups[options].map((x) => [x.id, x.name]) : options;
    return (
      <TextField key={key} size="small" label={label} required={required} value={values[key] ?? ''}
        select={type === 'select'} type={type === 'select' ? undefined : type} InputLabelProps={{ shrink: true }}
        SelectProps={{ displayEmpty: true }} onChange={(e) => set(key, e.target.value)}>
        {type === 'select' && [<MenuItem key="" value="">নির্বাচন করুন</MenuItem>, ...items.map(([v, t]) => <MenuItem key={v} value={v}>{t}</MenuItem>)]}
      </TextField>
    );
  };

  const sectionField = (classId) => ['section_id', 'সেকশন', 'select', false,
    lookups.sections.filter((s) => !classId || s.class_id === classId).map((s) => [s.id, s.name])];
  const setValue = (key, value) => setModal((m) => ({ ...m, values: { ...m.values, [key]: value } }));
  const modalFields = () => {
    if (modal.type === 'decide') {
      return modal.values.status === 'approved'
        ? [sectionField(modal.row.class_id), ['class_roll', 'শ্রেণি রোল', 'number'], ['remarks', 'মন্তব্য']]
        : [['remarks', 'প্রত্যাখ্যানের কারণ']];
    }
    if (modal.type === 'edit') return FIELDS.filter(([k]) => k !== 'birth_certificate_no');
    return [['academic_year_id', 'শিক্ষাবর্ষ', 'select', false, 'years'], ['class_id', 'নতুন শ্রেণি', 'select', false, 'classes'], sectionField(modal.values.class_id)];
  };

  const table = (head, rows, empty) => (
    <div className="overflow-x-auto border border-slate-200 rounded-xl">
      <table className="w-full text-sm text-left whitespace-nowrap">
        <thead className="bg-slate-50 text-slate-600"><tr>{head.map((h) => <th key={h} className="px-3 py-3">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map(([key, ...cells]) => <tr key={key}>{cells.map((c, i) => <td key={i} className="px-3 py-2">{c}</td>)}</tr>)}
          {!rows.length && <tr><td colSpan={head.length} className="p-8 text-center text-slate-500">{empty}</td></tr>}
        </tbody>
      </table>
    </div>
  );
  const searchBox = <TextField size="small" className="flex-1" label="নাম, নম্বর বা মোবাইল খুঁজুন" value={search} onChange={(e) => setSearch(e.target.value)} />;

  return (
    <div className="space-y-5 p-4 md:p-6">
      <h1 className="text-2xl font-bold text-slate-800">ভর্তি ও শিক্ষার্থী ব্যবস্থাপনা</h1>
      {error && <Alert severity="error" onClose={() => setError('')}>{error}</Alert>}

      <Paper variant="outlined" className="rounded-2xl overflow-hidden">
        <Tabs value={tab} onChange={(_, v) => { setTab(v); setSearch(''); }} variant="scrollable">
          <Tab label="নতুন আবেদন" />
          <Tab label="আবেদন তালিকা" />
          <Tab label="শিক্ষার্থী তালিকা" />
        </Tabs>
        {busy && <LinearProgress />}

        <div className="p-4 space-y-4">
          {tab === 0 && (
            <form onSubmit={create} className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {FIELDS.map((f) => input(form, (k, v) => setForm((p) => ({ ...p, [k]: v })), f))}
              <div className="flex gap-3 justify-end md:col-span-2 lg:col-span-3">
                <Button onClick={() => setForm(BLANK)}>মুছে ফেলুন</Button>
                <Button type="submit" variant="contained" disabled={busy}>আবেদন সংরক্ষণ</Button>
              </div>
            </form>
          )}

          {tab === 1 && (
            <>
              <div className="flex flex-wrap gap-2">
                {searchBox}
                <TextField select size="small" label="অবস্থা" className="w-40" value={status} onChange={(e) => setStatus(e.target.value)}>
                  <MenuItem value="all">সব</MenuItem>
                  {Object.entries(STATUS).map(([v, [t]]) => <MenuItem key={v} value={v}>{t}</MenuItem>)}
                </TextField>
                <Button onClick={() => run(loadApplications)}>রিফ্রেশ</Button>
              </div>
              {table(['আবেদন নং', 'শিক্ষার্থী', 'শ্রেণি', 'মোবাইল', 'অবস্থা', 'কার্যক্রম'], shownApps.map((a) => [a.id, a.application_no, a.student_name, nameOf('classes', a.class_id), a.mobile,
                <Chip size="small" label={STATUS[stateOf(a)]?.[0] || a.status} color={STATUS[stateOf(a)]?.[1] || 'default'} />,
                <>
                  <Button size="small" onClick={() => setModal({ type: 'view', row: a })}>দেখুন</Button>
                  {manage && stateOf(a) === 'pending' && (
                    <>
                      <Button size="small" onClick={() => setModal({ type: 'edit', row: a, values: Object.fromEntries(FIELDS.filter(([k]) => k !== 'birth_certificate_no').map(([k]) => [k, a[k] ?? ''])) })}>সম্পাদনা</Button>
                      <Button size="small" color="success" onClick={() => setModal({ type: 'decide', row: a, values: { status: 'approved', section_id: '', class_roll: '', remarks: '' } })}>অনুমোদন</Button>
                      <Button size="small" color="error" onClick={() => setModal({ type: 'decide', row: a, values: { status: 'rejected', remarks: '' } })}>প্রত্যাখ্যান</Button>
                    </>
                  )}
                </>]), 'কোনো আবেদন নেই।')}
            </>
          )}

          {tab === 2 && (
            <>
              <div className="flex gap-2">{searchBox}<Button onClick={() => run(loadStudents)}>রিফ্রেশ</Button></div>
              {table(['কোড', 'নাম', 'শ্রেণি', 'রোল', 'মোবাইল', 'কার্যক্রম'], shownStudents.map((s) => [s.id, s.student_code, s.name, nameOf('classes', s.class_id), s.class_roll, s.mobile,
                <>
                  <Button size="small" onClick={() => setModal({ type: 'view', row: s })}>দেখুন</Button>
                  <Button size="small" onClick={() => run(() => openAuthenticatedBlob(`/api/v1/documents/students/${s.id}/id-card/pdf`, `id_${s.student_code}.pdf`))}>আইডি কার্ড</Button>
                  {manage && <Button size="small" onClick={() => setModal({ type: 'transfer', row: s, values: { academic_year_id: '', class_id: '', section_id: '' } })}>শ্রেণি স্থানান্তর</Button>}
                </>]), 'কোনো শিক্ষার্থী নেই।')}
            </>
          )}
        </div>
      </Paper>

      <Dialog open={!!modal} onClose={() => !busy && setModal(null)} fullWidth maxWidth="sm">
        {modal && (
          <form onSubmit={submitModal}>
            <DialogTitle>{modal.row.student_name || modal.row.name}</DialogTitle>
            <DialogContent>
              <div className="grid sm:grid-cols-2 gap-3 pt-2">
                {modal.type === 'view'
                  ? [...FIELDS, ['name', 'নাম'], ['student_code', 'কোড'], ['class_roll', 'রোল'], ['remarks', 'মন্তব্য']]
                    .filter(([k]) => modal.row[k] !== undefined && modal.row[k] !== null && modal.row[k] !== '')
                    .map(([k, label, , , options]) => (
                      <p key={k}><span className="text-xs text-slate-500">{label}</span><br />{typeof options === 'string' ? nameOf(options, modal.row[k]) : String(modal.row[k])}</p>
                    ))
                  : modalFields().map((f) => input(modal.values, setValue, f))}
              </div>
            </DialogContent>
            <DialogActions>
              <Button disabled={busy} onClick={() => setModal(null)}>বন্ধ করুন</Button>
              {modal.type !== 'view' && <Button type="submit" variant="contained" disabled={busy}>নিশ্চিত করুন</Button>}
            </DialogActions>
          </form>
        )}
      </Dialog>
    </div>
  );
}
