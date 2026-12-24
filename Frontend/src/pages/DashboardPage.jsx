import { useEffect, useState } from 'react';
import { CircularProgress, Paper } from '@mui/material';
import {
  FaBook,
  FaBoxes,
  FaBullhorn,
  FaCalendarCheck,
  FaCertificate,
  FaCoins,
  FaFileInvoiceDollar,
  FaGlobe,
  FaMobileAlt,
  FaSms,
  FaUserCheck,
  FaUserGraduate,
  FaUserPlus,
  FaUserShield,
  FaUserTie,
} from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const STAFF_ROLES = ['admin', 'principal', 'accountant', 'teacher'];
const FINANCE_ROLES = ['admin', 'principal', 'accountant'];

// সাইডবারের সব মডিউল। roles না থাকলে সবাই দেখবে।
// TODO লেখা path গুলো অনুমান করা, আপনার রাউট ফাইলের সাথে মিলিয়ে নিন।
const MODULES = [
  { label: 'ওয়েবসাইট CMS ও প্রতিষ্ঠান', icon: FaGlobe, to: '/portal/cms' },
  { label: 'একাডেমিক, রুটিন ও প্রমোশন', icon: FaBook, to: '/portal/academic' }, // TODO
  { label: 'এডমিশন ম্যানেজমেন্ট', icon: FaUserPlus, to: '/portal/admissions' }, // TODO
  { label: 'স্টুডেন্ট ও আইডি কার্ড', icon: FaUserGraduate, to: '/portal/students', roles: STAFF_ROLES },
  { label: 'এমপ্লয়ী ও পেরোল', icon: FaUserTie, to: '/portal/hr', roles: STAFF_ROLES },
  { label: 'উপস্থিতি ও লিভ ম্যানেজমেন্ট', icon: FaCalendarCheck, to: '/portal/attendance' },
  { label: 'পরীক্ষা, মার্কস ও রেজাল্ট', icon: FaUserCheck, to: '/portal/exams' },
  { label: 'ফি কালেকশন ও অনলাইন পেমেন্ট', icon: FaFileInvoiceDollar, to: '/portal/fees' },
  { label: 'একাউন্টস ও ডে বুক রিপোর্ট', icon: FaCoins, to: '/portal/accounts', roles: FINANCE_ROLES },
  { label: 'ইনভেন্টরি ও এসেট', icon: FaBoxes, to: '/portal/inventory', roles: FINANCE_ROLES }, // TODO
  { label: 'টিসি, টেস্টিমোনিয়াল ও প্রত্যয়ন', icon: FaCertificate, to: '/portal/certificates', roles: STAFF_ROLES }, // TODO
  { label: 'নোটিশ ও এসএমএস', icon: FaSms, to: '/portal/notices' }, // TODO
  { label: 'মোবাইল অ্যাপ ড্যাশবোর্ড', icon: FaMobileAlt, to: '/portal/mobile-app', roles: ['admin'] }, // TODO
  { label: 'ইউজার ও অ্যাক্সেস', icon: FaUserShield, to: '/portal/users', roles: ['admin'] }, // TODO
];

const bn = (n) => Number(n || 0).toLocaleString('bn-BD');

