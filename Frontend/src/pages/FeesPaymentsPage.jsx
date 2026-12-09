import { useEffect, useMemo, useState } from 'react';
import { Alert, Button, Checkbox, MenuItem, Paper, Tab, Tabs, TextField } from '@mui/material';
import { FaFileInvoiceDollar, FaFilePdf, FaMoneyBillWave, FaSearch } from 'react-icons/fa';
import { api, openAuthenticatedBlob } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const today = new Date().toISOString().slice(0, 10);
const monthNames = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
const money = (value) => `৳ ${Number(value || 0).toLocaleString()}`;

export default function FeesPaymentsPage() {
  const { user, hasRole } = useAuth();
  const { showToast } = useToast();
  const canCollect = hasRole('admin', 'principal', 'accountant');
  const [tab, setTab] = useState(0);
  const [years, setYears] = useState([]);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [heads, setHeads] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [bills, setBills] = useState([]);
  const [collection, setCollection] = useState(null);
  const [checkout, setCheckout] = useState(null);
  const [report, setReport] = useState([]);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ year: '', classId: '', studentId: '' });
  const [billForm, setBillForm] = useState({ fee_head_id: '', billing_month: new Date().getMonth() + 1, fee_amount: '', class_id: '' });
  const [feeHeadForm, setFeeHeadForm] = useState({ name: '', code: '', default_amount: '', is_monthly: true });
  const [payment, setPayment] = useState({ student_id: '', fee_bill_id: '', ledger_account_id: '', paid_amount: '', paid_by: 'Guardian/Student', payment_channel: canCollect ? 'Cash' : 'bKash', payment_date: today, payment_note: '', send_sms: false });
  const [dateRange, setDateRange] = useState({ start_date: today.slice(0, 8) + '01', end_date: today });

  const loadData = async () => {
    setError('');
    try {
      const [headsRes, billRes] = await Promise.all([
        api.get('/api/v1/fees/heads'),
        api.get('/api/v1/fees/bills', {
          params: canCollect
            ? (filters.year ? { academic_year_id: filters.year } : {})
            : { student_id: user?.student_profile_id },
        }),
      ]);
      setHeads(headsRes.data);
      setBills(billRes.data);
      if (canCollect) {
        const [yearsRes, classesRes, studentsRes, accountsRes] = await Promise.all([
          api.get('/api/v1/academic/years'),
          api.get('/api/v1/academic/classes'),
          api.get('/api/v1/students'),
          api.get('/api/v1/accounts/ledger-accounts'),
        ]);
        setYears(yearsRes.data);
        setClasses(classesRes.data);
        setStudents(studentsRes.data);
        setAccounts(accountsRes.data);
        const yearId = filters.year || yearsRes.data.find((item) => item.is_current)?.id || yearsRes.data[0]?.id || '';
        setFilters((prev) => ({ ...prev, year: yearId }));
        setBillForm((prev) => ({ ...prev, fee_head_id: prev.fee_head_id || headsRes.data[0]?.id || '', class_id: prev.class_id || classesRes.data[0]?.id || '' }));
        setPayment((prev) => ({ ...prev, ledger_account_id: prev.ledger_account_id || accountsRes.data[0]?.id || '' }));
        if (yearId && !filters.year) {
          const { data } = await api.get('/api/v1/fees/bills', { params: { academic_year_id: yearId } });
          setBills(data);
        }
      } else if (user?.student_profile_id) {
        setStudents([{ id: user.student_profile_id, name: user.full_name, student_code: user.username }]);
        setPayment((prev) => ({ ...prev, student_id: String(user.student_profile_id) }));
      } else {
        setError('এই অ্যাকাউন্টের সঙ্গে শিক্ষার্থী প্রোফাইল যুক্ত নেই।');
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'ফি ও পেমেন্টের তথ্য লোড করা যায়নি।');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const studentById = useMemo(() => Object.fromEntries(students.map((student) => [student.id, student])), [students]);
  const billById = useMemo(() => Object.fromEntries(bills.map((bill) => [bill.id, bill])), [bills]);
  const studentBills = bills.filter((bill) => !payment.student_id || bill.student_id === Number(payment.student_id));

  const loadBills = async (year = filters.year) => {
    const { data } = await api.get('/api/v1/fees/bills', {
      params: canCollect ? (year ? { academic_year_id: year } : {}) : { student_id: user?.student_profile_id },
    });
    setBills(data);
  };

  const generateBills = async (event) => {
    event.preventDefault();
    try {
      const { data } = await api.post('/api/v1/fees/bills/generate', {
        academic_year_id: Number(filters.year),
        class_id: billForm.class_id ? Number(billForm.class_id) : null,
        fee_head_id: Number(billForm.fee_head_id),
        billing_month: Number(billForm.billing_month),
        fee_amount: billForm.fee_amount ? Number(billForm.fee_amount) : null,
      });
      showToast(`${data.length}টি বিল তৈরি হয়েছে।`);
      await loadBills();
    } catch (err) {
      showToast(err.response?.data?.detail || 'বিল তৈরি করা যায়নি।', 'error');
    }
  };

  const createFeeHead = async (event) => {
    event.preventDefault();
    try {
      await api.post('/api/v1/fees/heads', {
        ...feeHeadForm,
        default_amount: Number(feeHeadForm.default_amount || 0),
      });
      showToast('নতুন ফি হেড তৈরি হয়েছে।');
      setFeeHeadForm({ name: '', code: '', default_amount: '', is_monthly: true });
      const { data } = await api.get('/api/v1/fees/heads');
      setHeads(data);
    } catch (err) {
      showToast(err.response?.data?.detail || 'ফি হেড তৈরি করা যায়নি।', 'error');
    }
  };

  const submitPayment = async (event) => {
    event.preventDefault();
    try {
      const { data } = await api.post('/api/v1/payments/counter', {
        student_id: Number(payment.student_id),
        fee_bill_id: payment.fee_bill_id ? Number(payment.fee_bill_id) : null,
        ledger_account_id: Number(payment.ledger_account_id),
        paid_amount: Number(payment.paid_amount),
        paid_by: payment.paid_by,
        payment_channel: payment.payment_channel,
        payment_date: payment.payment_date,
        payment_note: payment.payment_note || null,
        send_sms: payment.send_sms,
      });
      showToast(`পেমেন্ট সম্পন্ন — স্লিপ ${data.slip_no}`);
      setPayment((prev) => ({ ...prev, fee_bill_id: '', paid_amount: '', payment_note: '' }));
      await loadBills();
      openAuthenticatedBlob(`/api/v1/payments/${data.id}/pdf`, `payment_${data.slip_no}.pdf`);
    } catch (err) {
      showToast(err.response?.data?.detail || 'পেমেন্ট গ্রহণ করা যায়নি।', 'error');
    }
  };

  const startOnlinePayment = async (event) => {
    event.preventDefault();
    const bill = billById[payment.fee_bill_id];
    if (!user?.student_profile_id || !bill) {
      showToast('পেমেন্টের জন্য একটি বিল নির্বাচন করুন।', 'error');
      return;
    }
    try {
      const { data } = await api.post('/api/v1/payments/online/initiate', {
        student_id: user.student_profile_id,
        fee_bill_id: bill.id,
        gateway_name: payment.payment_channel,
        paid_amount: Number(payment.paid_amount || bill.due_amount),
        paid_by: user.full_name,
      });
      setCheckout(data);
      showToast(`পেমেন্ট ${data.status === 'Pending' ? 'চেকআউট' : 'তৈরি'} হয়েছে।`);
    } catch (err) {
      showToast(err.response?.data?.detail || 'অনলাইন পেমেন্ট শুরু করা যায়নি।', 'error');
    }
  };

  const loadReports = async () => {
    try {
      const params = { academic_year_id: Number(filters.year) };
      if (filters.classId) params.class_id = Number(filters.classId);
      const [detailRes, collectionRes] = await Promise.all([
        api.get('/api/v1/fees/reports/detail-payment-status', { params }),
        api.get('/api/v1/fees/reports/collection', { params: dateRange }),
      ]);
      setReport(detailRes.data);
      setCollection(collectionRes.data);
    } catch (err) {
      showToast(err.response?.data?.detail || 'পেমেন্ট রিপোর্ট লোড করা যায়নি।', 'error');
    }
  };

  const adjustBill = async (bill, field, value) => {
    try {
      await api.patch(`/api/v1/fees/bills/${bill.id}/adjust`, { [field]: Number(value) });
      showToast('বিল সমন্বয় করা হয়েছে।');
      await loadBills();
    } catch (err) {
      showToast(err.response?.data?.detail || 'বিল সমন্বয় ব্যর্থ হয়েছে।', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="flex items-center gap-2 text-xl font-bold text-slate-800"><FaFileInvoiceDollar className="text-teal-700" /> ফি কালেকশন ও অনলাইন পেমেন্ট</h2>
        <p className="mt-1 text-sm text-slate-500">বিল তৈরি, কাউন্টার পেমেন্ট, সমন্বয় এবং পেমেন্ট রিপোর্ট।</p>
      </div>
      {error && <Alert severity="error">{error}</Alert>}
      <Paper className="overflow-hidden rounded-2xl border border-slate-200">
        <Tabs value={tab} onChange={(_, value) => setTab(value)} variant="scrollable" scrollButtons="auto">
          <Tab label={canCollect ? 'কুইক পেমেন্ট' : 'অনলাইন পেমেন্ট'} />
          {canCollect && <Tab label="বিল ও সমন্বয়" />}
          {canCollect && <Tab label="রিপোর্ট" />}
        </Tabs>
        <div className="space-y-5 p-5">
          {tab === 0 && canCollect && (
            <form onSubmit={submitPayment} className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <TextField select label="শিক্ষার্থী" value={payment.student_id} onChange={(e) => setPayment({ ...payment, student_id: e.target.value, fee_bill_id: '' })} required>
                {students.map((student) => <MenuItem key={student.id} value={student.id}>{student.name} — {student.student_code}</MenuItem>)}
              </TextField>
              <TextField select label="ফি বিল (ঐচ্ছিক)" value={payment.fee_bill_id} onChange={(e) => setPayment({ ...payment, fee_bill_id: e.target.value, paid_amount: billById[e.target.value]?.due_amount ?? payment.paid_amount })}>
                <MenuItem value="">বিল ছাড়া পেমেন্ট</MenuItem>
                {studentBills.map((bill) => <MenuItem key={bill.id} value={bill.id}>{bill.billing_label} · বকেয়া {money(bill.due_amount)}</MenuItem>)}
              </TextField>
              <TextField select label="ক্যাশ/ব্যাংক হিসাব" value={payment.ledger_account_id} onChange={(e) => setPayment({ ...payment, ledger_account_id: e.target.value })} required>
                {accounts.map((account) => <MenuItem key={account.id} value={account.id}>{account.name}</MenuItem>)}
              </TextField>
              <TextField type="number" label="পরিশোধের পরিমাণ (৳)" inputProps={{ min: 0.01, step: '0.01' }} value={payment.paid_amount} onChange={(e) => setPayment({ ...payment, paid_amount: e.target.value })} required />
              <TextField select label="পেমেন্ট মাধ্যম" value={payment.payment_channel} onChange={(e) => setPayment({ ...payment, payment_channel: e.target.value })}>
                {['Cash', 'Bank', 'bKash', 'Nagad', 'CellFin', 'SSLCommerz'].map((channel) => <MenuItem key={channel} value={channel}>{channel}</MenuItem>)}
              </TextField>
              <TextField type="date" label="পেমেন্ট তারিখ" InputLabelProps={{ shrink: true }} value={payment.payment_date} onChange={(e) => setPayment({ ...payment, payment_date: e.target.value })} required />
              <TextField label="যিনি জমা দিয়েছেন" value={payment.paid_by} onChange={(e) => setPayment({ ...payment, paid_by: e.target.value })} />
              <TextField label="নোট" value={payment.payment_note} onChange={(e) => setPayment({ ...payment, payment_note: e.target.value })} />
              <label className="flex items-center text-sm text-slate-700"><Checkbox checked={payment.send_sms} onChange={(e) => setPayment({ ...payment, send_sms: e.target.checked })} /> SMS রসিদ পাঠান</label>
              <div className="md:col-span-3 flex justify-end"><Button type="submit" variant="contained" startIcon={<FaMoneyBillWave />}>পেমেন্ট গ্রহণ ও স্লিপ প্রিন্ট</Button></div>
            </form>
          )}
          {tab === 0 && !canCollect && (
            <form onSubmit={startOnlinePayment} className="space-y-4">
              <Alert severity="info">নিরাপদ পেমেন্ট চেকআউট তৈরির পর পেমেন্ট গেটওয়ের নির্দেশনা অনুসরণ করুন।</Alert>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <TextField select label="ফি বিল" value={payment.fee_bill_id} onChange={(e) => setPayment({ ...payment, fee_bill_id: e.target.value, paid_amount: billById[e.target.value]?.due_amount ?? '' })} required>
                  {bills.map((bill) => <MenuItem key={bill.id} value={bill.id}>{bill.billing_label} · বকেয়া {money(bill.due_amount)}</MenuItem>)}
                </TextField>
                <TextField select label="পেমেন্ট গেটওয়ে" value={payment.payment_channel} onChange={(e) => setPayment({ ...payment, payment_channel: e.target.value })}>
                  {['bKash', 'Nagad', 'CellFin', 'SSLCommerz'].map((gateway) => <MenuItem key={gateway} value={gateway}>{gateway}</MenuItem>)}
                </TextField>
                <TextField type="number" label="পরিশোধের পরিমাণ (৳)" inputProps={{ min: 0.01, step: '0.01' }} value={payment.paid_amount} onChange={(e) => setPayment({ ...payment, paid_amount: e.target.value })} required />
              </div>
              <Button type="submit" variant="contained" disabled={!bills.length}>পেমেন্ট চেকআউট তৈরি করুন</Button>
              {checkout && <Alert severity="success" action={<Button component="a" href={checkout.checkout_url} target="_blank" rel="noreferrer">চেকআউটে যান</Button>}>Invoice {checkout.inv_no} · {money(checkout.amount)} · {checkout.status}</Alert>}
            </form>
          )}
          {tab === 1 && canCollect && (
            <>
              <form onSubmit={createFeeHead} className="grid grid-cols-1 items-center gap-3 rounded-xl border border-slate-200 p-4 md:grid-cols-5">
                <TextField size="small" label="নতুন ফি হেড" value={feeHeadForm.name} onChange={(e) => setFeeHeadForm({ ...feeHeadForm, name: e.target.value })} required />
                <TextField size="small" label="কোড" value={feeHeadForm.code} onChange={(e) => setFeeHeadForm({ ...feeHeadForm, code: e.target.value })} required />
                <TextField size="small" type="number" label="ডিফল্ট পরিমাণ" inputProps={{ min: 0, step: '0.01' }} value={feeHeadForm.default_amount} onChange={(e) => setFeeHeadForm({ ...feeHeadForm, default_amount: e.target.value })} />
                <label className="flex items-center text-sm text-slate-700"><Checkbox checked={feeHeadForm.is_monthly} onChange={(e) => setFeeHeadForm({ ...feeHeadForm, is_monthly: e.target.checked })} /> মাসিক ফি</label>
                <Button type="submit" variant="outlined">ফি হেড যোগ</Button>
              </form>
              <form onSubmit={generateBills} className="grid grid-cols-1 items-center gap-3 md:grid-cols-5">
                <TextField select label="শিক্ষাবর্ষ" value={filters.year} onChange={(e) => setFilters({ ...filters, year: e.target.value })} required>
                  {years.map((year) => <MenuItem key={year.id} value={year.id}>{year.name}</MenuItem>)}
                </TextField>
                <TextField select label="ফি হেড" value={billForm.fee_head_id} onChange={(e) => setBillForm({ ...billForm, fee_head_id: e.target.value })} required>
                  {heads.map((head) => <MenuItem key={head.id} value={head.id}>{head.name}</MenuItem>)}
                </TextField>
                <TextField select label="শ্রেণি (সব শ্রেণি)" value={billForm.class_id} onChange={(e) => setBillForm({ ...billForm, class_id: e.target.value })}>
                  <MenuItem value="">সব শ্রেণি</MenuItem>
                  {classes.map((schoolClass) => <MenuItem key={schoolClass.id} value={schoolClass.id}>{schoolClass.name}</MenuItem>)}
                </TextField>
                <TextField select label="মাস" value={billForm.billing_month} onChange={(e) => setBillForm({ ...billForm, billing_month: e.target.value })}>
                  {monthNames.map((name, index) => <MenuItem key={name} value={index + 1}>{name}</MenuItem>)}
                </TextField>
                <div className="flex gap-2"><TextField type="number" label="পরিমাণ (ঐচ্ছিক)" value={billForm.fee_amount} onChange={(e) => setBillForm({ ...billForm, fee_amount: e.target.value })} /><Button type="submit" variant="contained">বিল তৈরি</Button></div>
              </form>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-100"><tr><th className="p-3">শিক্ষার্থী</th><th className="p-3">বিলিং</th><th className="p-3">ফি</th><th className="p-3">ওয়েভার</th><th className="p-3">জমা</th><th className="p-3">বকেয়া</th><th className="p-3">ওয়েভার সমন্বয়</th></tr></thead>
                  <tbody className="divide-y">{bills.map((bill) => (
                    <tr key={bill.id}><td className="p-3">{studentById[bill.student_id]?.name || bill.student_id}</td><td className="p-3">{bill.billing_label}</td><td className="p-3">{money(bill.fee_amount)}</td><td className="p-3">{money(bill.waiver_amount)}</td><td className="p-3">{money(bill.paid_amount)}</td><td className="p-3 font-semibold">{money(bill.due_amount)}</td><td className="p-3"><Button size="small" onClick={() => { const value = window.prompt('নতুন ওয়েভার পরিমাণ', bill.waiver_amount); if (value !== null && value.trim() !== '') adjustBill(bill, 'waiver_amount', value); }}>সমন্বয়</Button></td></tr>
                  ))}{bills.length === 0 && <tr><td colSpan={7} className="p-6 text-center text-slate-500">এই শিক্ষাবর্ষে কোনো বিল নেই।</td></tr>}</tbody>
                </table>
              </div>
            </>
          )}
          {tab === (canCollect ? 2 : 1) && canCollect && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <TextField select size="small" label="শিক্ষাবর্ষ" value={filters.year} onChange={(e) => setFilters({ ...filters, year: e.target.value })} sx={{ minWidth: 140 }}>
                  {years.map((year) => <MenuItem key={year.id} value={year.id}>{year.name}</MenuItem>)}
                </TextField>
                <TextField select size="small" label="শ্রেণি" value={filters.classId} onChange={(e) => setFilters({ ...filters, classId: e.target.value })} sx={{ minWidth: 140 }}>
                  <MenuItem value="">সব শ্রেণি</MenuItem>{classes.map((schoolClass) => <MenuItem key={schoolClass.id} value={schoolClass.id}>{schoolClass.name}</MenuItem>)}
                </TextField>
                <TextField type="date" size="small" label="শুরু" InputLabelProps={{ shrink: true }} value={dateRange.start_date} onChange={(e) => setDateRange({ ...dateRange, start_date: e.target.value })} />
                <TextField type="date" size="small" label="শেষ" InputLabelProps={{ shrink: true }} value={dateRange.end_date} onChange={(e) => setDateRange({ ...dateRange, end_date: e.target.value })} />
                <Button variant="contained" startIcon={<FaSearch />} onClick={loadReports}>রিপোর্ট দেখুন</Button>
              </div>
              {collection && <Alert severity="info">মোট {collection.count}টি লেনদেন · আদায় {money(collection.total_paid_bdt)}</Alert>}
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-sm"><thead className="bg-slate-100"><tr><th className="p-3">শিক্ষার্থী</th><th className="p-3">আইডি</th><th className="p-3">মাসভিত্তিক জমা/বকেয়া</th><th className="p-3">মোট জমা</th><th className="p-3">মোট বকেয়া</th></tr></thead>
                  <tbody className="divide-y">{report.map((row) => <tr key={row.student_id}><td className="p-3 font-medium">{row.name}</td><td className="p-3">{row.student_code}</td><td className="p-3"><div className="flex min-w-[640px] gap-2">{Object.entries(row.months).map(([month, amounts]) => <span key={month} className="rounded bg-slate-50 px-2 py-1 text-xs">{month.slice(0, 3)}<br />{money(amounts.paid)} / {money(amounts.due)}</span>)}</div></td><td className="p-3">{money(row.total_paid)}</td><td className="p-3 font-semibold">{money(row.total_dues)}</td></tr>)}</tbody>
                </table>
              </div>
              {collection?.transactions?.length > 0 && <div className="overflow-x-auto rounded-xl border border-slate-200"><table className="w-full text-left text-sm"><thead className="bg-slate-100"><tr><th className="p-3">স্লিপ</th><th className="p-3">তারিখ</th><th className="p-3">শিক্ষার্থী ID</th><th className="p-3">মাধ্যম</th><th className="p-3">পরিমাণ</th><th className="p-3">স্লিপ PDF</th></tr></thead><tbody className="divide-y">{collection.transactions.map((transaction) => <tr key={transaction.id}><td className="p-3">{transaction.slip_no}</td><td className="p-3">{transaction.payment_date}</td><td className="p-3">{transaction.student_id}</td><td className="p-3">{transaction.payment_channel}</td><td className="p-3">{money(transaction.paid_amount)}</td><td className="p-3"><Button size="small" startIcon={<FaFilePdf />} onClick={() => openAuthenticatedBlob(`/api/v1/payments/${transaction.id}/pdf`, `slip_${transaction.slip_no}.pdf`)}>PDF</Button></td></tr>)}</tbody></table></div>}
            </div>
          )}
        </div>
      </Paper>
    </div>
  );
}
