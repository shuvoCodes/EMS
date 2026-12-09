import { useEffect, useState } from 'react';
import {
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Drawer,
  IconButton,
  TextField,
} from '@mui/material';
import {
  FaBars,
  FaBell,
  FaBook,
  FaBoxes,
  FaCalendarCheck,
  FaCertificate,
  FaChevronDown,
  FaCoins,
  FaFileInvoiceDollar,
  FaGlobe,
  FaGraduationCap,
  FaHome,
  FaKey,
  FaMobileAlt,
  FaSignOutAlt,
  FaSms,
  FaUserShield,
  FaUserCheck,
  FaUserGraduate,
  FaUserPlus,
  FaUserTie,
} from 'react-icons/fa';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import PopperMenu from './PopperMenu';

const ROLE_LABELS = {
  admin: 'অ্যাডমিন',
  principal: 'প্রিন্সিপাল',
  accountant: 'অ্যাকাউন্ট্যান্ট',
  teacher: 'শিক্ষক',
  student: 'শিক্ষার্থী',
  guardian: 'অভিভাবক',
};

const NAV_ITEMS = [
  { to: '/portal', label: 'ড্যাশবোর্ড ওভারভিউ', icon: FaHome, end: true, roles: ['admin', 'principal', 'accountant', 'teacher', 'student', 'guardian'] },
  { to: '/portal/cms', label: 'ওয়েবসাইট CMS ও প্রতিষ্ঠান', icon: FaGlobe, roles: ['admin', 'principal'] },
  { to: '/portal/academic', label: 'একাডেমিক, রুটিন ও প্রমোশন', icon: FaBook, roles: ['admin', 'principal', 'teacher'] },
  { to: '/portal/admissions', label: 'এডমিশন ম্যানেজমেন্ট', icon: FaUserPlus, roles: ['admin', 'principal', 'teacher', 'accountant'] },
  { to: '/portal/students', label: 'স্টুডেন্ট ও আইডি কার্ড', icon: FaUserGraduate, roles: ['admin', 'principal', 'teacher', 'accountant'] },
  { to: '/portal/hr', label: 'এমপ্লয়ী ও পেরোল', icon: FaUserTie, roles: ['admin', 'principal', 'accountant'] },
  { to: '/portal/attendance', label: 'উপস্থিতি ও লিভ ম্যানেজমেন্ট', icon: FaCalendarCheck, roles: ['admin', 'principal', 'teacher', 'accountant'] },
  { to: '/portal/exams', label: 'পরীক্ষা, মার্কস ও রেজাল্ট', icon: FaUserCheck, roles: ['admin', 'principal', 'teacher', 'student', 'guardian'] },
  { to: '/portal/fees', label: 'ফি কালেকশন ও অনলাইন পেমেন্ট', icon: FaFileInvoiceDollar, roles: ['admin', 'principal', 'accountant', 'student', 'guardian'] },
  { to: '/portal/accounts', label: 'একাউন্টস ও ডে বুক রিপোর্ট', icon: FaCoins, roles: ['admin', 'principal', 'accountant'] },
  { to: '/portal/inventory', label: 'ইনভেন্টরি ও এসেট', icon: FaBoxes, roles: ['admin', 'principal', 'accountant', 'teacher'] },
  { to: '/portal/certificates', label: 'টিসি, টেস্টিমোনিয়াল ও প্রত্যয়ন', icon: FaCertificate, roles: ['admin', 'principal', 'teacher'] },
  { to: '/portal/notices-sms', label: 'নোটিশ ও এসএমএস', icon: FaSms, roles: ['admin', 'principal', 'teacher'] },
  { to: '/portal/mobile-preview', label: 'মোবাইল অ্যাপ ড্যাশবোর্ড', icon: FaMobileAlt, roles: ['admin', 'principal', 'teacher', 'student', 'guardian'] },
  { to: '/portal/users', label: 'ইউজার ও অ্যাক্সেস', icon: FaUserShield, roles: ['admin'] },
];