export default function DashboardPage() {
  const { user, hasRole } = useAuth();
  const { showToast } = useToast();
  const [stats, setStats] = useState({
    students: null,
    employees: null,
    visitors: null,
    closingBalance: null,
  });
  const [notices, setNotices] = useState(null);
  const [loading, setLoading] = useState(true);

  const isStaff = hasRole(...STAFF_ROLES);
  const isFinance = hasRole(...FINANCE_ROLES);

  useEffect(() => {
    async function load() {
      setLoading(true);

      // একটি রিকোয়েস্ট ব্যর্থ হলেও বাকিগুলো লোড হবে
      const request = async (url, errorMessage) => {
        try {
          const res = await api.get(url);
          return res.data;
        } catch (err) {
          showToast(err.response?.data?.detail || errorMessage, 'error');
          return null;
        }
      };

      const [inst, noticeList, students, employees, dayBook] = await Promise.all([
        request('/api/v1/institutions/current', 'প্রতিষ্ঠানের তথ্য লোড করা যায়নি।'),
        request('/api/v1/notices', 'নোটিশ লোড করা যায়নি।'),
        hasRole(...STAFF_ROLES)
          ? request('/api/v1/students', 'শিক্ষার্থীর তথ্য লোড করা যায়নি।')
          : null,
        hasRole(...STAFF_ROLES)
          ? request('/api/v1/hr/employees', 'কর্মচারীর তথ্য লোড করা যায়নি।')
          : null,
        hasRole(...FINANCE_ROLES)
          ? request('/api/v1/accounts/day-book', 'ডে বুক তথ্য লোড করা যায়নি।')
          : null,
      ]);

      // ব্যর্থ হলে null থাকবে, ভুল করে ০ দেখাবে না
      setStats({
        students: students ? students.length : null,
        employees: employees ? employees.length : null,
        visitors: inst ? inst.visitor_total || 0 : null,
        closingBalance: dayBook ? dayBook.closing_balance || 0 : null,
      });
      setNotices(noticeList);
      setLoading(false);
    }
    load();
  }, [hasRole, showToast]);

  const show = (value, prefix = '') => (value === null ? '—' : `${prefix}${bn(value)}`);

  const cards = [
    {
      title: 'মোট সক্রিয় শিক্ষার্থী',
      value: show(stats.students),
      icon: FaUserGraduate,
      to: '/portal/students',
      visible: isStaff,
    },
    {
      title: 'মোট শিক্ষক ও কর্মচারী',
      value: show(stats.employees),
      icon: FaUserTie,
      to: '/portal/hr',
      visible: isStaff,
    },
    {
      title: 'মোট হিসাব স্থিতি',
      value: show(stats.closingBalance, '৳ '),
      icon: FaCoins,
      to: '/portal/accounts',
      visible: isFinance,
    },
    {
      title: 'ওয়েব ভিজিটর',
      value: show(stats.visitors),
      icon: FaGlobe,
      to: '/portal/cms',
      visible: true,
    },
  ].filter((c) => c.visible);

  const modules = MODULES.filter((m) => !m.roles || hasRole(...m.roles));

  const today = new Date().toLocaleDateString('bn-BD', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="space-y-5">
      {loading && (
        <div className="flex items-center gap-2 text-sm text-slate-500" role="status">
          <CircularProgress size={16} /> সার্ভার থেকে তথ্য লোড হচ্ছে...
        </div>
      )}

      <div>
        <h2 className="text-2xl font-bold text-slate-900">স্বাগতম, {user?.full_name}</h2>
        <p className="text-sm text-slate-600">{today}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(({ title, value, icon: Icon, to }) => (
          <Link key={title} to={to}>
            <Paper
              elevation={0}
              className="flex items-center justify-between rounded-2xl border border-slate-200 p-5 transition hover:border-teal-500"
            >
              <div>
                <p className="text-sm text-slate-600">{title}</p>
                <p className="mt-1 text-3xl font-bold text-slate-900">{value}</p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <Icon className="text-xl" aria-hidden="true" />
              </div>
            </Paper>
          </Link>
        ))}
      </div>

      <section>
        <h3 className="mb-3 text-lg font-bold text-slate-900">সব মডিউল</h3>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
          {modules.map(({ label, icon: Icon, to }) => (
            <Link
              key={to}
              to={to}
              className="flex flex-col items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-center transition hover:border-teal-500 hover:shadow-md"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <Icon className="text-xl" aria-hidden="true" />
              </span>
              <span className="text-sm font-semibold text-slate-800">{label}</span>
            </Link>
          ))}
        </div>
      </section>

      <Paper elevation={0} className="rounded-2xl border border-slate-200 p-5">
        <h3 className="mb-2 flex items-center gap-2 text-lg font-bold text-slate-900">
          <FaBullhorn className="text-teal-700" aria-hidden="true" /> সাম্প্রতিক নোটিশ
        </h3>
        {notices?.length ? (
          <ul className="divide-y divide-slate-200">
            {notices.slice(0, 5).map((notice) => (
              <li key={notice.id} className="py-3 text-sm text-slate-700">
                {notice.title}
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-3 text-sm text-slate-500">
            {loading ? 'লোড হচ্ছে...' : notices ? 'কোনো নোটিশ নেই।' : 'নোটিশ পাওয়া যায়নি।'}
          </p>
        )}
      </Paper>
    </div>
  );
}