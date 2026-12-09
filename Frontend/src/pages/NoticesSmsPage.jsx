import { useEffect, useState } from 'react';
import { Alert, Button, Checkbox, MenuItem, Paper, Tab, Tabs, TextField } from '@mui/material';
import { FaBullhorn, FaSms } from 'react-icons/fa';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function NoticesSmsPage() {
  const { hasRole } = useAuth();
  const { showToast } = useToast();
  const [tab, setTab] = useState(0);
  const [notices, setNotices] = useState([]);
  const [logs, setLogs] = useState([]);
  const [classes, setClasses] = useState([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState({ title: '', content: '', target_audience: 'all', is_ticker: true, is_published: true });
  const [sms, setSms] = useState({ class_id: '', mobiles: '', message_text: '', category: 'broadcast' });

  const loadData = async () => {
    setError('');
    try {
      const [noticeRes, logRes, classRes] = await Promise.all([
        api.get('/api/v1/notices'),
        api.get('/api/v1/sms/logs'),
        api.get('/api/v1/academic/classes'),
      ]);
      setNotices(noticeRes.data);
      setLogs(logRes.data);
      setClasses(classRes.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'নোটিশ ও SMS তথ্য লোড করা যায়নি।');
    }
  };

  useEffect(() => { loadData(); }, []);

  const publishNotice = async (event) => {
    event.preventDefault();
    try {
      await api.post('/api/v1/notices', notice);
      showToast('নোটিশ প্রকাশ করা হয়েছে।');
      setNotice({ title: '', content: '', target_audience: 'all', is_ticker: true, is_published: true });
      await loadData();
    } catch (err) { showToast(err.response?.data?.detail || 'নোটিশ প্রকাশ করা যায়নি।', 'error'); }
  };

  const sendBroadcast = async (event) => {
    event.preventDefault();
    try {
      const mobiles = sms.mobiles.split(/[,\n;]/).map((mobile) => mobile.trim()).filter(Boolean);
      const { data } = await api.post('/api/v1/sms/broadcast', {
        class_id: sms.class_id ? Number(sms.class_id) : null,
        mobiles: mobiles.length ? mobiles : null,
        message_text: sms.message_text,
        category: sms.category,
      });
      showToast(`${data.length} জন প্রাপকের কাছে SMS পাঠানো হয়েছে।`);
      setSms((prev) => ({ ...prev, mobiles: '', message_text: '' }));
      await loadData();
    } catch (err) { showToast(err.response?.data?.detail || 'SMS পাঠানো যায়নি।', 'error'); }
  };

  return (
    <div className="space-y-5">
      <div><h2 className="flex items-center gap-2 text-xl font-bold text-slate-800"><FaBullhorn className="text-teal-700" /> নোটিশ ও SMS ম্যানেজমেন্ট</h2><p className="mt-1 text-sm text-slate-500">প্রকাশিত বিজ্ঞপ্তি পরিচালনা ও SMS ব্রডকাস্ট লগ দেখুন।</p></div>
      {error && <Alert severity="error">{error}</Alert>}
      <Paper className="overflow-hidden rounded-2xl border border-slate-200">
        <Tabs value={tab} onChange={(_, value) => setTab(value)}><Tab label="নোটিশ বোর্ড" /><Tab label="SMS ব্রডকাস্ট ও লগ" /></Tabs>
        <div className="space-y-5 p-5">
          {tab === 0 && <>
            {hasRole('admin', 'principal') && <form onSubmit={publishNotice} className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <TextField label="নোটিশ শিরোনাম" value={notice.title} onChange={(e) => setNotice({ ...notice, title: e.target.value })} required />
              <TextField select label="কারা দেখবেন" value={notice.target_audience} onChange={(e) => setNotice({ ...notice, target_audience: e.target.value })}>
                {['all', 'teachers', 'students', 'staff'].map((audience) => <MenuItem key={audience} value={audience}>{audience}</MenuItem>)}
              </TextField>
              <div className="flex items-center gap-2"><Checkbox checked={notice.is_ticker} onChange={(e) => setNotice({ ...notice, is_ticker: e.target.checked })} /><span className="text-sm">ওয়েবসাইট টিকার</span><Checkbox checked={notice.is_published} onChange={(e) => setNotice({ ...notice, is_published: e.target.checked })} /><span className="text-sm">প্রকাশ</span></div>
              <TextField className="md:col-span-3" multiline minRows={3} label="নোটিশের বিবরণ" value={notice.content} onChange={(e) => setNotice({ ...notice, content: e.target.value })} required />
              <div className="md:col-span-3 flex justify-end"><Button type="submit" variant="contained">নোটিশ প্রকাশ করুন</Button></div>
            </form>}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">{notices.map((item) => <article key={item.id} className="rounded-xl border border-slate-200 p-4"><div className="flex items-start justify-between gap-3"><h3 className="font-bold text-slate-800">{item.title}</h3><span className="shrink-0 rounded-full bg-teal-50 px-2 py-1 text-[11px] font-semibold text-teal-700">{item.target_audience}</span></div><p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">{item.content}</p><p className="mt-3 text-xs text-slate-400">{new Date(item.published_at).toLocaleString()} · {item.published_by || 'প্রতিষ্ঠান'}</p></article>)}
              {notices.length === 0 && <p className="text-sm text-slate-500">প্রকাশিত নোটিশ নেই।</p>}
            </div>
          </>}
          {tab === 1 && <>
            {hasRole('admin', 'principal') && <form onSubmit={sendBroadcast} className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <TextField select label="শ্রেণিভিত্তিক প্রাপক (ঐচ্ছিক)" value={sms.class_id} onChange={(e) => setSms({ ...sms, class_id: e.target.value })}><MenuItem value="">শ্রেণি নির্বাচন নয়</MenuItem>{classes.map((schoolClass) => <MenuItem key={schoolClass.id} value={schoolClass.id}>{schoolClass.name}</MenuItem>)}</TextField>
              <TextField label="মোবাইল নম্বর (কমা/লাইন দিয়ে আলাদা)" value={sms.mobiles} onChange={(e) => setSms({ ...sms, mobiles: e.target.value })} placeholder="01XXXXXXXXX, 01XXXXXXXXX" />
              <TextField className="md:col-span-2" multiline minRows={3} label="বার্তা (সর্বোচ্চ ৫০০ অক্ষর)" inputProps={{ maxLength: 500 }} value={sms.message_text} onChange={(e) => setSms({ ...sms, message_text: e.target.value })} required />
              <TextField label="ক্যাটাগরি" value={sms.category} onChange={(e) => setSms({ ...sms, category: e.target.value })} />
              <div className="flex justify-end"><Button type="submit" variant="contained" startIcon={<FaSms />}>SMS পাঠান</Button></div>
            </form>}
            <div className="overflow-x-auto rounded-xl border border-slate-200"><table className="w-full text-left text-sm"><thead className="bg-slate-100"><tr><th className="p-3">সময়</th><th className="p-3">মোবাইল</th><th className="p-3">বার্তা</th><th className="p-3">ক্যাটাগরি</th><th className="p-3">অবস্থা</th><th className="p-3">Provider</th></tr></thead><tbody className="divide-y">{logs.map((log) => <tr key={log.id}><td className="whitespace-nowrap p-3">{new Date(log.sent_at).toLocaleString()}</td><td className="p-3">{log.recipient_mobile}</td><td className="min-w-60 p-3">{log.message_text}</td><td className="p-3">{log.category}</td><td className="p-3">{log.status}</td><td className="p-3">{log.provider}</td></tr>)}{logs.length === 0 && <tr><td colSpan={6} className="p-5 text-center text-slate-500">SMS লগ নেই।</td></tr>}</tbody></table></div>
          </>}
        </div>
      </Paper>
    </div>
  );
}
