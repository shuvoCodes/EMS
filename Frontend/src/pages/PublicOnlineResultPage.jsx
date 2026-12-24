import { useEffect, useRef, useState } from 'react';
import { Alert, Button, Chip, CircularProgress, Paper, TextField } from '@mui/material';
import { FaArrowLeft, FaLink, FaPrint, FaSearch, FaTrophy } from 'react-icons/fa';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';

const show = (v) => (v === null || v === undefined || v === '' ? '-' : v);
const toLatin = (v) => v.replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d));
const rank = (v) => (v ? `#${v}` : '-');

const PRINT_CSS = `
@media print {
  .no-print { display: none !important; }
  body { background: #fff !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .print-sheet { box-shadow: none !important; border: 0 !important; padding: 0 !important; }
}
`;

function errorText(err) {
  if (err?.response?.status === 404) return 'ফলাফল পাওয়া যায়নি। পরীক্ষা আইডি ও শিক্ষার্থী আইডি মিলিয়ে দেখুন।';
  if (!err?.response) return 'সার্ভারের সাথে সংযোগ হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।';
  return 'ফলাফল আনা যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।';
}

function StatCard({ label, value, tone = 'bg-teal-50 border-teal-100 text-slate-800' }) {
  return (
    <div className={`rounded-xl border p-3 ${tone}`}>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="text-lg font-bold">{value}</p>
    </div>
  );
}

