import { useEffect, useRef, useState } from 'react';
import { Button, Chip } from '@mui/material';
import {
  FaAward,
  FaBookOpen,
  FaBullhorn,
  FaChartLine,
  FaEnvelope,
  FaFacebook,
  FaFlask,
  FaGooglePlay,
  FaGraduationCap,
  FaMapMarkerAlt,
  FaMosque,
  FaPhoneAlt,
  FaSchool,
  FaSignInAlt,
  FaUserGraduate,
  FaUsers,
  FaVideo,
  FaYoutube,
} from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { api } from '../api/client';

const IMPORTANT_LINKS = [
  { label: 'বাংলাদেশ জাতীয় তথ্য বাতায়ন', url: 'https://bangladesh.gov.bd' },
  { label: 'শিক্ষা মন্ত্রণালয়', url: 'https://moedu.gov.bd' },
  { label: 'মাধ্যমিক ও উচ্চশিক্ষা বোর্ড, ঢাকা', url: 'https://dhakaeducationboard.gov.bd' },
  { label: 'জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (NCTB)', url: 'https://nctb.gov.bd' },
  { label: 'জাতীয় বিশ্ববিদ্যালয়', url: 'https://www.nu.ac.bd' },
  { label: 'জাতীয় শিক্ষানীতি ২০১০', url: 'https://moedu.gov.bd' },
];

