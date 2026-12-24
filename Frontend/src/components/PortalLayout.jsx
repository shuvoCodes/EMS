import { useEffect, useState } from 'react';
import {
  Avatar,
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
  FaUserCircle,
  FaUserGraduate,
  FaUserPlus,
  FaUserTie,
} from 'react-icons/fa';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { api, resolveApiUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import PopperMenu from './PopperMenu';
const markazLogo = new URL('../assets/Markaz_logo.png', import.meta.url).href;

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
  const { user, logout, refreshUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notices, setNotices] = useState([]);
  const [pwdOpen, setPwdOpen] = useState(false);
  const [pwdForm, setPwdForm] = useState({ current_password: '', new_password: '' });
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileForm, setProfileForm] = useState({ full_name: '', email: '', phone: '' });
  const [profileImage, setProfileImage] = useState(null);
  const [profilePreview, setProfilePreview] = useState('');

  useEffect(() => {
    api
      .get('/api/v1/notices')
      .then((res) => setNotices(res.data.slice(0, 5)))
      .catch((err) => showToast(err.response?.data?.detail || 'নোটিশ লোড করা যায়নি।', 'error'));
  }, [showToast]);

  useEffect(() => {
    if (!profileImage) {
      setProfilePreview('');
      return undefined;
    }
    const preview = URL.createObjectURL(profileImage);
    setProfilePreview(preview);
    return () => URL.revokeObjectURL(preview);
  }, [profileImage]);

  const visibleNav = NAV_ITEMS.filter((item) => item.roles.includes(user?.role));

  const handleLogout = async () => {
    try {
      await logout();
      showToast('সফলভাবে লগআউট সম্পন্ন হয়েছে।', 'info');
    } catch (err) {
      showToast(
        err.response?.data?.detail || 'লগআউট ব্যর্থ হয়েছে।',
        'error'
      );
    } finally {
      navigate('/login');
    }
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

  const openProfile = () => {
    setProfileForm({
      full_name: user?.full_name || '',
      email: user?.email || '',
      phone: user?.phone || '',
    });
    setProfileImage(null);
    setProfileOpen(true);
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      await api.patch('/api/v1/auth/me', {
        full_name: profileForm.full_name,
        email: profileForm.email || null,
        phone: profileForm.phone || null,
      });
      if (profileImage) {
        const data = new FormData();
        data.append('file', profileImage);
        await api.post('/api/v1/auth/me/profile-image', data, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
      await refreshUser();
      setProfileOpen(false);
      showToast('প্রোফাইল সফলভাবে আপডেট হয়েছে।', 'success');
    } catch (err) {
      showToast(err.response?.data?.detail || 'প্রোফাইল আপডেট ব্যর্থ হয়েছে।', 'error');
    }
  };

  const sidebarContent = (
    <div className="flex h-screen w-72 min-w-72 flex-col bg-slate-900 text-slate-200">
      <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-800">
        {/* <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white">
          <FaGraduationCap className="text-xl text-amber-300" />
        </div> */}
        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-0.5">
          <img
            src={markazLogo}
            alt="Markajul Uloom Al Islamia Dhaka"
            className="h-full w-full object-contain"
          />
        </div>
        <div>
          <h2 className="text-base font-bold text-white">মারকাযুল উলূম</h2>
          <p className="text-[11px] text-teal-300">অ্যাডমিন ও একাডেমিক পোর্টাল</p>
        </div>
      </div>

      <nav className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-3 py-4 space-y-1">
        {visibleNav.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-start gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium leading-snug transition ${isActive
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <Icon className="text-base shrink-0" />
              <span className="min-w-0 flex-1">{item.label}</span>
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
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 self-start no-print lg:block">{sidebarContent}</aside>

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
              <h1 className="text-base font-bold text-slate-800">
                মারকাযুল উলূম আল ইসলামিয়া ঢাকা
              </h1>
              <p className="text-xs text-slate-500 hidden sm:block">
                দ্বীনি শিক্ষা, আধুনিক পরিচালনা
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
                  <Avatar
                    src={resolveApiUrl(user?.profile_image_url) || undefined}
                    sx={{ width: 32, height: 32, bgcolor: '#0f766e', fontSize: 12 }}
                  >
                    {user?.full_name?.[0]?.toUpperCase() || 'U'}
                  </Avatar>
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
                      openProfile();
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    <FaUserCircle className="text-teal-700" /> প্রোফাইল সম্পাদনা করুন
                  </button>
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

      <Dialog open={profileOpen} onClose={() => setProfileOpen(false)} maxWidth="xs" fullWidth>
        <form onSubmit={handleProfileSave}>
          <DialogTitle>নিজের প্রোফাইল</DialogTitle>
          <DialogContent className="space-y-4 pt-2">
            <div className="flex items-center gap-4">
              <Avatar
                src={profilePreview || resolveApiUrl(user?.profile_image_url) || undefined}
                sx={{ width: 72, height: 72, bgcolor: '#0f766e' }}
              >
                {user?.full_name?.[0]?.toUpperCase() || 'U'}
              </Avatar>
              <Button component="label" variant="outlined" size="small">
                ছবি নির্বাচন করুন
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/gif,image/webp"
                  hidden
                  onChange={(e) => setProfileImage(e.target.files?.[0] || null)}
                />
              </Button>
            </div>
            <TextField
              label="নাম"
              value={profileForm.full_name}
              onChange={(e) => setProfileForm((prev) => ({ ...prev, full_name: e.target.value }))}
              fullWidth
              required
            />
            <TextField
              label="ইমেইল"
              type="email"
              value={profileForm.email}
              onChange={(e) => setProfileForm((prev) => ({ ...prev, email: e.target.value }))}
              fullWidth
            />
            <TextField
              label="মোবাইল"
              value={profileForm.phone}
              onChange={(e) => setProfileForm((prev) => ({ ...prev, phone: e.target.value }))}
              fullWidth
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setProfileOpen(false)}>বাতিল</Button>
            <Button type="submit" variant="contained">সংরক্ষণ করুন</Button>
          </DialogActions>
        </form>
      </Dialog>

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