export default function PublicOnlineResultPage() {
  // লিংক: ?exam=1&student=S2026-0001&institution=CODE
  const [params, setParams] = useSearchParams();
  const institutionCode = params.get('institution');
  const [examId, setExamId] = useState(params.get('exam') || '');
  const [studentCode, setStudentCode] = useState(params.get('student') || '');
  const [result, setResult] = useState(null);
  const [searched, setSearched] = useState(null);
  const [institution, setInstitution] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const requestRef = useRef(0);

  const fetchResult = async (exam, code) => {
    const requestNo = ++requestRef.current;
    setError('');
    setNotice('');
    setResult(null);
    setLoading(true);
    try {
      const { data } = await api.get(
        `/api/v1/exams/${exam}/online-result?student_code=${encodeURIComponent(code)}`
      );
      if (requestNo !== requestRef.current) return;
      setResult(data);
      setSearched({ exam, code });
    } catch (err) {
      if (requestNo === requestRef.current) setError(errorText(err));
    } finally {
      if (requestNo === requestRef.current) setLoading(false);
    }
  };

  useEffect(() => {
    const exam = params.get('exam');
    const code = params.get('student');
    if (exam && /^\d+$/.test(exam) && code) fetchResult(exam, code);
  }, []);

  useEffect(() => {
    if (!institutionCode) return;
    api
      .get(`/api/v1/institutions/public/${encodeURIComponent(institutionCode)}?track_visit=false`)
      .then((res) => setInstitution(res.data))
      .catch(() => setInstitution(null));
  }, [institutionCode]);

  const handleSearch = (e) => {
    e.preventDefault();
    const exam = toLatin(examId).trim();
    const code = studentCode.trim();
    if (!/^\d+$/.test(exam)) return setError('পরীক্ষা আইডি শুধু সংখ্যায় দিন।');
    if (!code) return setError('শিক্ষার্থী আইডি দিন।');
    setParams(
      { exam, student: code, ...(institutionCode ? { institution: institutionCode } : {}) },
      { replace: true }
    );
    fetchResult(exam, code);
  };

  const reset = () => {
    requestRef.current++;
    setExamId('');
    setStudentCode('');
    setResult(null);
    setError('');
    setNotice('');
    setLoading(false);
    setParams(institutionCode ? { institution: institutionCode } : {}, { replace: true });
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setNotice('ফলাফলের লিংক কপি হয়েছে।');
    } catch {
      setNotice('কপি করা যায়নি। ব্রাউজারের ঠিকানা থেকে লিংকটি কপি করুন।');
    }
  };

  const rows = result?.subject_breakdown || [];
  const hasColumn = (key) => rows.some((r) => r[key] !== undefined && r[key] !== null);
  const columns = [
    ['full_marks', 'পূর্ণমান'],
    ['tutorial', 'টিউটোরিয়াল'],
    ['written', 'লিখিত'],
    ['mcq', 'এমসিকিউ'],
    ['practical', 'ব্যবহারিক'],
    ['obtained', 'প্রাপ্ত নম্বর'],
    ['highest_marks', 'সর্বোচ্চ নম্বর'],
    ['letter_grade', 'গ্রেড'],
    ['grade_point', 'পয়েন্ট'],
  ].filter(([key]) => !['tutorial', 'practical'].includes(key) || hasColumn(key));

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <style>{PRINT_CSS}</style>
      <div className="mx-auto max-w-4xl">
        <Link
          to="/"
          className="no-print inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:underline mb-6"
        >
          <FaArrowLeft /> মূল ওয়েবসাইটে ফিরে যান
        </Link>

        <Paper className="print-sheet p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
          {institution && (
            <div className="mb-6 flex items-center justify-center gap-3 border-b border-slate-200 pb-4 text-center">
              {institution.logo_url && <img src={institution.logo_url} alt="" className="h-14 w-14 object-contain" />}
              <div>
                <p className="text-xl font-bold text-slate-800">{institution.name}</p>
                <p className="text-sm text-slate-500">
                  {[institution.address, institution.eiin && `EIIN: ${institution.eiin}`].filter(Boolean).join(' · ')}
                </p>
              </div>
            </div>
          )}

          <div className="no-print">
            <div className="flex items-center gap-3 mb-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-700 text-white">
                <FaTrophy className="text-xl text-amber-300" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-800">অনলাইন ফলাফল অনুসন্ধান</h1>
                <p className="text-sm text-slate-500">পরীক্ষার আইডি ও শিক্ষার্থীর আইডি দিয়ে মার্কশিট ও মেধাক্রম দেখুন</p>
              </div>
            </div>

            <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              <TextField
                label="পরীক্ষা আইডি (Exam ID)"
                value={examId}
                onChange={(e) => setExamId(e.target.value)}
                inputProps={{ inputMode: 'numeric' }}
                required
              />
              <TextField
                label="শিক্ষার্থী আইডি (Student ID)"
                placeholder="যেমন: S2026-0001"
                value={studentCode}
                onChange={(e) => setStudentCode(e.target.value)}
                required
              />
              <div className="flex gap-2">
                <Button type="submit" variant="contained" size="large" fullWidth disabled={loading} startIcon={<FaSearch />} sx={{ py: 1.8 }}>
                  {loading ? 'খোঁজা হচ্ছে...' : 'ফলাফল দেখুন'}
                </Button>
                <Button onClick={reset}>মুছুন</Button>
              </div>
            </form>
          </div>

          {loading && (
            <div className="flex justify-center py-10">
              <CircularProgress />
            </div>
          )}
          {error && <Alert severity="warning" className="no-print mt-5">{error}</Alert>}

          {result && (
            <div className="mt-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-800">একাডেমিক ফলাফল</h2>
                  <p className="text-sm text-slate-500">
                    শিক্ষার্থী আইডি: {searched.code} · পরীক্ষা আইডি: {searched.exam}
                  </p>
                </div>
                <Chip label={result.is_passed ? 'উত্তীর্ণ' : 'অনুত্তীর্ণ'} color={result.is_passed ? 'success' : 'error'} />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <StatCard label="মোট প্রাপ্ত নম্বর" value={`${show(result.obtained_total_marks)} / ${show(result.total_exam_marks)}`} />
                <StatCard label="শতকরা (%)" value={`${show(result.percentage)}%`} />
                <StatCard label="জিপিএ (GPA)" value={show(result.gpa)} tone="bg-amber-50 border-amber-100 text-amber-700" />
                <StatCard label="৪র্থ বিষয় ছাড়া জিপিএ" value={show(result.gpa_without_fourth)} tone="bg-amber-50 border-amber-100 text-amber-700" />
                <StatCard label="লেটার গ্রেড" value={show(result.letter_grade)} tone="bg-emerald-50 border-emerald-100 text-emerald-700" />
                <StatCard label="শ্রেণি র‍্যাংক" value={rank(result.class_rank)} tone="bg-sky-50 border-sky-100 text-sky-700" />
                <StatCard label="বিভাগ র‍্যাংক" value={rank(result.group_rank)} tone="bg-sky-50 border-sky-100 text-sky-700" />
                <StatCard label="শাখা র‍্যাংক" value={rank(result.section_rank)} tone="bg-sky-50 border-sky-100 text-sky-700" />
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-100 text-slate-700">
                    <tr>
                      <th className="p-3">বিষয়</th>
                      {columns.map(([key, label]) => <th key={key} className="p-3">{label}</th>)}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {rows.map((row) => (
                      <tr key={row.subject_id} className={row.is_absent || row.letter_grade === 'F' ? 'bg-red-50' : ''}>
                        <td className="p-3 font-medium">
                          {row.subject_name}{' '}
                          {row.is_fourth_subject && <span className="text-xs text-amber-600">(৪র্থ বিষয়)</span>}
                        </td>
                        {columns.map(([key]) => (
                          <td key={key} className={`p-3 ${key === 'obtained' || key === 'letter_grade' ? 'font-bold' : ''}`}>
                            {key === 'obtained' && row.is_absent ? 'অনুপস্থিত' : show(row[key])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {rows.length === 0 && <p className="p-5 text-center text-slate-500">বিষয়ভিত্তিক নম্বর পাওয়া যায়নি</p>}
              </div>

              <div className="no-print flex flex-wrap justify-end gap-2">
                {notice && <span className="mr-auto self-center text-sm text-slate-600">{notice}</span>}
                <Button variant="outlined" startIcon={<FaLink />} onClick={copyLink}>লিংক কপি</Button>
                <Button variant="contained" startIcon={<FaPrint />} onClick={() => window.print()}>প্রিন্ট / PDF সেভ</Button>
              </div>
            </div>
          )}
        </Paper>
      </div>
    </div>
  );
}