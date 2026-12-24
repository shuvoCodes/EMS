import { useEffect, useRef, useState } from 'react';
import {
  Avatar,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Paper,
  TextField,
} from '@mui/material';
import { FaEdit, FaEye, FaFileExport, FaFileImport, FaIdCard, FaPlus, FaUserGraduate } from 'react-icons/fa';
import { api, openAuthenticatedBlob } from '../api/client';
import { useToast } from '../context/ToastContext';

const isEmpty = (v) => v === null || v === undefined || v === '';
const show = (v) => (isEmpty(v) ? '-' : v);
const showId = (v) => (isEmpty(v) ? '-' : `#${v}`);
const showDate = (v) => (isEmpty(v) ? '-' : String(v).slice(0, 10).split('-').reverse().join('/'));

// [key, label, type]  —  PATCH /students/{id} যে ফিল্ডগুলো নেয় + ট্রান্সফারের ফিল্ড
const PERSONAL_FIELDS = [
  ['name', 'শিক্ষার্থীর নাম', 'text'],
  ['father_name', 'পিতার নাম', 'text'],
  ['mother_name', 'মাতার নাম', 'text'],
  ['dob', 'জন্ম তারিখ', 'date'],
  ['birth_certificate_no', 'জন্ম নিবন্ধন নম্বর', 'digits'],
  ['gender', 'লিঙ্গ', 'gender'],
  ['religion', 'ধর্ম', 'text'],
  ['blood_group', 'রক্তের গ্রুপ', 'blood'],
  ['mobile', 'মোবাইল', 'text'],
  ['email', 'ইমেইল', 'email'],
  ['address', 'ঠিকানা', 'text'],
];
const ACADEMIC_FIELDS = [
  ['academic_year_id', 'শিক্ষাবর্ষ', 'year'],
  ['class_id', 'শ্রেণি', 'class'],
  ['section_id', 'শাখা', 'section'],
  ['group_id', 'বিভাগ', 'group'],
  ['fourth_subject_id', 'চতুর্থ বিষয়', 'subject'],
  ['class_roll', 'রোল নং', 'number'],
];
// শুধু ভর্তির সময় দেওয়া যায়
const CREATE_ONLY_FIELDS = [
  ['medium_id', 'মিডিয়াম', 'medium'],
  ['shift_id', 'শিফট', 'shift'],
  ['admission_type', 'ভর্তির ধরন', 'text'],
  ['student_type', 'শিক্ষার্থীর ধরন', 'text'],
];
const PATCH_KEYS = [
  'class_roll', 'name', 'father_name', 'mother_name', 'dob', 'birth_certificate_no', 'gender', 'religion',
  'blood_group', 'mobile', 'email', 'address', 'photo_url', 'is_active', 'section_id', 'group_id', 'fourth_subject_id',
];
const TRANSFER_KEYS = ['class_id', 'academic_year_id'];
const REQUIRED = ['name', 'father_name', 'mother_name', 'dob', 'birth_certificate_no', 'mobile', 'academic_year_id', 'class_id', 'class_roll'];
const NUMERIC = ['number', 'year', 'class', 'section', 'group', 'subject', 'medium', 'shift'];
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const EMPTY_FORM = {
  name: '', father_name: '', mother_name: '', dob: '', birth_certificate_no: '', gender: '', religion: '',
  blood_group: '', mobile: '', email: '', address: '', photo_url: '', academic_year_id: '', class_id: '',
  section_id: '', group_id: '', fourth_subject_id: '', class_roll: '', medium_id: '', shift_id: '',
  admission_type: 'New', student_type: 'Regular', is_active: true,
};

const toLatin = (v) => String(v ?? '').replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d));
const validMobile = (m) => /^01[3-9]\d{8}$/.test(toLatin(m).trim());

// একই শিক্ষাবর্ষ, শ্রেণি ও শাখায় একই রোল আছে কি না
const rollTaken = (list, s) =>
  list.some(
    (x) =>
      x.id !== s.id &&
      Number(x.academic_year_id) === Number(s.academic_year_id) &&
      Number(x.class_id) === Number(s.class_id) &&
      (isEmpty(x.section_id) || isEmpty(s.section_id) || Number(x.section_id) === Number(s.section_id)) &&
      Number(x.class_roll) === Number(s.class_roll)
  );

