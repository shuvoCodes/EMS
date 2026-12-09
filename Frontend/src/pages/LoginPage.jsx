import { useState } from 'react';
import {
  Alert,
  Button,
  CircularProgress,
  IconButton,
  InputAdornment,
  TextField,
} from '@mui/material';
import {
  FaArrowLeft,
  FaEye,
  FaEyeSlash,
  FaGraduationCap,
  FaLock,
  FaShieldAlt,
  FaUser,
} from 'react-icons/fa';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const DEMO_ACCOUNTS = [
  { label: 'অ্যাডমিন', username: 'admin', password: 'admin123', role: 'admin' },
  { label: 'প্রিন্সিপাল', username: 'principal', password: 'principal123', role: 'principal' },
  { label: 'অ্যাকাউন্ট্যান্ট', username: 'accountant', password: 'accountant123', role: 'accountant' },
  { label: 'শিক্ষক', username: 'teacher', password: 'teacher123', role: 'teacher' },
  { label: 'শিক্ষার্থী', username: 'student', password: 'student123', role: 'student' },
];

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath = location.state?.from?.pathname || '/portal';

  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const loggedUser = await login(username.trim(), password);
      showToast(`স্বাগতম, ${loggedUser.full_name}!`, 'success');
      navigate(redirectPath, { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          'লগইন ব্যর্থ হয়েছে। ইউজারনেম অথবা পাসওয়ার্ড পুনরায় যাচাই করুন।'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (acc) => {
    setUsername(acc.username);
    setPassword(acc.password);
    setError('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900 flex flex-col justify-center py-10 px-4">
      <div className="mx-auto w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 overflow-hidden rounded-3xl bg-white shadow-2xl">
        {/* Left Branding Panel */}
        <div className="bg-gradient-to-br from-teal-700 to-emerald-900 p-8 md:p-10 text-white flex flex-col justify-between">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs font-medium text-teal-100 hover:text-white transition"
            >
              <FaArrowLeft /> মূল ওয়েবসাইটে ফিরে যান
            </Link>
            <div className="mt-8 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
                <FaGraduationCap className="text-2xl text-amber-300" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight">এডু এক্সপার্ট</h1>
                <p className="text-xs text-teal-100">একটি পূর্ণাঙ্গ এডুকেশন ম্যানেজমেন্ট সিস্টেম</p>
              </div>
            </div>

            <div className="mt-8 space-y-4 text-sm text-teal-50">
              <div className="rounded-2xl bg-white/10 p-4 border border-white/15">
                <div className="flex items-center gap-2 font-semibold text-amber-300">
                  <FaShieldAlt /> OAuth2 পাসওয়ার্ড ফর্ম অথেনটিকেশন
                </div>
                <p className="mt-1 text-xs leading-relaxed text-teal-100">
                  নিরাপদ JWT টোকেন ও ভূমিকা-ভিত্তিক অ্যাক্সেস কন্ট্রোল (অ্যাডমিন, প্রিন্সিপাল,
                  অ্যাকাউন্ট্যান্ট, শিক্ষক ও শিক্ষার্থী)।
                </p>
              </div>
              <ul className="space-y-2 text-xs text-teal-100">
                <li>• অনলাইন ফি কালেকশন, পেমেন্ট স্লিপ ও ডে বুক রিপোর্ট</li>
                <li>• ডিজিটাল উপস্থিতি, লিভ ম্যানেজমেন্ট ও পেরোল</li>
                <li>• এডমিট কার্ড, সিট প্ল্যান, মার্কশিট ও টেব্যুলেশন শিট</li>
              </ul>
            </div>
          </div>

          <div className="mt-8 border-t border-white/20 pt-4 text-xs text-teal-100">
            <p>হেল্পলাইন: +৮৮ ০১৮৩৯ ৩০ ৪১ ৬১ | info@eduexpert24.com</p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-8 md:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-800">পোর্টাল লগইন</h2>
            <p className="text-sm text-slate-500 mt-1">
              আপনার ইউজারনেম বা ইমেইল এবং পাসওয়ার্ড দিয়ে প্রবেশ করুন
            </p>
          </div>

          {error && (
            <Alert severity="error" className="mb-4">
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <TextField
              fullWidth
              label="ইউজারনেম অথবা ইমেইল"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <FaUser className="text-slate-400" />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              fullWidth
              label="পাসওয়ার্ড"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <FaLock className="text-slate-400" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label="পাসওয়ার্ড দেখুন"
                      onClick={() => setShowPassword((prev) => !prev)}
                      edge="end"
                    >
                      {showPassword ? <FaEyeSlash /> : <FaEye />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <Button
              type="submit"
              variant="contained"
              color="primary"
              fullWidth
              size="large"
              disabled={submitting}
              sx={{ py: 1.4, fontSize: '1rem' }}
            >
              {submitting ? (
                <CircularProgress size={24} color="inherit" />
              ) : (
                'লগইন করুন'
              )}
            </Button>
          </form>

          {/* Quick Demo Account Selector */}
          <div className="mt-6 rounded-2xl bg-slate-50 p-4 border border-slate-200">
            <p className="text-xs font-semibold text-slate-600 mb-2">
              দ্রুত ডেমো অ্যাকাউন্ট নির্বাচন করুন:
            </p>
            <div className="flex flex-wrap gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.username}
                  type="button"
                  onClick={() => fillDemo(acc)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition border ${
                    username === acc.username
                      ? 'bg-teal-700 text-white border-teal-700'
                      : 'bg-white text-slate-700 border-slate-300 hover:border-teal-600'
                  }`}
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