export default function PortalLayout() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notices, setNotices] = useState([]);
  const [pwdOpen, setPwdOpen] = useState(false);
  const [pwdForm, setPwdForm] = useState({ current_password: '', new_password: '' });

  useEffect(() => {
    api
      .get('/api/v1/notices')
      .then((res) => setNotices(res.data.slice(0, 5)))
      .catch((err) => showToast(err.response?.data?.detail || 'নোটিশ লোড করা যায়নি।', 'error'));
  }, [showToast]);

  const visibleNav = NAV_ITEMS.filter((item) => item.roles.includes(user?.role));

  const handleLogout = () => {
    logout();
    showToast('সফলভাবে লগআউট সম্পন্ন হয়েছে।', 'info');
    navigate('/login');
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/v1/auth/change-password', pwdForm);
      showToast('পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে।', 'success');
      setPwdOpen(false);
      setPwdForm({ current_password: '', new_password: '' });
    } catch (err) {
      showToast(err.response?.data?.detail || 'পাসওয়ার্ড পরিবর্তন ব্যর্থ হয়েছে', 'error');
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-slate-900 text-slate-200 w-72">
      <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-800">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white">
          <FaGraduationCap className="text-xl text-amber-300" />
        </div>
        <div>
          <h2 className="text-base font-bold text-white">এডু এক্সপার্ট</h2>
          <p className="text-[11px] text-teal-300">অ্যাডমিন ও একাডেমিক পোর্টাল</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {visibleNav.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <Icon className="text-base shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-slate-800 p-4 text-xs text-slate-400 flex items-center justify-between">
        <NavLink to="/" className="hover:text-teal-300 transition">
          পাবলিক ওয়েবসাইট ↗
        </NavLink>
        <span>v1.0</span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block shrink-0 no-print">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      <Drawer open={mobileOpen} onClose={() => setMobileOpen(false)}>
        {sidebarContent}
      </Drawer>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 lg:px-6 py-3 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3">
            <IconButton onClick={() => setMobileOpen(true)} className="lg:hidden">
              <FaBars />
            </IconButton>
            <div>
              <h1 className="text-base md:text-lg font-bold text-slate-800">
                এডু এক্সপার্ট ম্যানেজমেন্ট সিস্টেম
              </h1>
              <p className="text-xs text-slate-500 hidden sm:block">
                সকল ২৬টি মডিউল একক সমন্বিত ড্যাশবোর্ডে
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Notification Bell using React Popper */}
            <PopperMenu
              className="w-80 p-3"
              trigger={() => (
                <button
                  type="button"
                  className="relative rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-100 transition"
                  aria-label="নোটিশ তালিকা"
                >
                  <FaBell />
                  {notices.length > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-white">
                      {notices.length}
                    </span>
                  )}
                </button>
              )}
            >
              {({ close }) => (
                <div>
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2">
                    <span className="text-xs font-bold text-slate-700">সাম্প্রতিক নোটিশ</span>
                    <button
                      type="button"
                      onClick={() => {
                        close();
                        navigate('/portal/notices-sms');
                      }}
                      className="text-xs font-semibold text-teal-700 hover:underline"
                    >
                      সব দেখুন
                    </button>
                  </div>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {notices.length > 0 ? (
                      notices.map((n) => (
                        <div key={n.id} className="rounded-lg bg-slate-50 p-2 text-xs">
                          <p className="font-semibold text-slate-800">{n.title}</p>
                          <p className="text-slate-500 mt-0.5 line-clamp-2">{n.content}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-500 py-2">কোনো নতুন নোটিশ নেই</p>
                    )}
                  </div>
                </div>
              )}
            </PopperMenu>

            {/* User Profile Dropdown using React Popper */}
            <PopperMenu
              className="w-64 p-2"
              trigger={() => (
                <button
                  type="button"
                  className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 hover:bg-slate-100 transition"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-xs font-bold text-white">
                    {user?.full_name?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <div className="text-left hidden sm:block">
                    <p className="text-xs font-bold text-slate-800 leading-tight">{user?.full_name}</p>
                    <Chip
                      label={ROLE_LABELS[user?.role] || user?.role}
                      size="small"
                      sx={{ height: 18, fontSize: 10, bgcolor: '#ccfbf1', color: '#0f766e', fontWeight: 700 }}
                    />
                  </div>
                  <FaChevronDown className="text-xs text-slate-500" />
                </button>
              )}
            >
              {({ close }) => (
                <div className="space-y-1 text-sm">
                  <div className="px-3 py-2 border-b border-slate-100">
                    <p className="text-xs font-bold text-slate-800">{user?.full_name}</p>
                    <p className="text-[11px] text-slate-500">ইউজার: {user?.username}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      close();
                      setPwdOpen(true);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    <FaKey className="text-teal-700" /> পাসওয়ার্ড পরিবর্তন করুন
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      close();
                      handleLogout();
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <FaSignOutAlt /> লগআউট
                  </button>
                </div>
              )}
            </PopperMenu>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">
          <Outlet />
        </main>
      </div>

      {/* Password Change Dialog */}
      <Dialog open={pwdOpen} onClose={() => setPwdOpen(false)} maxWidth="xs" fullWidth>
        <form onSubmit={handlePasswordChange}>
          <DialogTitle>পাসওয়ার্ড পরিবর্তন করুন</DialogTitle>
          <DialogContent className="space-y-4 pt-2">
            <TextField
              fullWidth
              type="password"
              label="বর্তমান পাসওয়ার্ড"
              value={pwdForm.current_password}
              onChange={(e) => setPwdForm({ ...pwdForm, current_password: e.target.value })}
              required
              margin="dense"
            />
            <TextField
              fullWidth
              type="password"
              label="নতুন পাসওয়ার্ড"
              value={pwdForm.new_password}
              onChange={(e) => setPwdForm({ ...pwdForm, new_password: e.target.value })}
              required
              margin="dense"
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setPwdOpen(false)}>বাতিল</Button>
            <Button type="submit" variant="contained">সংরক্ষণ করুন</Button>
          </DialogActions>
        </form>
      </Dialog>
    </div>
  );
}
