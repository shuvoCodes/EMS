import { useEffect, useState } from 'react';
import { Button, Paper, TextField } from '@mui/material';
import { FaGlobe, FaSave } from 'react-icons/fa';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';

export default function CmsSettingsPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    name: '',
    short_name: '',
    eiin: '',
    estd_year: '',
    address: '',
    email: '',
    phone: '',
    website_url: '',
    google_play_url: '',
    logo_url: '',
    crest_watermark_url: '',
    campus_video_url: '',
    chairman_speech: '',
    director_speech: '',
    principal_speech: '',
    hero_banners: '[]',
    photo_galleries: '[]',
  });
  const [analytics, setAnalytics] = useState(null);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/api/v1/institutions/current'),
      api.get('/api/v1/institutions/current/analytics'),
    ]).then(([institutionRes, analyticsRes]) => {
      const d = institutionRes.data;
      setForm({
        name: d.name || '',
        short_name: d.short_name || '',
        eiin: d.eiin || '',
        estd_year: d.estd_year || '',
        address: d.address || '',
        email: d.email || '',
        phone: d.phone || '',
        website_url: d.website_url || '',
        google_play_url: d.google_play_url || '',
        logo_url: d.logo_url || '',
        crest_watermark_url: d.crest_watermark_url || '',
        campus_video_url: d.campus_video_url || '',
        chairman_speech: d.chairman_speech || '',
        director_speech: d.director_speech || '',
        principal_speech: d.principal_speech || '',
        hero_banners: JSON.stringify(d.hero_banners || [], null, 2),
        photo_galleries: JSON.stringify(d.photo_galleries || [], null, 2),
      });
      setAnalytics(analyticsRes.data);
    }).catch((err) => setLoadError(err.response?.data?.detail || 'প্রতিষ্ঠানের CMS তথ্য লোড করা যায়নি।'));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const heroBanners = JSON.parse(form.hero_banners || '[]');
      const photoGalleries = JSON.parse(form.photo_galleries || '[]');
      if (!Array.isArray(heroBanners) || !Array.isArray(photoGalleries)) {
        showToast('ব্যানার ও গ্যালারির JSON-এ array ব্যবহার করুন।', 'error');
        return;
      }
      await api.put('/api/v1/institutions/current/cms', {
        ...form,
        estd_year: form.estd_year ? Number(form.estd_year) : null,
        hero_banners: heroBanners,
        photo_galleries: photoGalleries,
      });
      showToast('প্রতিষ্ঠানের ওয়েবসাইট ও CMS তথ্য হালনাগাদ হয়েছে।', 'success');
    } catch (err) {
      showToast(err instanceof SyntaxError ? 'ব্যানার ও গ্যালারির JSON সঠিক নয়।' : err.response?.data?.detail || 'হালনাগাদ ব্যর্থ হয়েছে', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <FaGlobe className="text-teal-700" /> ওয়েবসাইট CMS ও প্রতিষ্ঠান প্রোফাইল
          </h2>
          <p className="text-xs text-slate-500">
            পাবলিক ওয়েবসাইটের ব্যানার, বাণী, EIIN, স্থাপিত সাল ও যোগাযোগ তথ্য নিয়ন্ত্রণ করুন
          </p>
        </div>
        {analytics && (
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-lg bg-teal-50 px-3 py-1.5 text-teal-800 border border-teal-200">
              আজ: {analytics.today}
            </span>
            <span className="rounded-lg bg-sky-50 px-3 py-1.5 text-sky-800 border border-sky-200">
              সাপ্তাহিক: {analytics.weekly}
            </span>
            <span className="rounded-lg bg-amber-50 px-3 py-1.5 text-amber-800 border border-amber-200">
              মাসিক: {analytics.monthly}
            </span>
            <span className="rounded-lg bg-slate-800 px-3 py-1.5 text-white">
              মোট ভিজিটর: {analytics.total}
            </span>
          </div>
        )}
      </div>

      {loadError && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{loadError}</p>}
      <Paper className="p-6 rounded-2xl border border-slate-200">
        <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField label="প্রতিষ্ঠানের নাম" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <TextField label="সংক্ষিপ্ত নাম" value={form.short_name} onChange={(e) => setForm({ ...form, short_name: e.target.value })} />
          <TextField label="EIIN নম্বর" value={form.eiin} onChange={(e) => setForm({ ...form, eiin: e.target.value })} />
          <TextField label="স্থাপিত সাল (ESTD)" type="number" value={form.estd_year} onChange={(e) => setForm({ ...form, estd_year: e.target.value })} />
          <TextField label="ইমেইল" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <TextField label="ফোন নম্বর" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <TextField label="ওয়েবসাইট URL" value={form.website_url} onChange={(e) => setForm({ ...form, website_url: e.target.value })} />
          <TextField label="Google Play অ্যাপ লিংক" value={form.google_play_url} onChange={(e) => setForm({ ...form, google_play_url: e.target.value })} />
          <TextField label="প্রতিষ্ঠানের লোগো URL" value={form.logo_url} onChange={(e) => setForm({ ...form, logo_url: e.target.value })} />
          <TextField label="ক্রেস্ট / ওয়াটারমার্ক URL" value={form.crest_watermark_url} onChange={(e) => setForm({ ...form, crest_watermark_url: e.target.value })} />
          <TextField label="ক্যাম্পাস ভিডিও URL" value={form.campus_video_url} onChange={(e) => setForm({ ...form, campus_video_url: e.target.value })} />
          <TextField className="md:col-span-2" label="ঠিকানা" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <TextField className="md:col-span-2" multiline rows={2} label="চেয়ারম্যানের বাণী" value={form.chairman_speech} onChange={(e) => setForm({ ...form, chairman_speech: e.target.value })} />
          <TextField className="md:col-span-2" multiline rows={2} label="ডিরেক্টরের বাণী" value={form.director_speech} onChange={(e) => setForm({ ...form, director_speech: e.target.value })} />
          <TextField className="md:col-span-2" multiline rows={2} label="প্রিন্সিপালের বাণী" value={form.principal_speech} onChange={(e) => setForm({ ...form, principal_speech: e.target.value })} />
          <TextField className="md:col-span-2" multiline minRows={5} label="হিরো ব্যানার JSON (array)" helperText='যেমন: [{"title":"Welcome","subtitle":"...","image_url":"https://..."}]' value={form.hero_banners} onChange={(e) => setForm({ ...form, hero_banners: e.target.value })} />
          <TextField className="md:col-span-2" multiline minRows={5} label="ফটো গ্যালারি JSON (array)" helperText='যেমন: [{"title":"Science Fair","image_url":"https://..."}]' value={form.photo_galleries} onChange={(e) => setForm({ ...form, photo_galleries: e.target.value })} />

          <div className="md:col-span-2 flex justify-end">
            <Button type="submit" variant="contained" startIcon={<FaSave />}>
              তথ্য সংরক্ষণ করুন
            </Button>
          </div>
        </form>
      </Paper>
    </div>
  );
}