export default function PublicWebsitePage() {
  const [cms, setCms] = useState(null);
  const [notices, setNotices] = useState([]);
  const loadedInstitutionCode = useRef(null);
  const institutionCode =
    new URLSearchParams(window.location.search).get('institution') ||
    import.meta.env.VITE_INSTITUTION_CODE ||
    'EDU-EXPERT-DEMO';

  useEffect(() => {
    if (loadedInstitutionCode.current === institutionCode) return;
    loadedInstitutionCode.current = institutionCode;
    api
      .get(`/api/v1/institutions/public/${encodeURIComponent(institutionCode)}`)
      .then((res) => setCms(res.data))
      .catch(() => {});
    api
      .get(`/api/v1/notices/public/${encodeURIComponent(institutionCode)}`)
      .then((res) => setNotices(res.data))
      .catch(() => {});
  }, [institutionCode]);

  const instName = cms?.name || 'এডু এক্সপার্ট মডেল স্কুল অ্যান্ড কলেজ';
  const tickerItems =
    notices.length > 0
      ? notices.map((n) => n.title)
      : [
          '২০২৬ শিক্ষাবর্ষের ভর্তি কার্যক্রম চলছে — অনলাইনে আবেদন করুন।',
          'বিকাশ, নগদ, সেলফিন এবং এসএসএলকমার্জ-এর মাধ্যমে অনলাইন ফি পরিশোধ সুবিধা চালু রয়েছে।',
        ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Utility Bar */}
      <div className="bg-slate-900 text-slate-200 text-xs">
        <div className="mx-auto max-w-7xl px-4 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <FaEnvelope className="text-teal-400" /> {cms?.email || 'info@eduexpert24.com'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <FaPhoneAlt className="text-teal-400" /> {cms?.phone || '+৮৮ ০১৮৩৯ ৩০ ৪১ ৬১'}
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-amber-300">
              EIIN: {cms?.eiin || '১০৪৫৯৯'} | স্থাপিত: {cms?.estd_year || '২০০৭'}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <a href="#gallery" className="hover:text-teal-300 transition">
              <FaFacebook />
            </a>
            <a href="#campus-video" className="hover:text-teal-300 transition">
              <FaYoutube />
            </a>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3 py-1 font-semibold text-white hover:bg-teal-500 transition"
            >
              <FaSignInAlt /> পোর্টাল লগইন
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 py-3 flex flex-wrap items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3">
            {cms?.logo_url ? (
              <img src={cms.logo_url} alt={`${instName} logo`} className="h-11 w-11 rounded-xl object-contain" />
            ) : (
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-700 text-white shadow">
                <FaGraduationCap className="text-2xl text-amber-300" />
              </div>
            )}
            <div>
              <h1 className="text-lg font-bold text-slate-900 leading-tight">{instName}</h1>
              <p className="text-xs text-teal-700 font-medium">{cms?.short_name || 'এডু এক্সপার্ট — পূর্ণাঙ্গ এডুকেশন ম্যানেজমেন্ট সিস্টেম'}</p>
            </div>
          </Link>

          <nav className="flex flex-wrap items-center gap-4 text-sm font-semibold text-slate-700">
            <a href="#home" className="hover:text-teal-700">হোম</a>
            <a href="#about" className="hover:text-teal-700">আমাদের সম্পর্কে</a>
            <a href="#academic" className="hover:text-teal-700">একাডেমিক</a>
            <a href="#why-us" className="hover:text-teal-700">কেন আমরাই সেরা</a>
            <a href="#gallery" className="hover:text-teal-700">গ্যালারি</a>
            <a href="#notices" className="hover:text-teal-700">নোটিশ</a>
            <Link to="/online-result" className="text-teal-700 hover:underline">
              অনলাইন রেজাল্ট
            </Link>
            <Link
              to="/login"
              className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 transition"
            >
              ভর্তি ও ড্যাশবোর্ড
            </Link>
          </nav>
        </div>
      </header>

      {/* Latest Notice Ticker */}
      <div className="bg-teal-800 text-white py-2 overflow-hidden border-b border-teal-900">
        <div className="mx-auto max-w-7xl px-4 flex items-center gap-3">
          <span className="shrink-0 inline-flex items-center gap-1.5 rounded-md bg-amber-400 px-2.5 py-0.5 text-xs font-bold text-slate-950">
            <FaBullhorn /> সর্বশেষ নোটিশ
          </span>
          <div className="overflow-hidden flex-1">
            <div className="animate-ticker text-sm font-medium gap-12">
              {tickerItems.concat(tickerItems).map((item, idx) => (
                <span key={idx} className="inline-flex items-center gap-2 mr-10">
                  ★ {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Hero Banner & Notice Board Box */}
      <section id="home" className="mx-auto max-w-7xl px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-teal-700 via-teal-800 to-slate-900 p-8 text-white shadow-xl md:p-10 lg:col-span-2">
          {cms?.hero_banners?.[0]?.image_url && (
            <img
              src={cms.hero_banners[0].image_url}
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-25"
            />
          )}
          <div className="relative z-10">
            <Chip
              label="ডিজিটাল শিক্ষা প্রতিষ্ঠান প্ল্যাটফর্ম"
              sx={{ bgcolor: 'rgba(255,255,255,0.15)', color: '#fde68a', fontWeight: 700, mb: 2 }}
            />
            <h2 className="text-3xl md:text-4xl font-bold leading-snug">
              {cms?.hero_banners?.[0]?.title || `স্বাগতম ${instName}`}
            </h2>
            <p className="mt-4 text-sm md:text-base text-teal-100 leading-relaxed">
              {cms?.hero_banners?.[0]?.subtitle ||
                'প্রতিষ্ঠানের ডাইনামিক ওয়েবসাইট, শিক্ষক ও শিক্ষার্থী মোবাইল অ্যাপ, অনলাইন ফি কালেকশন, ফলাফল প্রক্রিয়াকরণ, ডে বুক একাউন্টিং ও সরকারি সার্টিফিকেট প্রিন্টিংয়ের পূর্ণাঙ্গ সমাধান।'}
            </p>
          </div>
          <div className="relative z-10 mt-8 flex flex-wrap gap-3">
            <Link to="/login">
              <Button variant="contained" sx={{ bgcolor: '#f59e0b', color: '#0f172a', fontWeight: 700, px: 3, py: 1.2 }}>
                অ্যাডমিন / শিক্ষক পোর্টালে প্রবেশ
              </Button>
            </Link>
            <Link to="/online-result">
              <Button variant="outlined" sx={{ borderColor: '#99f6e4', color: '#ffffff', px: 3, py: 1.2 }}>
                অনলাইন রেজাল্ট দেখুন
              </Button>
            </Link>
          </div>
        </div>

        {/* Notice Board Box */}
        <div id="notices" className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <FaBullhorn className="text-teal-700" /> নোটিশ বোর্ড
              </h3>
              <span className="text-xs font-semibold text-teal-700">লাইভ আপডেট</span>
            </div>
            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {notices.length > 0 ? (
                notices.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-xl bg-slate-50 p-3 border border-slate-100 hover:border-teal-300 transition"
                  >
                    <p className="text-sm font-semibold text-slate-800">{n.title}</p>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{n.content}</p>
                  </div>
                ))
              ) : (
                <div className="rounded-xl bg-slate-50 p-4 text-xs text-slate-600">
                  বর্তমানে প্রকাশিত সকল জরুরি বিজ্ঞপ্তি ও পরীক্ষার সময়সূচি এখানে প্রদর্শিত হবে।
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>শিক্ষার্থী ও অভিভাবক কর্নার</span>
            <Link to="/login" className="font-semibold text-teal-700 hover:underline">
              ফি পেমেন্ট করুন →
            </Link>
          </div>
        </div>
      </section>

      {/* Program Highlights */}
      <section id="academic" className="mx-auto max-w-7xl px-4 py-8">
        <div className="text-center mb-6">
          <h3 className="text-2xl font-bold text-slate-800">আমাদের একাডেমিক বিভাগসমূহ</h3>
          <p className="text-sm text-slate-500 mt-1">
            প্লে-গ্রুপ থেকে দ্বাদশ শ্রেণি পর্যন্ত মানসম্মত ও সুশৃঙ্খল পাঠদান কার্যক্রম
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-sm">
            <FaBookOpen className="text-3xl text-teal-700 mb-3" />
            <h4 className="text-lg font-bold text-slate-800">ন্যাশনাল কারিকুলাম ইংলিশ ভার্সন</h4>
            <p className="text-sm text-slate-600 mt-2">
              প্লে-গ্রুপ থেকে অষ্টম/দশম শ্রেণি পর্যন্ত জাতীয় শিক্ষাক্রম অনুযায়ী আধুনিক ইংরেজি ভার্সন পাঠদান।
            </p>
          </div>
          <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-sm">
            <FaMosque className="text-3xl text-amber-600 mb-3" />
            <h4 className="text-lg font-bold text-slate-800">আরবি, তাজবিদ ও হিফজ বিভাগ</h4>
            <p className="text-sm text-slate-600 mt-2">
              সহীহ তাজবিদ, নৈতিক শিক্ষা এবং পৃথক হিফজ ও প্রি-হিফজ টিউশন ব্যবস্থাপনা।
            </p>
          </div>
          <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-sm">
            <FaUsers className="text-3xl text-indigo-700 mb-3" />
            <h4 className="text-lg font-bold text-slate-800">বালক ও বালিকাদের পৃথক শাখা</h4>
            <p className="text-sm text-slate-600 mt-2">
              তৃতীয় শ্রেণি থেকে বালক ও বালিকাদের জন্য সম্পূর্ণ পৃথক শ্রেণিকক্ষ ও শিফট ব্যবস্থা।
            </p>
          </div>
        </div>
      </section>

      {/* Why are we different? 3-Card Section */}
      <section id="why-us" className="bg-white border-y border-slate-200 py-10">
        <div className="mx-auto max-w-7xl px-4">
          <div className="text-center mb-8">
            <h3 className="text-2xl font-bold text-slate-800">কেন আমরা ব্যতিক্রম?</h3>
            <p className="text-sm text-slate-500 mt-1">আধুনিক অবকাঠামো ও ব্যবহারিক শিক্ষার সমন্বয়</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl bg-teal-50/70 p-6 border border-teal-100">
              <FaSchool className="text-3xl text-teal-700 mb-3" />
              <h4 className="text-lg font-bold text-slate-800">সুপরিসর ফিজিক্যাল ক্যাম্পাস</h4>
              <p className="text-sm text-slate-600 mt-2">
                নিরাপদ, পরিচ্ছন্ন এবং মনোরম পরিবেশে সিসিটিভি নিয়ন্ত্রিত আধুনিক ক্যাম্পাস।
              </p>
            </div>
            <div className="rounded-2xl bg-amber-50/70 p-6 border border-amber-100">
              <FaUserGraduate className="text-3xl text-amber-600 mb-3" />
              <h4 className="text-lg font-bold text-slate-800">অ্যাক্টিভিটি-ভিত্তিক শিক্ষা</h4>
              <p className="text-sm text-slate-600 mt-2">
                মুখস্থবিদ্যার পরিবর্তে সৃজনশীলতা, দলীয় কাজ ও সহশিক্ষা কার্যক্রমের ওপর গুরুত্ব।
              </p>
            </div>
            <div className="rounded-2xl bg-sky-50/70 p-6 border border-sky-100">
              <FaFlask className="text-3xl text-sky-700 mb-3" />
              <h4 className="text-lg font-bold text-slate-800">বিজ্ঞান ও আইটি ল্যাব</h4>
              <p className="text-sm text-slate-600 mt-2">
                অত্যাধুনিক কম্পিউটার ল্যাব, বিজ্ঞান গবেষণাগার এবং ডিজিটাল ক্লাসরুম সুবিধা।
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Leadership Messages + Campus Video & Visitor Counter */}
      <section id="about" className="mx-auto max-w-7xl px-4 py-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-sm">
            <span className="text-xs font-bold uppercase text-teal-700">চেয়ারম্যানের বাণী</span>
            <h4 className="text-lg font-bold text-slate-800 mt-1">মানসম্মত ও নৈতিক শিক্ষার অঙ্গীকার</h4>
            <p className="text-sm text-slate-600 mt-3 leading-relaxed">
              {cms?.chairman_speech ||
                'ডিজিটাল শিক্ষা ব্যবস্থাপনায় স্বচ্ছতা ও উৎকর্ষ সাধনে আমরা প্রতিশ্রুতিবদ্ধ।'}
            </p>
          </div>
          <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-sm">
            <span className="text-xs font-bold uppercase text-amber-600">প্রিন্সিপালের বাণী</span>
            <h4 className="text-lg font-bold text-slate-800 mt-1">শিক্ষার্থী ও অভিভাবকদের উদ্দেশ্যে</h4>
            <p className="text-sm text-slate-600 mt-3 leading-relaxed">
              {cms?.principal_speech ||
                'শিক্ষার্থী, শিক্ষক এবং অভিভাবকদের মধ্যে সেতুবন্ধন তৈরিই আমাদের মূল লক্ষ্য।'}
            </p>
          </div>

          {/* Photo Gallery & Campus Video Card */}
          <div id="gallery" className="md:col-span-2 rounded-2xl bg-white p-6 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <FaVideo className="text-teal-700" /> ক্যাম্পাস ভিডিও ও ফটো গ্যালারি
              </h4>
              <span className="text-xs text-slate-500">শিক্ষার্থীদের লক্ষ্য ও অর্জন</span>
            </div>
            <div className="grid grid-cols-2 gap-3 text-center text-xs font-semibold text-slate-700 sm:grid-cols-4">
              {(cms?.photo_galleries?.length
                ? cms.photo_galleries
                : ['বার্ষিক ক্রীড়া প্রতিযোগিতা', 'বিজ্ঞান মেলা ২০২৬', 'ডিজিটাল আইটি ল্যাব', 'পুরস্কার বিতরণী অনুষ্ঠান'].map((title) => ({ title }))
              ).map((photo, index) => {
                const caption = photo.title || photo.caption || `গ্যালারি ${index + 1}`;
                return (
                  <div
                    key={photo.id || `${caption}-${index}`}
                    className="rounded-xl bg-gradient-to-br from-teal-50 to-slate-100 border border-slate-200 p-4 flex flex-col items-center justify-center min-h-24"
                  >
                    {photo.image_url ? (
                      <img src={photo.image_url} alt={caption} className="mb-2 h-20 w-full rounded-lg object-cover" />
                    ) : (
                      <FaAward className="text-2xl text-amber-500 mb-2" />
                    )}
                    <span>{caption}</span>
                  </div>
                );
              })}
            </div>
            {cms?.campus_video_url && (
              <a href={cms.campus_video_url} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:underline">
                <FaVideo /> ক্যাম্পাস ভিডিও দেখুন
              </a>
            )}
          </div>
        </div>

        {/* Visitor Counter & Mobile App Distribution */}
        <div className="space-y-5">
          <div className="rounded-2xl bg-slate-900 text-white p-6 shadow-md">
            <h4 className="text-base font-bold flex items-center gap-2 text-amber-300">
              <FaChartLine /> লাইভ ভিজিটর পরিসংখ্যান
            </h4>
            <div className="grid grid-cols-2 gap-3 mt-4 text-center">
              <div className="rounded-xl bg-white/10 p-3">
                <p className="text-xs text-slate-300">আজ</p>
                <p className="text-xl font-bold">{cms?.visitor_today ?? 0}</p>
              </div>
              <div className="rounded-xl bg-white/10 p-3">
                <p className="text-xs text-slate-300">সাপ্তাহিক</p>
                <p className="text-xl font-bold">{cms?.visitor_weekly ?? 0}</p>
              </div>
              <div className="rounded-xl bg-white/10 p-3">
                <p className="text-xs text-slate-300">মাসিক</p>
                <p className="text-xl font-bold">{cms?.visitor_monthly ?? 0}</p>
              </div>
              <div className="rounded-xl bg-white/10 p-3">
                <p className="text-xs text-slate-300">সর্বমোট</p>
                <p className="text-xl font-bold text-teal-300">{cms?.visitor_total ?? 0}</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
            <h4 className="text-base font-bold text-slate-800">মোবাইল অ্যাপ ডাউনলোড করুন</h4>
            <p className="text-xs text-slate-600 mt-1">
              শিক্ষক এবং শিক্ষার্থী/অভিভাবকদের জন্য পৃথক মোবাইল অ্যাপ (Google Play)।
            </p>
            <a
              href={cms?.google_play_url || '#'}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition"
            >
              <FaGooglePlay className="text-emerald-400 text-lg" /> Google Play থেকে ডাউনলোড
            </a>
          </div>
        </div>
      </section>

      {/* Footer with Important Links & Contact Info */}
      <footer className="bg-slate-950 text-slate-300 py-10 border-t border-slate-800">
        <div className="mx-auto max-w-7xl px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h4 className="text-base font-bold text-white mb-3">এডু এক্সপার্ট (EDU EXPERT)</h4>
            <p className="text-xs leading-relaxed text-slate-400">
              একটি পূর্ণাঙ্গ এডুকেশন ম্যানেজমেন্ট সিস্টেম — ওয়েবসাইট, মোবাইল অ্যাপ, অ্যাকাউন্টিং ও
              রেজাল্ট ম্যানেজমেন্ট।
            </p>
            <p className="text-xs text-teal-400 mt-3">www.eduexpert24.com</p>
          </div>
          <div>
            <h4 className="text-base font-bold text-white mb-3">গুরুত্বপূর্ণ লিংকসমূহ</h4>
            <ul className="space-y-1.5 text-xs">
              {IMPORTANT_LINKS.map((l) => (
                <li key={l.label}>
                  <a href={l.url} target="_blank" rel="noreferrer" className="hover:text-teal-300 transition">
                    • {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="text-xs space-y-2">
            <h4 className="text-base font-bold text-white mb-3">যোগাযোগের ঠিকানা</h4>
            <p className="flex items-start gap-2">
              <FaMapMarkerAlt className="text-teal-400 mt-0.5 shrink-0" />
              <span>{cms?.address || 'চট্টগ্রাম অফিস: ৭৯২ নং বাকের ম্যানশন, ১৮ নং জাকির হোসেন রোড, খুলশী, চট্টগ্রাম'}</span>
            </p>
            <p>ইমেইল: {cms?.email || 'info@eduexpert24.com'} | মোবাইল: {cms?.phone || '+৮৮ ০১৮৩৯ ৩০ ৪১ ৬১'}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
