import { useEffect, useState } from 'react';
import {
  Alert, Button, Checkbox, Chip, Dialog, DialogActions, DialogContent, DialogTitle,
  FormControlLabel, LinearProgress, MenuItem, Paper, Tab, Tabs, TextField,
} from '@mui/material';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const AUDIENCES = { all: 'সবাই', teachers: 'শিক্ষক', students: 'শিক্ষার্থী', staff: 'কর্মচারী' };
const blankNotice = { title: '', content: '', target_audience: 'all', is_ticker: true, is_published: true };
const blankSms = { class_id: '', mobiles: '', message_text: '', category: 'broadcast' };
const list = (v) => (Array.isArray(v) ? v : []);
const when = (v) => (v ? new Date(v).toLocaleString('bn-BD') : '-');
const numbersOf = (text) => [...new Set(text.split(/[,\n;]/).map((m) => m.replace(/[\s-]/g, '')).filter(Boolean))];
const validNumber = (m) => /^(\+?88)?01[3-9]\d{8}$/.test(m);
// Standard SMS sizes: Bangla (Unicode) 70/67 characters, plain English 160/153.
const parts = (text) => {
  const unicode = /[^\x00-\x7F]/.test(text);
  const [single, multi] = unicode ? [70, 67] : [160, 153];
  return text.length <= single ? Math.min(text.length, 1) : Math.ceil(text.length / multi);
};

