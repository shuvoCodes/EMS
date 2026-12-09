import { useState } from 'react';
import { Alert, Button, Paper, TextField } from '@mui/material';
import { FaArrowLeft, FaSearch, FaTrophy } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { api } from '../api/client';

export default function PublicOnlineResultPage() {
  const [examId, setExamId] = useState('1');
  const [studentCode, setStudentCode] = useState('S2026-0001');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);
    try {
      const { data } = await api.get(
        `/api/v1/exams/${examId}/online-result?student_code=${encodeURIComponent(studentCode.trim())}`
      );
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.detail || 'প্রকাশিত ফলাফল পাওয়া যায়নি।');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:underline mb-6"
        >
          <FaArrowLeft /> মূল ওয়েবসাইটে ফিরে যান
        </Link>

        <Paper className="p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-700 text-white">
              <FaTrophy className="text-xl text-amber-300" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-800">অনলাইন ফলাফল অনুসন্ধান</h1>
              <p className="text-sm text-slate-500">
                পরীক্ষার আইডি ও শিক্ষার্থীর আইডি দিয়ে মার্কশিট ও মেধাক্রম দেখুন
              </p>
            </div>
          </div>

          <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            <TextField
              label="পরীক্ষা আইডি (Exam ID)"
              value={examId}
              onChange={(e) => setExamId(e.target.value)}
              required
            />
            <TextField
              label="শিক্ষার্থী আইডি (Student ID)"
              value={studentCode}
              onChange={(e) => setStudentCode(e.target.value)}
              required
            />
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
              startIcon={<FaSearch />}
              sx={{ py: 1.8 }}
            >
              {loading ? 'খোঁজা হচ্ছে...' : 'ফলাফল দেখুন'}
            </Button>
          </form>

          {error && (
            <Alert severity="warning" className="mt-5">
              {error}
            </Alert>
          )}

          {result && (
            <div className="mt-6 space-y-5">
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                <div className="rounded-xl bg-teal-50 p-3 border border-teal-100">
                  <p className="text-xs text-slate-500">মোট প্রাপ্ত নম্বর</p>
                  <p className="text-lg font-bold text-slate-800">
                    {result.obtained_total_marks} / {result.total_exam_marks}
                  </p>
                </div>
                <div className="rounded-xl bg-teal-50 p-3 border border-teal-100">
                  <p className="text-xs text-slate-500">শতকরা (%)</p>
                  <p className="text-lg font-bold text-slate-800">{result.percentage}%</p>
                </div>
                <div className="rounded-xl bg-amber-50 p-3 border border-amber-100">
                  <p className="text-xs text-slate-500">জিপিএ (GPA)</p>
                  <p className="text-lg font-bold text-amber-700">{result.gpa}</p>
                </div>
                <div className="rounded-xl bg-emerald-50 p-3 border border-emerald-100">
                  <p className="text-xs text-slate-500">লেটার গ্রেড</p>
                  <p className="text-lg font-bold text-emerald-700">{result.letter_grade}</p>
                </div>
                <div className="rounded-xl bg-sky-50 p-3 border border-sky-100">
                  <p className="text-xs text-slate-500">শ্রেণি র‍্যাংক</p>
                  <p className="text-lg font-bold text-sky-700">#{result.class_rank || '-'}</p>
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-100 text-slate-700">
                    <tr>
                      <th className="p-3">বিষয়</th>
                      <th className="p-3">পূর্ণমান</th>
                      <th className="p-3">লিখিত</th>
                      <th className="p-3">এমসিকিউ</th>
                      <th className="p-3">প্রাপ্ত নম্বর</th>
                      <th className="p-3">সর্বোচ্চ নম্বর</th>
                      <th className="p-3">গ্রেড</th>
                      <th className="p-3">পয়েন্ট</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {result.subject_breakdown.map((row) => (
                      <tr key={row.subject_id}>
                        <td className="p-3 font-medium">
                          {row.subject_name}{' '}
                          {row.is_fourth_subject && (
                            <span className="text-xs text-amber-600">(৪র্থ বিষয়)</span>
                          )}
                        </td>
                        <td className="p-3">{row.full_marks}</td>
                        <td className="p-3">{row.written}</td>
                        <td className="p-3">{row.mcq}</td>
                        <td className="p-3 font-semibold">{row.is_absent ? 'অনুপস্থিত' : row.obtained}</td>
                        <td className="p-3">{row.highest_marks}</td>
                        <td className="p-3 font-bold">{row.letter_grade}</td>
                        <td className="p-3">{row.grade_point}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </Paper>
      </div>
    </div>
  );
}
