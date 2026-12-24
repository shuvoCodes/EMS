import { useState } from 'react';
import { Alert, Button, Checkbox, CircularProgress, FormControlLabel, IconButton, InputAdornment, TextField } from '@mui/material';
import { FaArrowLeft, FaEye, FaEyeSlash, FaGraduationCap, FaLock, FaUser } from 'react-icons/fa';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

// Demo logins exist only in local development. Vite drops them from the production build.
const DEMO_ACCOUNTS = import.meta.env.DEV ? [
  ['অ্যাডমিন', 'admin', 'admin123'], ['প্রিন্সিপাল', 'principal', 'principal123'],
  ['অ্যাকাউন্ট্যান্ট', 'accountant', 'accountant123'], ['শিক্ষক', 'teacher', 'teacher123'], ['শিক্ষার্থী', 'student', 'student123'],
] : [];

const SAVED = 'login.username';
const readSaved = () => {
  try { return localStorage.getItem(SAVED) || ''; } catch { return ''; }
};
const saveName = (name) => {
  try { name ? localStorage.setItem(SAVED, name) : localStorage.removeItem(SAVED); } catch { /* storage blocked */ }
};

const errorText = (err, fallback) => {
  if (!err.response) return 'সার্ভারে সংযোগ করা যাচ্ছে না। ইন্টারনেট যাচাই করুন।';
  if (err.response.status === 429) return 'অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।';
  const d = err.response.data?.detail;
  if (Array.isArray(d)) return d.map((x) => x.msg).join(', ');
  return typeof d === 'string' ? d : fallback;
};

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;
  const redirectPath = from ? `${from.pathname}${from.search || ''}` : '/portal';

  const [step, setStep] = useState('login'); // login | forgot | reset
  const [form, setForm] = useState({ username: readSaved(), password: '', otp: '', new_password: '', confirm: '' });
  const [remember, setRemember] = useState(!!readSaved());
  const [show, setShow] = useState(false);
  const [caps, setCaps] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const go = (next) => {
    setStep(next);
    setError('');
    setForm((f) => ({ ...f, password: '', otp: '', new_password: '', confirm: '' }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    const username = form.username.trim();
    if (step === 'reset' && form.new_password !== form.confirm) return setError('দুটি পাসওয়ার্ড মিলছে না।');
    setBusy(true);
    try {
      if (step === 'login') {
        const user = await login(username, form.password);
        saveName(remember ? username : '');
        showToast(`স্বাগতম, ${user.full_name}!`, 'success');
        navigate(redirectPath, { replace: true });
      } else if (step === 'forgot') {
        const { data } = await api.post('/api/v1/auth/forgot-password', { username });
        go('reset');
        setInfo(data.message || 'অ্যাকাউন্ট থাকলে OTP পাঠানো হয়েছে।');
      } else {
        await api.post('/api/v1/auth/reset-password', { username, otp: form.otp.trim(), new_password: form.new_password });
        go('login');
        setInfo('পাসওয়ার্ড পরিবর্তন হয়েছে। এখন লগইন করুন।');
      }
    } catch (err) {
      setError(errorText(err, step === 'login' ? 'ইউজারনেম অথবা পাসওয়ার্ড সঠিক নয়।' : 'অনুরোধটি সম্পন্ন হয়নি।'));
    } finally {
      setBusy(false);
    }
  };

  const field = (key, label, props = {}) => (
    <TextField fullWidth required label={label} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} {...props} />
  );
  const passwordField = (key, label, autoComplete) => field(key, label, {
    type: show ? 'text' : 'password',
    autoComplete,
    onKeyUp: (e) => setCaps(e.getModifierState('CapsLock')),
    inputProps: autoComplete === 'new-password' ? { minLength: 4 } : undefined,
    InputProps: {
      startAdornment: <InputAdornment position="start"><FaLock /></InputAdornment>,
      endAdornment: (
        <InputAdornment position="end">
          <IconButton aria-label="পাসওয়ার্ড দেখুন" edge="end" onClick={() => setShow((s) => !s)}>{show ? <FaEyeSlash /> : <FaEye />}</IconButton>
        </InputAdornment>
      ),
    },
  });

  const titles = { login: 'পোর্টাল লগইন', forgot: 'পাসওয়ার্ড পুনরুদ্ধার', reset: 'নতুন পাসওয়ার্ড দিন' };
  const actions = { login: 'লগইন করুন', forgot: 'OTP পাঠান', reset: 'পাসওয়ার্ড পরিবর্তন করুন' };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center py-10 px-4">
      <div className="w-full max-w-4xl grid md:grid-cols-2 overflow-hidden rounded-2xl bg-white border border-slate-200 shadow-xl">
        <div className="bg-teal-900 p-8 md:p-10 text-white flex flex-col justify-between gap-8">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-teal-100 hover:text-white">
            <FaArrowLeft /> মূল ওয়েবসাইটে ফিরে যান
          </Link>
          <div>
            <FaGraduationCap className="text-4xl text-amber-300 mb-3" />
            <h1 className="text-3xl font-bold">মারকাযুল উলূম আল ইসলামিয়া ঢাকা</h1>
            <p className="mt-2 text-teal-100">ফি, উপস্থিতি, পরীক্ষা, পেরোল ও হিসাব এক জায়গায়।</p>
          </div>
          <p className="text-xs text-teal-100">সাহায্যের জন্য মাদরাসা অফিসে যোগাযোগ করুন।</p>
        </div>

        <div className="p-8 md:p-10 flex flex-col gap-4">
          <h2 className="text-2xl font-bold text-slate-800">{titles[step]}</h2>
          {error && <Alert severity="error">{error}</Alert>}
          {info && <Alert severity="success">{info}</Alert>}

          <form onSubmit={submit} className="flex flex-col gap-3">
            {field('username', 'ইউজারনেম অথবা ইমেইল', {
              autoComplete: 'username', disabled: step === 'reset',
              InputProps: { startAdornment: <InputAdornment position="start"><FaUser /></InputAdornment> },
            })}
            {step === 'login' && passwordField('password', 'পাসওয়ার্ড', 'current-password')}
            {step === 'reset' && (
              <>
                {field('otp', 'OTP কোড', { autoComplete: 'one-time-code' })}
                {passwordField('new_password', 'নতুন পাসওয়ার্ড', 'new-password')}
                {passwordField('confirm', 'পাসওয়ার্ড আবার লিখুন', 'new-password')}
              </>
            )}
            {caps && step !== 'forgot' && <Alert severity="warning">Caps Lock চালু আছে।</Alert>}

            {step === 'login' && (
              <div className="flex flex-wrap items-center justify-between">
                <FormControlLabel label="ইউজারনেম মনে রাখুন" control={<Checkbox checked={remember} onChange={(e) => setRemember(e.target.checked)} />} />
                <Button onClick={() => { setInfo(''); go('forgot'); }}>পাসওয়ার্ড ভুলে গেছেন?</Button>
              </div>
            )}

            <Button type="submit" variant="contained" fullWidth size="large" disabled={busy}>
              {busy ? <CircularProgress size={24} color="inherit" /> : actions[step]}
            </Button>
            {step !== 'login' && <Button fullWidth disabled={busy} onClick={() => { setInfo(''); go('login'); }}>লগইনে ফিরে যান</Button>}
          </form>

          {step === 'login' && DEMO_ACCOUNTS.length > 0 && (
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
              <p className="text-xs text-slate-500 mb-2">ডেমো অ্যাকাউন্ট (শুধু ডেভেলপমেন্টে দেখা যাবে)</p>
              {DEMO_ACCOUNTS.map(([label, username, password]) => (
                <Button key={username} size="small" onClick={() => { setForm({ ...form, username, password }); setError(''); }}>{label}</Button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