export default function NoticesSmsPage() {
  const { hasRole } = useAuth();
  const { showToast } = useToast();
  const manage = hasRole('admin', 'principal');

  const [tab, setTab] = useState(0);
  const [data, setData] = useState({ notices: [], logs: [], classes: [], templates: [], balance: null });
  const [notice, setNotice] = useState(blankNotice);
  const [sms, setSms] = useState(blankSms);
  const [template, setTemplate] = useState({ name: '', message_text: '', category: 'general' });
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [confirming, setConfirming] = useState(false);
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

  // Each part loads on its own, so one failing endpoint does not blank the page.
  const fetchInto = (key, url) => run(async () => {
    const res = await api.get(`/api/v1/${url}`);
    setData((d) => ({ ...d, [key]: res.data }));
  });
  const loadNotices = () => fetchInto('notices', 'notices');
  const loadSms = () => Promise.all([fetchInto('logs', 'sms/logs'), fetchInto('balance', 'sms/balance')]);
  const loadTemplates = () => fetchInto('templates', 'sms/templates');

  useEffect(() => {
    loadNotices();
    loadSms();
    loadTemplates();
    fetchInto('classes', 'academic/classes');
  }, []);

  const saveNotice = (e) => {
    e.preventDefault();
    run(async () => {
      if (editing) await api.patch(`/api/v1/notices/${editing}`, notice);
      else await api.post('/api/v1/notices', notice);
      setNotice(blankNotice);
      setEditing(null);
      await loadNotices();
    }, editing ? 'নোটিশ হালনাগাদ হয়েছে।' : 'নোটিশ সংরক্ষণ হয়েছে।');
  };

  const editNotice = (n) => {
    setEditing(n.id);
    setNotice(Object.fromEntries(Object.keys(blankNotice).map((k) => [k, n[k] ?? blankNotice[k]])));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const numbers = numbersOf(sms.mobiles);
  const invalid = numbers.filter((m) => !validNumber(m));

  const reviewSms = (e) => {
    e.preventDefault();
    if (!sms.class_id && !numbers.length) return showToast('শ্রেণি অথবা মোবাইল নম্বর দিন।', 'error');
    if (invalid.length) return showToast(`ভুল নম্বর: ${invalid.join(', ')}`, 'error');
    setConfirming(true);
  };

  const sendSms = async () => {
    await run(async () => {
      const res = await api.post('/api/v1/sms/broadcast', {
        class_id: sms.class_id || null,
        mobiles: numbers.length ? numbers : null,
        message_text: sms.message_text,
        category: sms.category || 'broadcast',
      });
      showToast(`${list(res.data).length}টি SMS অনুরোধ সম্পন্ন হয়েছে।`);
      setSms(blankSms);
      await loadSms();
    });
    setConfirming(false);
  };

  const saveTemplate = (e) => {
    e.preventDefault();
    run(async () => {
      await api.post('/api/v1/sms/templates', template);
      setTemplate({ name: '', message_text: '', category: 'general' });
      await loadTemplates();
    }, 'টেমপ্লেট সংরক্ষণ হয়েছে।');
  };

  const match = (...v) => v.join(' ').toLowerCase().includes(search.toLowerCase());
  const notices = list(data.notices).filter((n) => match(n.title, n.content));
  const statuses = [...new Set(list(data.logs).map((l) => l.status))];
  const logs = list(data.logs).filter((l) => (status === 'all' || l.status === status) && match(l.recipient_mobile, l.message_text, l.category));

  const exportLogs = () => {
    const cell = (v) => {
      const s = String(v ?? '');
      return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
    };
    const rows = [['সময়', 'মোবাইল', 'বার্তা', 'ক্যাটাগরি', 'অবস্থা'], ...logs.map((l) => [l.sent_at, l.recipient_mobile, l.message_text, l.category, l.status])];
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\uFEFF' + rows.map((r) => r.map(cell).join(',')).join('\n')], { type: 'text/csv' }));
    a.download = 'sms_logs.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const field = (state, setState, key, label, props = {}) => (
    <TextField size="small" label={label} value={state[key]} onChange={(e) => setState({ ...state, [key]: e.target.value })} {...props} />
  );
  const searchBox = <TextField size="small" className="flex-1" label="খুঁজুন" value={search} onChange={(e) => setSearch(e.target.value)} />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-slate-800">নোটিশ ও SMS</h2>
        {data.balance && <Chip color="primary" variant="outlined" label={`SMS ব্যালেন্স: ${data.balance.balance} ${data.balance.currency}`} />}
      </div>

      <Paper variant="outlined" className="rounded-2xl overflow-hidden">
        <Tabs value={tab} onChange={(_, v) => { setTab(v); setSearch(''); }} variant="scrollable">
          <Tab label="নোটিশ বোর্ড" />
          <Tab label="SMS পাঠান" />
          <Tab label="SMS লগ" />
          <Tab label="টেমপ্লেট" />
        </Tabs>
        {busy && <LinearProgress />}

        <div className="p-4 space-y-4">
          {tab === 0 && (
            <>
              {manage && (
                <form onSubmit={saveNotice} className="grid md:grid-cols-2 gap-3 p-4 bg-slate-50 rounded-xl">
                  {field(notice, setNotice, 'title', 'শিরোনাম', { required: true })}
                  {field(notice, setNotice, 'target_audience', 'কারা দেখবেন', { select: true, children: Object.entries(AUDIENCES).map(([v, t]) => <MenuItem key={v} value={v}>{t}</MenuItem>) })}
                  {field(notice, setNotice, 'content', 'বিবরণ', { required: true, multiline: true, minRows: 3, className: 'md:col-span-2' })}
                  <div>
                    {[['is_ticker', 'ওয়েবসাইট টিকার'], ['is_published', 'প্রকাশিত']].map(([k, label]) => (
                      <FormControlLabel key={k} label={label} control={<Checkbox checked={notice[k]} onChange={(e) => setNotice({ ...notice, [k]: e.target.checked })} />} />
                    ))}
                  </div>
                  <div className="flex justify-end gap-2">
                    {editing && <Button onClick={() => { setEditing(null); setNotice(blankNotice); }}>বাতিল</Button>}
                    <Button type="submit" variant="contained" disabled={busy}>{editing ? 'হালনাগাদ করুন' : 'সংরক্ষণ করুন'}</Button>
                  </div>
                </form>
              )}
              <div className="flex">{searchBox}</div>
              <div className="grid md:grid-cols-2 gap-3">
                {notices.map((n) => (
                  <article key={n.id} className="p-4 border border-slate-200 rounded-xl">
                    <div className="flex justify-between gap-2">
                      <h3 className="font-bold text-slate-800">{n.title}</h3>
                      <Chip size="small" label={AUDIENCES[n.target_audience] || n.target_audience} />
                    </div>
                    <p className="mt-2 text-sm text-slate-600 whitespace-pre-wrap">{n.content}</p>
                    <p className="mt-2 text-xs text-slate-500">{when(n.published_at)}, {n.published_by || 'প্রতিষ্ঠান'}{n.is_published === false && ' (অপ্রকাশিত)'}</p>
                    {manage && (
                      <>
                        <Button size="small" onClick={() => editNotice(n)}>সম্পাদনা</Button>
                        <Button size="small" onClick={() => { setSms({ ...blankSms, message_text: `${n.title}: ${n.content}`.slice(0, 500), category: 'notice' }); setTab(1); }}>SMS করুন</Button>
                      </>
                    )}
                  </article>
                ))}
                {!notices.length && <p className="text-slate-500">কোনো নোটিশ নেই।</p>}
              </div>
            </>
          )}

          {tab === 1 && (manage ? (
            <form onSubmit={reviewSms} className="grid gap-3 max-w-xl">
              <TextField select size="small" label="টেমপ্লেট থেকে নিন" value=""
                onChange={(e) => { const t = data.templates.find((x) => x.id === e.target.value); setSms({ ...sms, message_text: t.message_text, category: t.category }); }}>
                {list(data.templates).map((t) => <MenuItem key={t.id} value={t.id}>{t.name}</MenuItem>)}
              </TextField>
              {field(sms, setSms, 'class_id', 'শ্রেণি (ঐচ্ছিক)', { select: true, children: [<MenuItem key="" value="">নির্বাচন নয়</MenuItem>, ...list(data.classes).map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)] })}
              {field(sms, setSms, 'mobiles', 'মোবাইল নম্বর (কমা বা লাইন দিয়ে আলাদা)', { multiline: true, minRows: 2, error: invalid.length > 0, helperText: `${numbers.length}টি নম্বর${invalid.length ? `, ${invalid.length}টি ভুল` : ''}` })}
              {field(sms, setSms, 'message_text', 'বার্তা', { required: true, multiline: true, minRows: 4, inputProps: { maxLength: 500 }, helperText: `${sms.message_text.length}/500 অক্ষর, আনুমানিক ${parts(sms.message_text)}টি SMS অংশ` })}
              {field(sms, setSms, 'category', 'ক্যাটাগরি')}
              <Button type="submit" variant="contained" disabled={busy}>পর্যালোচনা ও পাঠান</Button>
            </form>
          ) : <Alert severity="info">SMS পাঠানোর অনুমতি নেই।</Alert>)}

          {tab === 2 && (
            <>
              <div className="flex flex-wrap gap-2">
                {searchBox}
                <TextField select size="small" className="w-40" label="অবস্থা" value={status} onChange={(e) => setStatus(e.target.value)}>
                  <MenuItem value="all">সব</MenuItem>
                  {statuses.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                </TextField>
                <Button onClick={loadSms}>রিফ্রেশ</Button>
                <Button onClick={exportLogs}>CSV</Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {statuses.map((s) => <Chip key={s} variant="outlined" label={`${s}: ${data.logs.filter((l) => l.status === s).length}`} />)}
              </div>
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50"><tr>{['সময়', 'মোবাইল', 'বার্তা', 'ক্যাটাগরি', 'অবস্থা', 'Provider', ''].map((h) => <th key={h} className="p-3">{h}</th>)}</tr></thead>
                  <tbody className="divide-y divide-slate-100">
                    {logs.map((l) => (
                      <tr key={l.id}>
                        <td className="p-3 whitespace-nowrap">{when(l.sent_at)}</td>
                        <td className="p-3">{l.recipient_mobile}</td>
                        <td className="p-3 min-w-60">{l.message_text}</td>
                        <td className="p-3">{l.category}</td>
                        <td className="p-3">{l.status}</td>
                        <td className="p-3">{l.provider}</td>
                        <td className="p-3">{manage && <Button size="small" onClick={() => { setSms({ class_id: '', mobiles: l.recipient_mobile, message_text: l.message_text, category: l.category }); setTab(1); }}>আবার পাঠান</Button>}</td>
                      </tr>
                    ))}
                    {!logs.length && <tr><td colSpan={7} className="p-6 text-center text-slate-500">SMS লগ নেই।</td></tr>}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {tab === 3 && (
            <>
              {manage && (
                <form onSubmit={saveTemplate} className="grid md:grid-cols-2 gap-3 p-4 bg-slate-50 rounded-xl">
                  {field(template, setTemplate, 'name', 'টেমপ্লেটের নাম', { required: true })}
                  {field(template, setTemplate, 'category', 'ক্যাটাগরি')}
                  {field(template, setTemplate, 'message_text', 'বার্তা', { required: true, multiline: true, minRows: 3, className: 'md:col-span-2', inputProps: { maxLength: 500 } })}
                  <Button type="submit" variant="contained" disabled={busy}>টেমপ্লেট সংরক্ষণ</Button>
                </form>
              )}
              <div className="grid md:grid-cols-2 gap-3">
                {list(data.templates).map((t) => (
                  <div key={t.id} className="p-4 border border-slate-200 rounded-xl">
                    <h3 className="font-bold">{t.name} <Chip size="small" label={t.category} /></h3>
                    <p className="mt-2 text-sm text-slate-600 whitespace-pre-wrap">{t.message_text}</p>
                    {manage && <Button size="small" onClick={() => { setSms({ ...blankSms, message_text: t.message_text, category: t.category }); setTab(1); }}>ব্যবহার করুন</Button>}
                  </div>
                ))}
                {!list(data.templates).length && <p className="text-slate-500">কোনো টেমপ্লেট নেই।</p>}
              </div>
            </>
          )}
        </div>
      </Paper>

      <Dialog open={confirming} onClose={() => !busy && setConfirming(false)} fullWidth maxWidth="xs">
        <DialogTitle>SMS পাঠাবেন?</DialogTitle>
        <DialogContent>
          <p>প্রাপক: {[sms.class_id && data.classes.find((c) => c.id === sms.class_id)?.name, numbers.length && `${numbers.length}টি নম্বর`].filter(Boolean).join(' + ')}</p>
          <p className="my-2 whitespace-pre-wrap text-slate-600">{sms.message_text}</p>
          <p>প্রতি প্রাপকে আনুমানিক {parts(sms.message_text)}টি SMS অংশ।</p>
        </DialogContent>
        <DialogActions>
          <Button disabled={busy} onClick={() => setConfirming(false)}>ফিরে যান</Button>
          <Button variant="contained" disabled={busy} onClick={sendSms}>পাঠান</Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}