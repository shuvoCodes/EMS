import { useEffect, useState } from 'react';
import {
  FaAward, FaBookOpen, FaBullhorn, FaChartLine, FaEnvelope, FaFlask, FaGooglePlay,
  FaGraduationCap, FaMapMarkerAlt, FaMosque, FaPhoneAlt, FaSchool, FaSignInAlt,
  FaUserGraduate, FaUsers, FaWhatsapp,
} from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
const markazLogo = new URL('../assets/Markaz_logo.png', import.meta.url).href;

const DEV = { name: 'Shakhawat Hossain Shuvo', brand: 'ShuvoCodes', phone: '01571319320' };
const WA_URL = `https://wa.me/88${DEV.phone}?text=${encodeURIComponent('আসসালামু আলাইকুম, আপনার ডেমো ওয়েবসাইটটি দেখে যোগাযোগ করছি।')}`;

const LINKS = [
  ['বাংলাদেশ জাতীয় তথ্য বাতায়ন', 'https://bangladesh.gov.bd'],
  ['শিক্ষা মন্ত্রণালয়', 'https://moedu.gov.bd'],
  ['ঢাকা শিক্ষা বোর্ড', 'https://dhakaeducationboard.gov.bd'],
  ['জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (NCTB)', 'https://nctb.gov.bd'],
  ['জাতীয় বিশ্ববিদ্যালয়', 'https://www.nu.ac.bd'],
  ['জাতীয় শিক্ষানীতি ২০১০', 'https://moedu.gov.bd'],
];
const NAV = [['#about', 'আমাদের সম্পর্কে'], ['#academic', 'একাডেমিক'], ['#why-us', 'বৈশিষ্ট্য'], ['#gallery', 'গ্যালারি'], ['#notices', 'নোটিশ']];
const PROGRAMS = [
  [FaBookOpen, 'ন্যাশনাল কারিকুলাম ইংলিশ ভার্সন', 'প্লে-গ্রুপ থেকে অষ্টম/দশম শ্রেণি পর্যন্ত জাতীয় শিক্ষাক্রম অনুযায়ী আধুনিক ইংরেজি ভার্সন পাঠদান।'],
  [FaMosque, 'আরবি, তাজবিদ ও হিফজ বিভাগ', 'সহীহ তাজবিদ, নৈতিক শিক্ষা এবং পৃথক হিফজ ও প্রি-হিফজ টিউশন ব্যবস্থাপনা।'],
  [FaUsers, 'বালক ও বালিকাদের পৃথক শাখা', 'তৃতীয় শ্রেণি থেকে সম্পূর্ণ পৃথক শ্রেণিকক্ষ ও শিফট ব্যবস্থা।'],
];
const FEATURES = [
  [FaSchool, 'সুপরিসর ক্যাম্পাস', 'নিরাপদ, পরিচ্ছন্ন ও সিসিটিভি নিয়ন্ত্রিত আধুনিক ক্যাম্পাস।'],
  [FaUserGraduate, 'অ্যাক্টিভিটি-ভিত্তিক শিক্ষা', 'সৃজনশীলতা, দলীয় কাজ ও সহশিক্ষা কার্যক্রমে গুরুত্ব।'],
  [FaFlask, 'বিজ্ঞান ও আইটি ল্যাব', 'কম্পিউটার ল্যাব, বিজ্ঞান গবেষণাগার ও ডিজিটাল ক্লাসরুম।'],
];

const card = 'rounded-2xl border border-slate-200 bg-white p-6';
const btn = 'inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400';
const Title = ({ children }) => (
  <h3 className="mb-6 border-l-4 border-amber-500 pl-3 text-2xl font-bold text-emerald-950">{children}</h3>
);

