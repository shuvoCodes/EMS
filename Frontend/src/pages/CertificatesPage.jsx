import { useEffect, useState } from 'react';
import {
  Autocomplete, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle,
  LinearProgress, MenuItem, Paper, Tab, Tabs, TextField,
} from '@mui/material';
import { api, openAuthenticatedBlob } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const DOCS = '/api/v1/documents';
const TYPES = { TC: 'Transfer Certificate', Testimonial: 'Testimonial', ProttoyonPotro: 'প্রত্যয়নপত্র' };
const SSC = [['ssc_board', 'SSC বোর্ড'], ['ssc_center', 'SSC কেন্দ্র'], ['ssc_roll', 'SSC রোল'], ['ssc_reg_no', 'রেজিস্ট্রেশন নম্বর'], ['ssc_session', 'সেশন'], ['ssc_gpa', 'GPA ও গ্রেড']];
const today = () => new Date().toLocaleDateString('en-CA');
const blank = () => ({
  student_id: '', certificate_type: 'TC', issue_date: today(), ssc_board: '', ssc_center: '', ssc_roll: '',
  ssc_reg_no: '', ssc_session: '', ssc_gpa: '', leaving_reason: '', conduct_remark: 'Good moral character', body_text: '',
});

function downloadCsv(name, rows) {
  const cell = (v) => {
    const s = String(v ?? '');
    return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
  };
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\uFEFF' + rows.map((r) => r.map(cell).join(',')).join('\n')], { type: 'text/csv' }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export default function CertificatesPage() {
  const { hasRole } = useAuth();
  const { showToast } = useToast();
  const manage = hasRole('admin', 'principal');

  const [tab, setTab] = useState(0);
  const [data, setData] = useState({ students: [], classes: [], certificates: [], exams: [] });
  const [form, setForm] = useState(blank);
  const [doc, setDoc] = useState({ exam_id: '', class_id: '', student_id: '' });
  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');
  const [edit, setEdit] = useState(null);
  const [busy, setBusy] = useState(false);

  const run = async (task, message) => {
    setBusy(true);
    try {
      await task();
      if (message) showToast(message);
      return true;
    } catch (err) {
      const d = err.response?.data?.detail;
      showToast(Array.isArray(d) ? d.map((x) => `${x.loc?.at(-1)}: ${x.msg}`).join(', ') : d || 'অনুরোধটি সম্পন্ন হয়নি।', 'error');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const get = async (url) => (await api.get(`/api/v1/${url}`)).data;
  const loadCertificates = async () => {
    const certificates = await get('documents/certificates');
    setData((d) => ({ ...d, certificates }));
  };

  useEffect(() => {
    run(async () => {
      const [students, classes, certificates] = await Promise.all([get('students'), get('academic/classes'), get('documents/certificates')]);
      setData((d) => ({ ...d, students, classes, certificates }));
    });
    // Loaded separately so a failure here does not blank the certificate list.
    run(async () => {
      const exams = await get('exams');
      setData((d) => ({ ...d, exams }));
    });
  }, []);

  const studentOf = (id) => data.students.find((s) => s.id === id);
  const classOf = (id) => data.classes.find((c) => c.id === studentOf(id)?.class_id)?.name || '-';

  const rows = data.certificates.filter((c) =>
    (type === 'all' || c.certificate_type === type) &&
    `${c.serial_no} ${studentOf(c.student_id)?.name} ${studentOf(c.student_id)?.student_code}`.toLowerCase().includes(search.toLowerCase()));

  const issue = (e) => {
    e.preventDefault();
    if (!form.student_id) return showToast('শিক্ষার্থী বাছাই করুন।', 'error');
    const same = data.certificates.some((c) => c.student_id === form.student_id && c.certificate_type === form.certificate_type && !c.is_void);
    if (same && !window.confirm('এই শিক্ষার্থীর একই ধরনের সার্টিফিকেট আগে ইস্যু হয়েছে। আবার ইস্যু করবেন?')) return;
    run(async () => {
      const body = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v === '' ? null : v]));
      if (form.certificate_type !== 'Testimonial') SSC.forEach(([k]) => { body[k] = null; });
      if (form.certificate_type !== 'TC') body.leaving_reason = null;
      const res = await api.post(`${DOCS}/certificates`, body);
      showToast(`তৈরি হয়েছে: ${res.data.serial_no}`);
      setForm(blank());
      await loadCertificates();
    });
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    const { id, voiding, serial_no, ...body } = edit;
    const ok = await run(async () => {
      await api.patch(`${DOCS}/certificates/${id}`, voiding ? { is_void: true } : body);
      await loadCertificates();
    }, voiding ? 'সার্টিফিকেট বাতিল হয়েছে।' : 'হালনাগাদ হয়েছে।');
    if (ok) setEdit(null);
  };

  const pdf = (path, name) => run(() => openAuthenticatedBlob(`${DOCS}/${path}`, `${name}.pdf`));

  const studentPicker = (value, onPick, options = data.students) => (
    <Autocomplete size="small" options={options}
      value={options.find((s) => s.id === value) || null}
      getOptionLabel={(s) => `${s.name} (${s.student_code})`}
      isOptionEqualToValue={(a, b) => a.id === b.id}
      onChange={(_, s) => onPick(s?.id || '')}
      renderInput={(p) => <TextField {...p} label="শিক্ষার্থী" />} />
  );
  const field = (key, label, props = {}) => (
    <TextField key={key} size="small" label={label} value={form[key]} InputLabelProps={{ shrink: true }}
      onChange={(e) => setForm({ ...form, [key]: e.target.value })} {...props} />
  );
  const select = (label, value, onChange, options, props = {}) => (
    <TextField select size="small" label={label} value={value} onChange={(e) => onChange(e.target.value)} {...props}>
      {options.map(([v, text]) => <MenuItem key={v} value={v}>{text}</MenuItem>)}
    </TextField>
  );

  const classStudents = doc.class_id ? data.students.filter((s) => s.class_id === doc.class_id) : data.students;
  const { exam_id: ex, class_id: cl, student_id: st } = doc;
  // [title, [button label, ready, path]...]
  const documents = [
    ['আইডি কার্ড', ['একজন', st, `students/${st}/id-card/pdf`], ['পুরো শ্রেণি', cl, `students/id-cards/pdf?class_id=${cl}`]],
    ['অ্যাডমিট কার্ড', ['একজন', ex && st, `exams/${ex}/admit-card/${st}/pdf`], ['পুরো শ্রেণি', ex && cl, `exams/${ex}/admit-card/class/${cl}/pdf`]],
    ['রিপোর্ট কার্ড', ['একজন', ex && st, `exams/${ex}/report-card/${st}/pdf`], ['পুরো শ্রেণি', ex && cl, `exams/${ex}/report-card/class/${cl}/pdf`]],
    ['সিট প্ল্যান', ['পুরো শ্রেণি', ex && cl, `exams/${ex}/seat-plan/${cl}/pdf`]],
    ['ট্যাবুলেশন শিট', ['পুরো শ্রেণি', ex && cl, `exams/${ex}/tabulation-sheet/${cl}/pdf`]],
  ];

  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-bold text-slate-800">সার্টিফিকেট ও অফিসিয়াল ডকুমেন্ট</h2>

      <dl className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200 border border-slate-200 rounded-xl overflow-hidden">
        {[['মোট সার্টিফিকেট', data.certificates.length], ...Object.entries(TYPES).map(([k, label]) => [label, data.certificates.filter((c) => c.certificate_type === k).length])].map(([label, value]) => (
          <div key={label} className="bg-white p-4">
            <dt className="text-sm text-slate-500">{label}</dt>
            <dd className="text-2xl font-bold text-slate-800">{value}</dd>
          </div>
        ))}
      </dl>

      <Paper variant="outlined" className="rounded-2xl overflow-hidden">
        <Tabs value={tab} onChange={(_, v) => setTab(v)}>
          <Tab label="সার্টিফিকেট" />
          <Tab label="পরীক্ষা ও আইডি ডকুমেন্ট" />
        </Tabs>
        {busy && <LinearProgress />}

        <div className="p-4 space-y-4">
          {tab === 0 && (
            <>
              {manage && (
                <form onSubmit={issue} className="grid md:grid-cols-3 gap-3 p-4 bg-slate-50 rounded-xl">
                  {studentPicker(form.student_id, (id) => setForm({ ...form, student_id: id }))}
                  {select('ধরন', form.certificate_type, (v) => setForm({ ...form, certificate_type: v }), Object.entries(TYPES))}
                  {field('issue_date', 'ইস্যুর তারিখ', { type: 'date' })}
                  {form.certificate_type === 'Testimonial' && SSC.map(([k, label]) => field(k, label))}
                  {form.certificate_type === 'TC' && field('leaving_reason', 'ছাড়ার কারণ')}
                  {field('conduct_remark', 'আচরণ')}
                  {field('body_text', 'অতিরিক্ত বক্তব্য', { multiline: true, minRows: 2, className: 'md:col-span-3' })}
                  <Button type="submit" variant="contained" disabled={busy}>ইস্যু করুন</Button>
                </form>
              )}

              <div className="flex flex-wrap gap-2">
                <TextField size="small" className="flex-1" label="নাম, কোড বা রেফারেন্স খুঁজুন" value={search} onChange={(e) => setSearch(e.target.value)} />
                {select('ধরন', type, setType, [['all', 'সব'], ...Object.entries(TYPES)], { className: 'w-48' })}
                <Button onClick={() => downloadCsv('certificates.csv', [['রেফারেন্স', 'ধরন', 'শিক্ষার্থী', 'শ্রেণি', 'তারিখ', 'অবস্থা'], ...rows.map((c) => [c.serial_no, TYPES[c.certificate_type], studentOf(c.student_id)?.name, classOf(c.student_id), c.issue_date, c.is_void ? 'বাতিল' : 'বৈধ'])])}>CSV</Button>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-sm text-left whitespace-nowrap">
                  <thead className="bg-slate-50">
                    <tr>{['রেফারেন্স', 'ধরন', 'শিক্ষার্থী', 'শ্রেণি', 'তারিখ', 'কার্যক্রম'].map((h) => <th key={h} className="px-3 py-3">{h}</th>)}</tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {rows.map((c) => (
                      <tr key={c.id}>
                        <td className="px-3 py-2 font-semibold">{c.serial_no} {c.is_void && <Chip size="small" color="error" label="বাতিল" />}</td>
                        <td className="px-3">{TYPES[c.certificate_type] || c.certificate_type}</td>
                        <td className="px-3">{studentOf(c.student_id)?.name || c.student_id}</td>
                        <td className="px-3">{classOf(c.student_id)}</td>
                        <td className="px-3">{c.issue_date || '-'}</td>
                        <td className="px-3">
                          <Button size="small" onClick={() => pdf(`certificates/${c.id}/pdf`, c.serial_no)}>PDF</Button>
                          {manage && !c.is_void && (
                            <>
                              <Button size="small" onClick={() => setEdit({ id: c.id, serial_no: c.serial_no, body_text: c.body_text || '', conduct_remark: c.conduct_remark || '', leaving_reason: c.leaving_reason || '' })}>সম্পাদনা</Button>
                              <Button size="small" color="error" onClick={() => setEdit({ id: c.id, serial_no: c.serial_no, voiding: true })}>বাতিল</Button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                    {!rows.length && <tr><td colSpan={6} className="p-8 text-center text-slate-500">কোনো সার্টিফিকেট পাওয়া যায়নি।</td></tr>}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {tab === 1 && (
            <>
              <div className="grid md:grid-cols-3 gap-3">
                {select('পরীক্ষা', ex, (v) => setDoc({ ...doc, exam_id: v }), data.exams.map((x) => [x.id, x.name || x.title || x.id]))}
                {select('শ্রেণি', cl, (v) => setDoc({ ...doc, class_id: v, student_id: '' }), data.classes.map((c) => [c.id, c.name]))}
                {studentPicker(st, (id) => setDoc({ ...doc, student_id: id }), classStudents)}
              </div>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl">
                {documents.map(([title, ...buttons]) => (
                  <div key={title} className="flex flex-wrap items-center justify-between gap-2 p-3">
                    <span className="font-semibold text-slate-800">{title}</span>
                    <div className="flex gap-2">
                      {buttons.map(([label, ready, path]) => (
                        <Button key={label} size="small" variant="outlined" disabled={!ready || busy} onClick={() => pdf(path, title)}>{label} PDF</Button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-sm text-slate-500">বাটন চালু করতে উপর থেকে পরীক্ষা, শ্রেণি বা শিক্ষার্থী বাছাই করুন।</p>
            </>
          )}
        </div>
      </Paper>

      <Dialog open={!!edit} onClose={() => !busy && setEdit(null)} fullWidth maxWidth="xs">
        {edit && (
          <form onSubmit={saveEdit}>
            <DialogTitle>{edit.voiding ? 'সার্টিফিকেট বাতিল' : 'সার্টিফিকেট সম্পাদনা'}: {edit.serial_no}</DialogTitle>
            <DialogContent>
              <div className="grid gap-4 pt-2">
                {edit.voiding ? <p>এই সার্টিফিকেট বাতিল করবেন?</p> : [['conduct_remark', 'আচরণ'], ['leaving_reason', 'ছাড়ার কারণ'], ['body_text', 'অতিরিক্ত বক্তব্য']].map(([k, label]) => (
                  <TextField key={k} size="small" multiline label={label} value={edit[k]} onChange={(e) => setEdit({ ...edit, [k]: e.target.value })} />
                ))}
              </div>
            </DialogContent>
            <DialogActions>
              <Button disabled={busy} onClick={() => setEdit(null)}>ফিরে যান</Button>
              <Button type="submit" variant="contained" disabled={busy}>নিশ্চিত করুন</Button>
            </DialogActions>
          </form>
        )}
      </Dialog>
    </div>
  );
}