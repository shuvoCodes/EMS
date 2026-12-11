import { useEffect, useState } from 'react';
import { CircularProgress, Paper } from '@mui/material';
import {
  FaCalendarCheck,
  FaCoins,
  FaFileInvoiceDollar,
  FaGlobe,
  FaUserGraduate,
  FaUserTie,
} from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user, hasRole } = useAuth();
  const [stats, setStats] = useState({
    students: 0,
    employees: 0,
    visitors: 0,
    closingBalance: 0,
    notices: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const next = { students: 0, employees: 0, visitors: 0, closingBalance: 0, notices: 0 };
      setLoading(true);
      try {
        const [instRes, noticeRes] = await Promise.all([
          api.get('/api/v1/institutions/current'),
          api.get('/api/v1/notices'),
        ]);
        next.visitors = instRes.data.visitor_total || 0;
        next.notices = noticeRes.data.length || 0;
      } catch {}

      if (hasRole('admin', 'principal', 'accountant', 'teacher')) {
        try {
          const stRes = await api.get('/api/v1/students');
          next.students = stRes.data.length;
        } catch {}
        try {
          const empRes = await api.get('/api/v1/hr/employees');
          next.employees = empRes.data.length;
        } catch {}
      }
      if (hasRole('admin', 'principal', 'accountant')) {
        try {
          const dbRes = await api.get('/api/v1/accounts/day-book');
          next.closingBalance = dbRes.data.closing_balance || 0;
        } catch {}
      }
      setStats(next);
      setLoading(false);
    }
    load();
  }, [hasRole]);

  const cards = [
    {
      title: 'মোট সক্রিয় শিক্ষার্থী',
      value: stats.students,
      icon: FaUserGraduate,
      color: 'bg-teal-600',
      to: '/portal/students',
    },
    {
      title: 'মোট শিক্ষক ও কর্মচারী',
      value: stats.employees,
      icon: FaUserTie,
      color: 'bg-indigo-600',
      to: '/portal/hr',
    },
    {
      title: 'সর্বমোট ওয়েব ভিজিটর',
      value: stats.visitors,
      icon: FaGlobe,
      color: 'bg-amber-600',
      to: '/portal/cms',
    },
    {
      title: 'মোট হিসাব স্থিতি (টাকা)',
      value: `৳ ${stats.closingBalance.toLocaleString()}`,
      icon: FaCoins,
      color: 'bg-emerald-700',
      to: '/portal/accounts',
    },
  ];

  return (
    <div className="space-y-6">
      {loading && <div className="flex items-center gap-2 text-sm text-slate-500" role="status"><CircularProgress size={16} /> সার্ভার থেকে তথ্য লোড হচ্ছে...</div>}
      <div className="rounded-2xl bg-gradient-to-r from-teal-700 to-slate-900 p-6 text-white shadow-md">
        <h2 className="text-2xl font-bold">স্বাগতম, {user?.full_name}</h2>
        <p className="text-sm text-teal-100 mt-1">
          এডু এক্সপার্ট সমন্বিত পোর্টালে আপনার দৈনন্দিন একাডেমিক, উপস্থিতি, ফি ও একাউন্টস কার্যক্রম পরিচালনা করুন।
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link key={c.title} to={c.to}>
              <Paper className="p-5 rounded-2xl border border-slate-200 hover:border-teal-400 transition flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500">{c.title}</p>
                  <p className="text-2xl font-bold text-slate-800 mt-1">{c.value}</p>
                </div>
                <div className={`h-12 w-12 rounded-xl ${c.color} text-white flex items-center justify-center`}>
                  <Icon className="text-xl" />
                </div>
              </Paper>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link to="/portal/fees" className="rounded-2xl bg-white p-5 border border-slate-200 hover:shadow-md transition">
          <FaFileInvoiceDollar className="text-2xl text-teal-700 mb-2" />
          <h3 className="font-bold text-slate-800">কুইক ফি কালেকশন ও স্লিপ</h3>
          <p className="text-xs text-slate-500 mt-1">
            নগদ অথবা বিকাশ/নগদ/সেলফিন/এসএসএলকমার্জ পেমেন্ট গ্রহণ ও ডুয়েল-কপি স্লিপ প্রিন্ট করুন।
          </p>
        </Link>
        <Link to="/portal/attendance" className="rounded-2xl bg-white p-5 border border-slate-200 hover:shadow-md transition">
          <FaCalendarCheck className="text-2xl text-amber-600 mb-2" />
          <h3 className="font-bold text-slate-800">উপস্থিতি ও লিভ ম্যানেজমেন্ট</h3>
          <p className="text-xs text-slate-500 mt-1">
            শিক্ষার্থী হাজিরা, গত ৩ দিনের পরিসংখ্যান, কর্মচারী সেলফ পাঞ্চ ও ছুটির আবেদন অনুমোদন।
          </p>
        </Link>
        <Link to="/portal/exams" className="rounded-2xl bg-white p-5 border border-slate-200 hover:shadow-md transition">
          <FaUserGraduate className="text-2xl text-indigo-700 mb-2" />
          <h3 className="font-bold text-slate-800">পরীক্ষা, মার্কশিট ও টেব্যুলেশন</h3>
          <p className="text-xs text-slate-500 mt-1">
            নম্বর এন্ট্রি, অটো GPA/মেধাক্রম, এডমিট কার্ড, ৪-আপ সিট প্ল্যান এবং টেব্যুলেশন PDF।
          </p>
        </Link>
      </div>
    </div>
  );
}
