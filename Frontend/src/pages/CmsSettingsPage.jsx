import { useEffect, useState } from 'react';
import { Button, Paper, TextField } from '@mui/material';
import {
  FaBuilding,
  FaChartLine,
  FaCode,
  FaGlobe,
  FaImages,
  FaLink,
  FaQuoteLeft,
  FaSave,
} from 'react-icons/fa';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';

const SETTINGS_SECTIONS = [
  { id: 'profile', label: 'প্রতিষ্ঠান প্রোফাইল', icon: FaBuilding },
  { id: 'links', label: 'লিংক ও মিডিয়া', icon: FaLink },
  { id: 'speeches', label: 'বাণী ও বার্তা', icon: FaQuoteLeft },
  { id: 'content', label: 'ব্যানার ও গ্যালারি', icon: FaImages },
];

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
  const [activeSection, setActiveSection] = useState('profile');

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

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const fieldProps = {
    fullWidth: true,
    size: 'small',
    variant: 'outlined',
  };

  return (
    <div className="space-y-5">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-teal-700 via-emerald-800 to-slate-900 p-6 text-white shadow-lg md:p-8">
        <div className="absolute -right-16 -top-20 h-60 w-60 rounded-full border-[36px] border-white/5" />
        <div className="absolute -bottom-24 right-28 h-48 w-48 rounded-full bg-amber-300/10" />
        <div className="relative flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
              <FaGlobe className="text-xl text-amber-300" />
            </div>
            <h2 className="text-2xl font-bold">ওয়েবসাইট CMS ও প্রতিষ্ঠান সেটিংস</h2>
            <p className="mt-2 text-sm leading-6 text-teal-50/90">
              পাবলিক ওয়েবসাইটের প্রতিষ্ঠান পরিচয়, যোগাযোগ, ব্যানার, বাণী ও গ্যালারি এক জায়গা থেকে নিয়ন্ত্রণ করুন।
            </p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur">
            <p className="text-xs text-teal-100">বর্তমান কনফিগারেশন</p>
            <p className="mt-1 font-bold">{form.name || 'প্রতিষ্ঠানের নাম পাওয়া যায়নি'}</p>
          </div>
        </div>
      </section>

      {analytics && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { label: 'আজকের ভিজিটর', value: analytics.today, color: 'text-teal-700', bg: 'bg-teal-50' },
            { label: 'সাপ্তাহিক ভিজিটর', value: analytics.weekly, color: 'text-sky-700', bg: 'bg-sky-50' },
            { label: 'মাসিক ভিজিটর', value: analytics.monthly, color: 'text-amber-700', bg: 'bg-amber-50' },
            { label: 'সর্বমোট ভিজিটর', value: analytics.total, color: 'text-indigo-700', bg: 'bg-indigo-50' },
          ].map((item) => (
            <Paper key={item.label} className="rounded-2xl border border-slate-200 p-4">
              <div className={`mb-3 flex h-9 w-9 items-center justify-center rounded-xl ${item.bg} ${item.color}`}>
                <FaChartLine />
              </div>
              <p className="text-xs font-medium text-slate-500">{item.label}</p>
              <p className="mt-1 text-2xl font-bold text-slate-800">{item.value}</p>
            </Paper>
          ))}
        </div>
      )}

      {loadError && (
        <p role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {loadError}
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-[240px_minmax(0,1fr)]">
        <Paper className="h-fit rounded-2xl border border-slate-200 p-3 lg:sticky lg:top-24">
          <div className="px-3 pb-3 pt-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">সেটিংস মেনু</p>
          </div>
          <nav className="grid gap-1 sm:grid-cols-2 lg:grid-cols-1" aria-label="সেটিংস বিভাগ">
            {SETTINGS_SECTIONS.map((section) => {
              const Icon = section.icon;
              const active = activeSection === section.id;
              return (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => setActiveSection(section.id)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${
                    active
                      ? 'bg-teal-700 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-teal-800'
                  }`}
                >
                  <Icon className={active ? 'text-amber-300' : 'text-teal-700'} />
                  <span>{section.label}</span>
                </button>
              );
            })}
          </nav>
        </Paper>

        <Paper className="overflow-hidden rounded-2xl border border-slate-200">
          <form onSubmit={handleSave}>
            <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-4 md:px-6">
              <h3 className="text-lg font-bold text-slate-800">
                {SETTINGS_SECTIONS.find((section) => section.id === activeSection)?.label}
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                প্রয়োজনীয় তথ্য পূরণ করে নিচের সংরক্ষণ বাটনে ক্লিক করুন।
              </p>
            </div>

            <div className="p-5 md:p-6">
              {activeSection === 'profile' && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <TextField {...fieldProps} label="প্রতিষ্ঠানের নাম" value={form.name} onChange={updateField('name')} required />
                  <TextField {...fieldProps} label="সংক্ষিপ্ত নাম" value={form.short_name} onChange={updateField('short_name')} />
                  <TextField {...fieldProps} label="EIIN নম্বর" value={form.eiin} onChange={updateField('eiin')} />
                  <TextField {...fieldProps} label="স্থাপিত সাল (ESTD)" type="number" value={form.estd_year} onChange={updateField('estd_year')} />
                  <TextField {...fieldProps} label="ইমেইল" type="email" value={form.email} onChange={updateField('email')} />
                  <TextField {...fieldProps} label="ফোন নম্বর" value={form.phone} onChange={updateField('phone')} />
                  <TextField {...fieldProps} className="md:col-span-2" label="ঠিকানা" value={form.address} onChange={updateField('address')} />
                </div>
              )}

              {activeSection === 'links' && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <TextField {...fieldProps} label="ওয়েবসাইট URL" value={form.website_url} onChange={updateField('website_url')} />
                  <TextField {...fieldProps} label="Google Play অ্যাপ লিংক" value={form.google_play_url} onChange={updateField('google_play_url')} />
                  <TextField {...fieldProps} label="প্রতিষ্ঠানের লোগো URL" value={form.logo_url} onChange={updateField('logo_url')} />
                  <TextField {...fieldProps} label="ক্রেস্ট / ওয়াটারমার্ক URL" value={form.crest_watermark_url} onChange={updateField('crest_watermark_url')} />
                  <TextField {...fieldProps} className="md:col-span-2" label="ক্যাম্পাস ভিডিও URL" value={form.campus_video_url} onChange={updateField('campus_video_url')} />
                </div>
              )}

              {activeSection === 'speeches' && (
                <div className="grid grid-cols-1 gap-4">
                  <TextField {...fieldProps} multiline rows={3} label="চেয়ারম্যানের বাণী" value={form.chairman_speech} onChange={updateField('chairman_speech')} />
                  <TextField {...fieldProps} multiline rows={3} label="ডিরেক্টরের বাণী" value={form.director_speech} onChange={updateField('director_speech')} />
                  <TextField {...fieldProps} multiline rows={3} label="প্রিন্সিপালের বাণী" value={form.principal_speech} onChange={updateField('principal_speech')} />
                </div>
              )}

              {activeSection === 'content' && (
                <div className="grid grid-cols-1 gap-5">
                  <div>
                    <div className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-700">
                      <FaCode className="text-teal-700" /> হিরো ব্যানার JSON
                    </div>
                    <TextField
                      {...fieldProps}
                      multiline
                      minRows={7}
                      label="ব্যানার array"
                      helperText='যেমন: [{"title":"Welcome","subtitle":"...","image_url":"https://..."}]'
                      value={form.hero_banners}
                      onChange={updateField('hero_banners')}
                    />
                  </div>
                  <div>
                    <div className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-700">
                      <FaCode className="text-teal-700" /> ফটো গ্যালারি JSON
                    </div>
                    <TextField
                      {...fieldProps}
                      multiline
                      minRows={7}
                      label="গ্যালারি array"
                      helperText='যেমন: [{"title":"Science Fair","image_url":"https://..."}]'
                      value={form.photo_galleries}
                      onChange={updateField('photo_galleries')}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4 md:px-6">
              <p className="hidden text-xs text-slate-500 sm:block">পরিবর্তন সংরক্ষণ করলে পাবলিক ওয়েবসাইটে প্রভাব পড়বে।</p>
              <Button type="submit" variant="contained" startIcon={<FaSave />} className="shrink-0">
                তথ্য সংরক্ষণ করুন
              </Button>
            </div>
          </form>
        </Paper>
      </div>
    </div>
  );
}