export default function PublicWebsitePage() {
  const { showToast } = useToast();
  const [notices, setNotices] = useState([]);

  useEffect(() => {
    let active = true;
    api.get('/api/v1/notices/public')
      .then((res) => { if (active) setNotices(Array.isArray(res.data) ? res.data : []); })
      .catch((err) => { if (active) showToast(err.response?.data?.detail || 'নোটিশ লোড করা যায়নি।', 'error'); });
    return () => { active = false; };
  }, [showToast]);

  const name = 'মারকাযুল উলূম আল ইসলামিয়া ঢাকা';
  const email = 'demo@example.com';
  const phone = '012365478932';
  const ticker = notices.length
    ? notices.map((n) => n.title)
    : ['২০২৭ শিক্ষাবর্ষের ভর্তি কার্যক্রম চলছে, অনলাইনে আবেদন করুন।', 'বিকাশ, নগদ, সেলফিন ও এসএসএলকমার্জে অনলাইন ফি পরিশোধ করা যায়।'];
  const gallery = ['বার্ষিক ক্রীড়া প্রতিযোগিতা', 'বিজ্ঞান মেলা', 'ডিজিটাল আইটি ল্যাব', 'পুরস্কার বিতরণী'].map((title) => ({ title }));

  return (
    <div className="site min-h-screen bg-stone-50 text-slate-800">
      <style>{`.site{font-family:'Kalpurush',sans-serif;scroll-behavior:smooth} .site section[id],#notices{scroll-margin-top:90px}`}</style>

      <div className="bg-emerald-950 text-xs text-emerald-100">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-2 px-4 py-2">
          <div className="flex flex-wrap gap-4">
            <span className="flex items-center gap-1.5"><FaEnvelope /> {email}</span>
            <a href={`tel:${phone}`} className="flex items-center gap-1.5"><FaPhoneAlt /> {phone}</a>
          </div>
          <span className="text-amber-300">EIIN: {'১০৪৫৯৯'}, স্থাপিত: {'২০০৭'}</span>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-0.5">
              <img
                src={markazLogo}
                alt="Markajul Uloom Al Islamia Dhaka"
                className="h-full w-full object-contain"
              />
            </div>
            <span>
              <h1 className="text-lg font-bold leading-tight text-emerald-950">{name}</h1>
              <span className="text-xs text-slate-500">শিক্ষা, শৃঙ্খলা ও নৈতিকতা</span>
            </span>
          </Link>
          <nav className="flex flex-wrap items-center gap-4 text-sm font-semibold">
            {NAV.map(([href, label]) => <a key={href} href={href} className="hover:text-emerald-700">{label}</a>)}
            <Link to="/online-result" className="hover:text-emerald-700">অনলাইন রেজাল্ট</Link>
            <Link to="/login" className={`${btn} !py-2 bg-emerald-800 text-white hover:bg-emerald-700`}><FaSignInAlt /> পোর্টাল লগইন</Link>
          </nav>
        </div>
      </header>

      <div className="flex items-center gap-3 overflow-hidden bg-amber-400 px-4 py-2 text-sm font-semibold text-emerald-950">
        <span className="flex shrink-0 items-center gap-1.5 font-bold"><FaBullhorn /> সর্বশেষ নোটিশ</span>
        <div className="flex-1 overflow-hidden">
          <div className="animate-ticker">
            {[...ticker, ...ticker].map((t, i) => <span key={i} className="mr-12 inline-block">★ {t}</span>)}
          </div>
        </div>
      </div>

      <section id="home" className="mx-auto grid max-w-7xl gap-6 px-4 py-8 lg:grid-cols-3">
        <div className="relative overflow-hidden rounded-3xl bg-emerald-900 p-8 text-white md:p-14 lg:col-span-2">
          <div className="relative">
            <h2 className="text-3xl font-bold leading-snug md:text-5xl md:leading-snug">স্বাগতম {name}</h2>
            <p className="mt-5 max-w-xl leading-relaxed text-emerald-100">
              অনলাইন ভর্তি, ফি পরিশোধ, ফলাফল ও নোটিশ, সবকিছু এক জায়গায়।
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/login" className={`${btn} bg-amber-400 text-emerald-950 hover:bg-amber-300`}>পোর্টালে প্রবেশ করুন</Link>
              <Link to="/online-result" className={`${btn} border border-emerald-300 hover:bg-white/10`}>রেজাল্ট দেখুন</Link>
            </div>
          </div>
        </div>

        <div id="notices" className={`${card} flex flex-col`}>
          <Title>নোটিশ বোর্ড</Title>
          <div className="max-h-72 flex-1 divide-y divide-slate-100 overflow-y-auto">
            {notices.length ? notices.map((n) => (
              <div key={n.id} className="py-3">
                <p className="text-sm font-semibold">{n.title}</p>
                <p className="mt-1 line-clamp-2 text-xs text-slate-500">{n.content}</p>
              </div>
            )) : <p className="text-sm text-slate-500">নতুন নোটিশ প্রকাশ হলে এখানে দেখা যাবে।</p>}
          </div>
          <Link to="/login" className="mt-4 text-sm font-bold text-emerald-700 hover:underline">ফি পেমেন্ট করুন</Link>
        </div>
      </section>

      <section id="academic" className="mx-auto max-w-7xl px-4 py-8">
        <Title>একাডেমিক বিভাগসমূহ</Title>
        <div className="grid gap-5 md:grid-cols-3">
          {PROGRAMS.map(([Icon, title, text]) => (
            <div key={title} className={`${card} border-t-4 border-t-emerald-800`}>
              <Icon className="mb-3 text-3xl text-emerald-800" />
              <h4 className="text-lg font-bold">{title}</h4>
              <p className="mt-2 text-sm text-slate-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="why-us" className="bg-emerald-950 py-10 text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 md:grid-cols-3">
          {FEATURES.map(([Icon, title, text]) => (
            <div key={title} className="flex gap-4">
              <Icon className="shrink-0 text-3xl text-amber-300" />
              <div>
                <h4 className="text-lg font-bold">{title}</h4>
                <p className="mt-1 text-sm text-emerald-100">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="about" className="mx-auto grid max-w-7xl gap-5 px-4 py-10 md:grid-cols-2">
        {[
          ['চেয়ারম্যানের বাণী', 'শিক্ষা ব্যবস্থাপনায় স্বচ্ছতা ও উৎকর্ষ সাধনে আমরা প্রতিশ্রুতিবদ্ধ।'],
          ['প্রিন্সিপালের বাণী', 'শিক্ষার্থী, শিক্ষক ও অভিভাবকদের মধ্যে সেতুবন্ধন তৈরিই আমাদের লক্ষ্য।'],
        ].map(([title, text]) => (
          <div key={title} className={card}>
            <h4 className="text-lg font-bold text-emerald-950">{title}</h4>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">{text}</p>
          </div>
        ))}
      </section>

      <section id="gallery" className="mx-auto max-w-7xl px-4 pb-8">
        <Title>ক্যাম্পাস গ্যালারি</Title>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {gallery.map((p, i) => {
            const caption = p.title || p.caption || `গ্যালারি ${i + 1}`;
            return (
              <figure key={p.id || i} className="overflow-hidden rounded-2xl border border-slate-200 bg-white text-center">
                <div className="grid h-36 place-items-center bg-emerald-50 text-3xl text-amber-500"><FaAward /></div>
                <figcaption className="p-3 text-sm font-semibold">{caption}</figcaption>
              </figure>
            );
          })}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-5 px-4 pb-10 lg:grid-cols-3">
        <div className={`${card} lg:col-span-2`}>
          <h4 className="flex items-center gap-2 font-bold"><FaChartLine className="text-emerald-800" /> ভিজিটর পরিসংখ্যান</h4>
          <div className="mt-4 grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
            {[['আজ', 'today'], ['সাপ্তাহিক', 'weekly'], ['মাসিক', 'monthly'], ['সর্বমোট', 'total']].map(([label, key]) => (
              <div key={key}>
                <p className="text-2xl font-bold text-emerald-900">0</p>
                <p className="text-xs text-slate-500">{label}</p>
              </div>
            ))}
          </div>
        </div>
        <div className={card}>
          <h4 className="font-bold">মোবাইল অ্যাপ</h4>
          <p className="mt-1 text-xs text-slate-500">শিক্ষক, শিক্ষার্থী ও অভিভাবকদের জন্য</p>
          <a href="#" className={`${btn} mt-4 w-full bg-slate-900 text-white`}>
            <FaGooglePlay /> Google Play থেকে ডাউনলোড
          </a>
        </div>
      </section>

      {/* Developer / demo credit */}
      <section className="bg-amber-50 py-10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-4">
          <div>
            <p className="text-sm text-slate-600">এটি একটি ডেমো ওয়েবসাইট। ডিজাইন ও ডেভেলপমেন্ট:</p>
            <h3 className="text-2xl font-bold text-emerald-950">{DEV.name}</h3>
            <p className="text-3xl italic text-amber-700" style={{ fontFamily: 'cursive' }}>{DEV.brand}</p>
          </div>
          <a href={WA_URL} target="_blank" rel="noreferrer" className={`${btn} bg-green-600 text-white hover:bg-green-700`}>
            <FaWhatsapp className="text-xl" /> WhatsApp: {DEV.phone}
          </a>
        </div>
      </section>

      <footer className="bg-emerald-950 text-sm text-emerald-100">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-3">
          <div>
            <h4 className="mb-3 font-bold text-white">{name}</h4>
            <p>ওয়েবসাইট, মোবাইল অ্যাপ, অ্যাকাউন্টিং ও রেজাল্ট ম্যানেজমেন্ট।</p>
          </div>
          <div>
            <h4 className="mb-3 font-bold text-white">গুরুত্বপূর্ণ লিংক</h4>
            {LINKS.map(([label, url]) => (
              <a key={label} href={url} target="_blank" rel="noreferrer" className="block py-0.5 hover:text-amber-300">{label}</a>
            ))}
          </div>
          <div>
            <h4 className="mb-3 font-bold text-white">যোগাযোগ</h4>
            <p className="flex gap-2"><FaMapMarkerAlt className="mt-1 shrink-0" /> ঢাকা, বাংলাদেশ</p>
            <p className="mt-2">ইমেইল: {email}</p>
            <p>মোবাইল: {phone}</p>
          </div>
        </div>
        <p className="border-t border-emerald-900 py-4 text-center text-xs">
          © {new Date().getFullYear()} {name}। Developed by <b className="text-amber-300">{DEV.brand}</b> ({DEV.name})
        </p>
      </footer>

      <a href={WA_URL} target="_blank" rel="noreferrer" aria-label="WhatsApp এ যোগাযোগ করুন"
        className="fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center rounded-full bg-green-600 text-3xl text-white shadow-lg">
        <FaWhatsapp />
      </a>
    </div>
  );
}