const clean = (key, value) => {
  if (isEmpty(value)) return null;
  if (key === 'mobile') return toLatin(value).trim();
  // ১৭ ডিজিটের নম্বর Number() করলে বদলে যায়, তাই string হিসেবে পাঠানো হয়
  if (key === 'birth_certificate_no') return toLatin(value).trim();
  const type = [...ACADEMIC_FIELDS, ...CREATE_ONLY_FIELDS].find(([k]) => k === key)?.[2];
  return NUMERIC.includes(type) ? Number(value) : value;
};

// শুধু বদলানো ফিল্ডগুলো
const changedFields = (keys, before, after) =>
  Object.fromEntries(keys.filter((k) => (before[k] ?? '') !== (after[k] ?? '')).map((k) => [k, clean(k, after[k])]));

const errorText = (err) => {
  const detail = err?.response?.data?.detail;
  if (Array.isArray(detail)) return detail.map((d) => `${d.loc?.at(-1)}: ${d.msg}`).join(', ');
  return detail || 'আবার চেষ্টা করুন।';
};

function InfoSection({ title, items }) {
  return (
    <section>
      <h3 className="mb-2 border-b border-slate-200 pb-1 font-bold text-teal-800">{title}</h3>
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
        {items.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-slate-500">{label}</dt>
            <dd className="font-semibold text-slate-800 break-words">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default function StudentsPage() {
  const { showToast } = useToast();
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [years, setYears] = useState([]);
  const [search, setSearch] = useState('');
  const [openAdd, setOpenAdd] = useState(false);
  const [openView, setOpenView] = useState(false);
  const [viewStudent, setViewStudent] = useState(null);
  const [viewLoading, setViewLoading] = useState(false);
  const [viewError, setViewError] = useState('');
  const viewRequest = useRef(0);
  const [editForm, setEditForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [filters, setFilters] = useState({ class_id: '', blood: '', status: '' });
  const [selected, setSelected] = useState([]);
  const [busy, setBusy] = useState(false);
  const [promoteTo, setPromoteTo] = useState(null);
  const fileInput = useRef(null);
  const original = useRef(null);
  const [lookups, setLookups] = useState({ sections: [], groups: [], mediums: [], shifts: [], subjects: [] });
  const [smsText, setSmsText] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const loadAll = async () => {
    try {
      const [stRes, clsRes, yrRes] = await Promise.all([
        api.get('/api/v1/students'),
        api.get('/api/v1/academic/classes'),
        api.get('/api/v1/academic/years'),
      ]);
      setStudents(stRes.data);
      setClasses(clsRes.data);
      setYears(yrRes.data);
    } catch (err) {
      showToast(`তথ্য লোড হয়নি: ${errorText(err)}`);
    }
  };

  // একটি লিস্ট না এলেও বাকিগুলো যেন কাজ করে
  const loadLookups = async () => {
    const names = ['sections', 'groups', 'mediums', 'shifts', 'subjects'];
    const results = await Promise.allSettled(names.map((n) => api.get(`/api/v1/academic/${n}`)));
    setLookups(Object.fromEntries(names.map((n, i) => [n, results[i].status === 'fulfilled' ? results[i].value.data : []])));
  };

  useEffect(() => {
    loadAll();
    loadLookups();
  }, []);

  const openCreate = () => {
    const current = years.find((y) => y.is_current) || years[0];
    setForm({ ...EMPTY_FORM, academic_year_id: current?.id ?? '', class_id: classes[0]?.id ?? '' });
    setOpenAdd(true);
  };

  const checkStudent = (s) => {
    if (!validMobile(s.mobile)) return 'সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন।';
    if (rollTaken(students, s)) return 'এই শ্রেণিতে এই রোল আগে থেকেই আছে।';
    return '';
  };

  const checkBirthNo = (n) => (/^\d{1,17}$/.test(toLatin(n).trim()) ? '' : 'জন্ম নিবন্ধন নম্বর শুধু সংখ্যায় দিন।');

  const handleCreate = async (e) => {
    e.preventDefault();
    const problem = checkStudent(form) || checkBirthNo(form.birth_certificate_no);
    if (problem) return showToast(problem);
    setSaving(true);
    try {
      await api.post('/api/v1/students', Object.fromEntries(Object.keys(form).map((k) => [k, clean(k, form[k])])));
      showToast('নতুন শিক্ষার্থী যুক্ত হয়েছে।');
      setOpenAdd(false);
      loadAll();
    } catch (err) {
      showToast(`যুক্ত করা যায়নি: ${errorText(err)}`);
    } finally {
      setSaving(false);
    }
  };

  const handleView = async (id) => {
    const requestNo = ++viewRequest.current;
    setOpenView(true);
    setViewStudent(null);
    setViewError('');
    setViewLoading(true);
    try {
      const res = await api.get(`/api/v1/students/${id}`);
      if (requestNo === viewRequest.current) setViewStudent(res.data);
    } catch {
      if (requestNo === viewRequest.current) setViewError('শিক্ষার্থীর তথ্য আনা যায়নি। আবার চেষ্টা করুন।');
    } finally {
      if (requestNo === viewRequest.current) setViewLoading(false);
    }
  };

  const handleEdit = async (id) => {
    try {
      const res = await api.get(`/api/v1/students/${id}`);
      original.current = res.data;
      setOpenView(false);
      setEditForm(res.data);
    } catch (err) {
      showToast(`তথ্য আনা যায়নি: ${errorText(err)}`);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    const before = original.current;
    const patch = changedFields(PATCH_KEYS, before, editForm);
    const transfer = changedFields(TRANSFER_KEYS, before, editForm);
    // পুরনো ভুল ডেটার জন্য অন্য আপডেট যেন না আটকায়, তাই শুধু বদলানো ফিল্ড যাচাই
    if ('mobile' in patch && !validMobile(patch.mobile)) return showToast('সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন।');
    if ('birth_certificate_no' in patch && checkBirthNo(patch.birth_certificate_no)) return showToast('জন্ম নিবন্ধন নম্বর শুধু সংখ্যায় দিন।');
    if (['class_roll', 'class_id', 'section_id', 'academic_year_id'].some((k) => k in patch || k in transfer) && rollTaken(students, editForm)) {
      return showToast('এই শ্রেণিতে এই রোল আগে থেকেই আছে।');
    }
    setSaving(true);
    try {
      if (Object.keys(transfer).length) await api.post(`/api/v1/students/${editForm.id}/transfer`, transfer);
      if (Object.keys(patch).length) await api.patch(`/api/v1/students/${editForm.id}`, patch);
      showToast('শিক্ষার্থীর তথ্য আপডেট হয়েছে।');
      setEditForm(null);
    } catch (err) {
      showToast(`আপডেট করা যায়নি: ${errorText(err)}`);
    } finally {
      setSaving(false);
      loadAll();
    }
  };

  const uploadPhoto = async (e, setTarget) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const data = new FormData();
    data.append('file', file);
    setUploading(true);
    try {
      const res = await api.post('/api/v1/uploads', data, { headers: { 'Content-Type': 'multipart/form-data' } });
      setTarget((f) => (f ? { ...f, photo_url: res.data.url } : f));
    } catch (err) {
      showToast(`ছবি আপলোড হয়নি: ${errorText(err)}`);
    } finally {
      setUploading(false);
    }
  };

  const downloadIdCard = (s) =>
    openAuthenticatedBlob(`/api/v1/documents/students/${s.id}/id-card/pdf`, `id_${s.student_code}.pdf`);

  const classMap = Object.fromEntries(classes.map((c) => [c.id, c.name]));
  const yearMap = Object.fromEntries(years.map((y) => [y.id, y.name]));

  const query = toLatin(search).trim().toLowerCase();
  const shown = students.filter(
    (s) =>
      (!query || [s.name, s.student_code, s.father_name, toLatin(s.mobile)].join(' ').toLowerCase().includes(query)) &&
      (!filters.class_id || s.class_id === filters.class_id) &&
      (!filters.blood || (s.blood_group || '-') === filters.blood) &&
      (!filters.status || s.is_active === (filters.status === 'active'))
  );
  const bloodGroups = [...new Set(students.map((s) => s.blood_group || '-'))];
  const picked = students.filter((s) => selected.includes(s.id));
  const allPicked = shown.length > 0 && shown.every((s) => selected.includes(s.id));
  const activeCount = students.filter((s) => s.is_active).length;
  const stats = [
    ['মোট শিক্ষার্থী', students.length],
    ['সক্রিয়', activeCount],
    ['নিষ্ক্রিয়', students.length - activeCount],
    ['মোবাইল ঠিক করা দরকার', students.filter((s) => !validMobile(s.mobile)).length],
  ];

  // ফিল্টার বদলালে নির্বাচন মুছে যায়, যেন আড়ালে থাকা কারও উপর কাজ না হয়
  const changeFilter = (key, value) => {
    setFilters((f) => ({ ...f, [key]: value }));
    setSelected([]);
  };

  const resetFilters = () => {
    setSearch('');
    setFilters({ class_id: '', blood: '', status: '' });
    setSelected([]);
  };

  const toggleStatus = async (s) => {
    if (!window.confirm(`${s.name} কে ${s.is_active ? 'নিষ্ক্রিয়' : 'সক্রিয়'} করবেন?`)) return;
    setBusy(true);
    try {
      await api.patch(`/api/v1/students/${s.id}`, { is_active: !s.is_active });
      showToast('অবস্থা পরিবর্তন হয়েছে।');
      loadAll();
    } catch (err) {
      showToast(`পরিবর্তন হয়নি: ${errorText(err)}`);
    } finally {
      setBusy(false);
    }
  };

  const bulkIdCards = async () => {
    setBusy(true);
    try {
      for (const s of picked) await downloadIdCard(s);
    } catch (err) {
      showToast(`আইডি কার্ড ডাউনলোড হয়নি: ${errorText(err)}`);
    } finally {
      setBusy(false);
    }
  };

  const classIdCards = async () => {
    try {
      await openAuthenticatedBlob(`/api/v1/documents/students/id-cards/pdf?class_id=${filters.class_id}`, `id_cards_class_${filters.class_id}.pdf`);
    } catch (err) {
      showToast(`আইডি কার্ড ডাউনলোড হয়নি: ${errorText(err)}`);
    }
  };

  const smsNumbers = [...new Set(picked.filter((s) => validMobile(s.mobile)).map((s) => toLatin(s.mobile).trim()))];

  const sendSms = async () => {
    setBusy(true);
    try {
      await api.post('/api/v1/sms/broadcast', { mobiles: smsNumbers, message_text: smsText.trim() });
      showToast(`${smsNumbers.length}টি নম্বরে SMS পাঠানোর অনুরোধ গেছে।`);
      setSmsText(null);
    } catch (err) {
      showToast(`SMS যায়নি: ${errorText(err)}`);
    } finally {
      setBusy(false);
    }
  };

  // auto-promote একবারে একটি উৎস (শিক্ষাবর্ষ + শ্রেণি) নেয়, তাই দলে ভাগ করা হয়
  const handlePromote = async () => {
    const batches = {};
    picked.forEach((s) => {
      (batches[`${s.academic_year_id}-${s.class_id}`] ||= []).push(s);
    });
    setBusy(true);
    let promoted = 0;
    let skipped = 0;
    try {
      for (const group of Object.values(batches)) {
        const res = await api.post('/api/v1/academic/auto-promote', {
          source_academic_year_id: group[0].academic_year_id,
          source_class_id: group[0].class_id,
          target_academic_year_id: Number(promoteTo.year),
          target_class_id: Number(promoteTo.cls),
          promote_only_passed: promoteTo.onlyPassed,
          student_ids: group.map((s) => s.id),
        });
        promoted += res.data.promoted_count;
        skipped += res.data.skipped_count;
      }
      showToast(`প্রমোশন: ${promoted} জন সফল, ${skipped} জন বাদ`);
      setPromoteTo(null);
      setSelected([]);
    } catch (err) {
      showToast(`প্রমোশন থেমে গেছে (${promoted} জন হয়েছে): ${errorText(err)}`);
    } finally {
      setBusy(false);
      loadAll();
    }
  };

  const exportStudents = async () => {
    try {
      await openAuthenticatedBlob('/api/v1/students/export', 'students.csv');
    } catch (err) {
      showToast(`এক্সপোর্ট হয়নি: ${errorText(err)}`);
    }
  };

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !window.confirm(`${file.name} ফাইল থেকে শিক্ষার্থী যোগ করবেন?`)) return;
    const data = new FormData();
    data.append('file', file);
    setBusy(true);
    try {
      const res = await api.post('/api/v1/students/import', data, { headers: { 'Content-Type': 'multipart/form-data' } });
      showToast(`ইমপোর্ট হয়েছে: ${res.data.created}`);
      loadAll();
    } catch (err) {
      showToast(`ইমপোর্ট হয়নি: ${errorText(err)}`);
    } finally {
      setBusy(false);
    }
  };

  // ড্রপডাউন ও ওভারলের জন্য [id, নাম]
  const optionsFor = (type, data) => {
    const pairs = (list) => list.map((x) => [x.id, x.name]);
    const sameClass = (x) => Number(x.class_id) === Number(data?.class_id);
    switch (type) {
      case 'year': return pairs(years);
      case 'class': return pairs(classes);
      case 'section': return pairs(lookups.sections.filter(sameClass));
      case 'subject': return pairs(lookups.subjects.filter((x) => sameClass(x) && x.is_fourth_subject));
      case 'group': return pairs(lookups.groups);
      case 'medium': return pairs(lookups.mediums);
      case 'shift': return pairs(lookups.shifts);
      case 'gender': return ['Male', 'Female', 'Other'].map((x) => [x, x]);
      case 'blood': return BLOOD_GROUPS.map((x) => [x, x]);
      default: return null;
    }
  };

  const nameOf = (list, id) => list.find((x) => x.id === id)?.name || showId(id);

  const renderFields = (fields, data, setData) =>
    fields.map(([key, label, type]) => {
      let options = optionsFor(type, data);
      const value = data[key] ?? '';
      // তালিকায় নেই এমন পুরনো মান যেন হারিয়ে না যায়
      if (options && value !== '' && !options.some(([id]) => id === value)) options = [...options, [value, String(value)]];
      return (
        <TextField
          key={key}
          label={label}
          select={Boolean(options)}
          type={options || type === 'digits' ? undefined : type}
          value={value}
          onChange={(e) => {
            const next = { ...data, [key]: e.target.value };
            if (key === 'class_id') Object.assign(next, { section_id: '', fourth_subject_id: '' });
            setData(next);
          }}
          required={REQUIRED.includes(key) && data === form}
          InputLabelProps={type === 'date' ? { shrink: true } : undefined}
          margin="dense"
        >
          {options && !REQUIRED.includes(key) && <MenuItem value="">—</MenuItem>}
          {options?.map(([id, text]) => <MenuItem key={id} value={id}>{text}</MenuItem>)}
        </TextField>
      );
    });

  const photoInput = (data, setTarget) => (
    <div className="flex items-center gap-3 md:col-span-2">
      <Avatar variant="rounded" src={data.photo_url || undefined} sx={{ width: 64, height: 76 }} />
      <Button component="label" variant="outlined" disabled={uploading}>
        {uploading ? 'আপলোড হচ্ছে...' : 'ছবি আপলোড'}
        <input type="file" accept="image/*" hidden onChange={(e) => uploadPhoto(e, setTarget)} />
      </Button>
    </div>
  );

  const v = viewStudent;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <FaUserGraduate className="text-teal-700" /> স্টুডেন্ট ম্যানেজমেন্ট ও আইডি কার্ড
        </h2>
        <div className="flex flex-wrap gap-2">
          <input ref={fileInput} type="file" accept=".csv" hidden onChange={handleImport} />
          <Button variant="outlined" startIcon={<FaFileImport />} disabled={busy} onClick={() => fileInput.current.click()}>
            CSV ইমপোর্ট
          </Button>
          <Button variant="outlined" startIcon={<FaFileExport />} onClick={exportStudents}>
            এক্সপোর্ট
          </Button>
          <Button variant="contained" startIcon={<FaPlus />} onClick={openCreate}>
            নতুন শিক্ষার্থী
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map(([label, value]) => (
          <Paper key={label} className="rounded-xl border border-slate-200 p-4">
            <div className="text-slate-500">{label}</div>
            <div className="text-3xl font-bold text-slate-800">{value}</div>
          </Paper>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <TextField
          size="small"
          className="flex-1 min-w-[240px]"
          placeholder="নাম, আইডি, পিতার নাম বা মোবাইল খুঁজুন..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setSelected([]);
          }}
        />
        {[
          ['class_id', 'সব শ্রেণি', classes.map((c) => [c.id, c.name])],
          ['blood', 'সব রক্তের গ্রুপ', bloodGroups.map((b) => [b, b === '-' ? 'অজানা' : b])],
          ['status', 'সব অবস্থা', [['active', 'সক্রিয়'], ['inactive', 'নিষ্ক্রিয়']]],
        ].map(([key, placeholder, options]) => (
          <TextField
            key={key}
            select
            size="small"
            sx={{ minWidth: 160 }}
            value={filters[key]}
            onChange={(e) => changeFilter(key, e.target.value)}
            SelectProps={{ displayEmpty: true }}
          >
            <MenuItem value="">{placeholder}</MenuItem>
            {options.map(([value, text]) => <MenuItem key={value} value={value}>{text}</MenuItem>)}
          </TextField>
        ))}
        <Button onClick={resetFilters}>রিসেট</Button>
        {filters.class_id !== '' && (
          <Button variant="outlined" startIcon={<FaIdCard />} onClick={classIdCards}>পুরো ক্লাসের আইডি কার্ড</Button>
        )}
      </div>

      {picked.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl bg-teal-50 p-3">
          <strong>{picked.length} জন নির্বাচিত</strong>
          <Button variant="contained" startIcon={<FaIdCard />} disabled={busy} onClick={bulkIdCards}>আইডি কার্ড ডাউনলোড</Button>
          <Button variant="outlined" disabled={busy} onClick={() => setSmsText('')}>SMS পাঠান</Button>
          <Button variant="outlined" disabled={busy} onClick={() => setPromoteTo({ year: '', cls: '', onlyPassed: false })}>প্রমোশন</Button>
        </div>
      )}

      <Paper className="rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-100 text-slate-700">
              <tr>
                <th className="p-1">
                  <Checkbox
                    checked={allPicked}
                    onChange={() => setSelected(allPicked ? [] : shown.map((s) => s.id))}
                    inputProps={{ 'aria-label': 'সব নির্বাচন' }}
                  />
                </th>
                <th className="p-3">স্টুডেন্ট আইডি</th>
                <th className="p-3">রোল</th>
                <th className="p-3">নাম</th>
                <th className="p-3">শ্রেণি</th>
                <th className="p-3">পিতার নাম</th>
                <th className="p-3">রক্তের গ্রুপ</th>
                <th className="p-3">মোবাইল</th>
                <th className="p-3">অবস্থা</th>
                <th className="p-3">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {shown.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="p-1">
                    <Checkbox
                      checked={selected.includes(s.id)}
                      onChange={() => setSelected((ids) => (ids.includes(s.id) ? ids.filter((i) => i !== s.id) : [...ids, s.id]))}
                      inputProps={{ 'aria-label': `${s.name} নির্বাচন` }}
                    />
                  </td>
                  <td className="p-3 font-semibold text-teal-800">{s.student_code}</td>
                  <td className="p-3">{s.class_roll}</td>
                  <td className="p-3 font-semibold">{s.name}</td>
                  <td className="p-3">{classMap[s.class_id] || s.class_id}</td>
                  <td className="p-3">{s.father_name}</td>
                  <td className="p-3">{s.blood_group || '-'}</td>
                  <td className="p-3">
                    {s.mobile}
                    {!validMobile(s.mobile) && <div className="text-xs text-red-700">ভুল নম্বর</div>}
                  </td>
                  <td className="p-3">
                    <Chip size="small" label={s.is_active ? 'সক্রিয়' : 'নিষ্ক্রিয়'} color={s.is_active ? 'success' : 'default'} onClick={() => !busy && toggleStatus(s)} />
                  </td>
                  <td className="p-3">
                    <div className="flex gap-2 whitespace-nowrap">
                      <Button size="small" variant="outlined" startIcon={<FaEye />} onClick={() => handleView(s.id)}>
                        দেখুন
                      </Button>
                      <Button size="small" variant="outlined" startIcon={<FaEdit />} onClick={() => handleEdit(s.id)}>
                        এডিট
                      </Button>
                      <Button size="small" variant="outlined" startIcon={<FaIdCard />} onClick={() => downloadIdCard(s)}>
                        ID কার্ড PDF
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {shown.length === 0 && <p className="p-6 text-center text-slate-500">কোনো শিক্ষার্থী পাওয়া যায়নি</p>}
        </div>
      </Paper>

      <Dialog open={openView} onClose={() => setOpenView(false)} maxWidth="md" fullWidth scroll="paper">
        <DialogTitle>শিক্ষার্থীর বিস্তারিত তথ্য</DialogTitle>
        <DialogContent dividers>
          {viewLoading && (
            <div className="flex justify-center py-10">
              <CircularProgress />
            </div>
          )}
          {viewError && <p className="py-6 text-center text-red-700">{viewError}</p>}
          {v && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-4">
                <Avatar src={v.photo_url || undefined} alt={v.name} sx={{ width: 96, height: 96, fontSize: 36 }}>
                  {v.name?.charAt(0)}
                </Avatar>
                <div>
                  <div className="text-xl font-bold text-slate-800">{v.name}</div>
                  <div className="text-teal-800 font-semibold">{v.student_code}</div>
                  <Chip size="small" label={v.is_active ? 'সক্রিয়' : 'নিষ্ক্রিয়'} color={v.is_active ? 'success' : 'default'} />
                </div>
              </div>

              <div className="mx-auto w-64 overflow-hidden rounded-2xl border-2 border-teal-700 text-center">
                <div className="bg-teal-700 p-2 font-bold text-white">আইডি কার্ড প্রিভিউ</div>
                <Avatar variant="rounded" src={v.photo_url || undefined} alt={v.name} sx={{ width: 88, height: 104, mx: 'auto', my: 1.5 }} />
                <div className="text-lg font-bold">{v.name}</div>
                <div className="font-semibold text-teal-800">{v.student_code}</div>
                <div className="px-3 pb-4">
                  শ্রেণি: {classMap[v.class_id] || showId(v.class_id)} · রোল: {show(v.class_roll)}
                  <br />
                  রক্তের গ্রুপ: {show(v.blood_group)}
                </div>
              </div>

              <InfoSection
                title="ব্যক্তিগত তথ্য"
                items={[
                  ['পিতার নাম', show(v.father_name)],
                  ['মাতার নাম', show(v.mother_name)],
                  ['জন্ম তারিখ', showDate(v.dob)],
                  ['জন্ম নিবন্ধন নম্বর', show(v.birth_certificate_no)],
                  ['লিঙ্গ', show(v.gender)],
                  ['ধর্ম', show(v.religion)],
                  ['রক্তের গ্রুপ', show(v.blood_group)],
                ]}
              />
              <InfoSection
                title="যোগাযোগ"
                items={[
                  ['মোবাইল', show(v.mobile)],
                  ['ইমেইল', show(v.email)],
                  ['ঠিকানা', show(v.address)],
                ]}
              />
              <InfoSection
                title="একাডেমিক তথ্য"
                items={[
                  ['রোল', show(v.class_roll)],
                  ['শ্রেণি', classMap[v.class_id] || showId(v.class_id)],
                  ['শিক্ষাবর্ষ', yearMap[v.academic_year_id] || showId(v.academic_year_id)],
                  ['ভর্তির ধরন', show(v.admission_type)],
                  ['শিক্ষার্থীর ধরন', show(v.student_type)],
                  ['মিডিয়াম', nameOf(lookups.mediums, v.medium_id)],
                  ['শিফট', nameOf(lookups.shifts, v.shift_id)],
                  ['শাখা', nameOf(lookups.sections, v.section_id)],
                  ['বিভাগ', nameOf(lookups.groups, v.group_id)],
                  ['চতুর্থ বিষয়', nameOf(lookups.subjects, v.fourth_subject_id)],
                ]}
              />
              <InfoSection
                title="সিস্টেম তথ্য"
                items={[
                  ['ইউজার কোড', show(v.user_code)],
                  ['রেকর্ড আইডি', showId(v.id)],
                  ['প্রতিষ্ঠান আইডি', showId(v.institution_id)],
                ]}
              />
            </div>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenView(false)}>বন্ধ করুন</Button>
          {v && (
            <Button variant="outlined" startIcon={<FaEdit />} onClick={() => handleEdit(v.id)}>
              এডিট
            </Button>
          )}
          {v && (
            <Button variant="contained" startIcon={<FaIdCard />} onClick={() => downloadIdCard(v)}>
              ID কার্ড PDF
            </Button>
          )}
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(editForm)} onClose={() => !saving && setEditForm(null)} maxWidth="md" fullWidth>
        {editForm && (
          <form onSubmit={handleUpdate} className="flex min-h-0 flex-col">
            <DialogTitle>তথ্য আপডেট করুন ({editForm.student_code})</DialogTitle>
            <DialogContent dividers className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {photoInput(editForm, setEditForm)}
              {renderFields([...PERSONAL_FIELDS, ...ACADEMIC_FIELDS], editForm, setEditForm)}
              <TextField select label="অবস্থা" margin="dense" value={editForm.is_active} onChange={(e) => setEditForm({ ...editForm, is_active: e.target.value })}>
                <MenuItem value={true}>সক্রিয়</MenuItem>
                <MenuItem value={false}>নিষ্ক্রিয়</MenuItem>
              </TextField>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setEditForm(null)} disabled={saving}>বাতিল</Button>
              <Button type="submit" variant="contained" disabled={saving || uploading}>{saving ? 'আপডেট হচ্ছে...' : 'আপডেট করুন'}</Button>
            </DialogActions>
          </form>
        )}
      </Dialog>

      <Dialog open={Boolean(promoteTo)} onClose={() => !busy && setPromoteTo(null)} maxWidth="xs" fullWidth>
        {promoteTo && (
          <>
            <DialogTitle>{picked.length} জনকে প্রমোশন দিন</DialogTitle>
            <DialogContent>
              {[['year', 'নতুন শিক্ষাবর্ষ', years], ['cls', 'নতুন শ্রেণি', classes]].map(([key, label, list]) => (
                <TextField key={key} select fullWidth label={label} margin="dense" value={promoteTo[key]} onChange={(e) => setPromoteTo({ ...promoteTo, [key]: e.target.value })}>
                  {list.map((x) => <MenuItem key={x.id} value={x.id}>{x.name}</MenuItem>)}
                </TextField>
              ))}
              <label className="flex items-center">
                <Checkbox checked={promoteTo.onlyPassed} onChange={(e) => setPromoteTo({ ...promoteTo, onlyPassed: e.target.checked })} />
                শুধু পাস করা শিক্ষার্থী
              </label>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setPromoteTo(null)} disabled={busy}>বাতিল</Button>
              <Button variant="contained" onClick={handlePromote} disabled={busy || !promoteTo.year || !promoteTo.cls}>প্রমোশন দিন</Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      <Dialog open={smsText !== null} onClose={() => !busy && setSmsText(null)} maxWidth="sm" fullWidth>
        <DialogTitle>SMS পাঠান ({smsNumbers.length}টি নম্বর)</DialogTitle>
        <DialogContent>
          <TextField fullWidth multiline minRows={4} margin="dense" label="মেসেজ" value={smsText ?? ''} onChange={(e) => setSmsText(e.target.value)} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSmsText(null)} disabled={busy}>বাতিল</Button>
          <Button variant="contained" onClick={sendSms} disabled={busy || !smsText?.trim() || !smsNumbers.length}>পাঠান</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openAdd} onClose={() => !saving && setOpenAdd(false)} maxWidth="md" fullWidth>
        <form onSubmit={handleCreate} className="flex min-h-0 flex-col">
          <DialogTitle>নতুন শিক্ষার্থী যোগ করুন</DialogTitle>
          <DialogContent dividers className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {photoInput(form, setForm)}
            {renderFields([...PERSONAL_FIELDS, ...ACADEMIC_FIELDS, ...CREATE_ONLY_FIELDS], form, setForm)}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenAdd(false)} disabled={saving}>বাতিল</Button>
            <Button type="submit" variant="contained" disabled={saving || uploading}>সংরক্ষণ</Button>
          </DialogActions>
        </form>
      </Dialog>
    </div>
  );
}