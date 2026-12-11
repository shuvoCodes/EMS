import { useEffect, useState } from 'react';
import { Button, Checkbox, Chip, FormControlLabel, MenuItem, Paper, Tab, Tabs, TextField } from '@mui/material';
import { FaCreditCard, FaFileInvoiceDollar, FaFilePdf, FaMoneyBillWave, FaReceipt } from 'react-icons/fa';
import { api, openAuthenticatedBlob } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const GATEWAYS = ['bKash', 'Nagad', 'CellFin', 'SSLCommerz'];

export default function FeesPaymentsPage() {
  const { hasRole } = useAuth();
  const { showToast } = useToast();
  const [tab, setTab] = useState(0);

  const [years, setYears] = useState([]);
  const [students, setStudents] = useState([]);
  const [feeHeads, setFeeHeads] = useState([]);
  const [bills, setBills] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [collectionReport, setCollectionReport] = useState(null);
  const [detailStatus, setDetailStatus] = useState([]);

  const [billGen, setBillGen] = useState({ academic_year_id: '', student_id: '', fee_head_id: '', billing_month: 1 });
  const [counterForm, setCounterForm] = useState({ student_id: '', fee_bill_id: '', ledger_account_id: '', paid_amount: 1500, paid_by: 'Guardian/Student', payment_note: '', send_sms: true });
  const [lastTrx, setLastTrx] = useState(null);
  const [onlineForm, setOnlineForm] = useState({ student_id: '', fee_bill_id: '', gateway_name: 'bKash', paid_amount: 1500 });
  const [pendingInv, setPendingInv] = useState(null);

  const loadAll = async () => {
    const [yrRes, stRes, headRes, billRes] = await Promise.all([
      api.get('/api/v1/academic/years'),
      api.get('/api/v1/students'),
      api.get('/api/v1/fees/heads'),
      api.get('/api/v1/fees/bills'),
    ]);
    setYears(yrRes.data);
    setStudents(stRes.data);
    setFeeHeads(headRes.data);
    setBills(billRes.data);

    const defYr = yrRes.data[0]?.id || '';
    const defSt = stRes.data[0]?.id || '';
    const defHead = headRes.data[0]?.id || '';
    setBillGen((p) => ({ ...p, academic_year_id: p.academic_year_id || defYr, student_id: p.student_id || defSt, fee_head_id: p.fee_head_id || defHead }));
    setCounterForm((p) => ({ ...p, student_id: p.student_id || defSt }));
    setOnlineForm((p) => ({ ...p, student_id: p.student_id || defSt }));

    if (hasRole('admin', 'principal', 'accountant')) {
      const [acctRes, colRes] = await Promise.all([
        api.get('/api/v1/accounts/ledger-accounts'),
        api.get('/api/v1/fees/reports/collection'),
      ]);
      setAccounts(acctRes.data);
      setCollectionReport(colRes.data);
      if (acctRes.data[0]) setCounterForm((p) => ({ ...p, ledger_account_id: p.ledger_account_id || acctRes.data[0].id }));
      if (defYr) {
        const detRes = await api.get(`/api/v1/fees/reports/detail-payment-status?academic_year_id=${defYr}`);
        setDetailStatus(detRes.data);
      }
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const generateBill = async (e) => {
    e.preventDefault();
    await api.post('/api/v1/fees/bills/generate', {
      ...billGen,
      academic_year_id: Number(billGen.academic_year_id),
      student_id: Number(billGen.student_id),
      fee_head_id: Number(billGen.fee_head_id),
      billing_month: Number(billGen.billing_month),
    });
    showToast('মাসিক ফি বিল তৈরি হয়েছে।');
    loadAll();
  };

  const collectCounter = async (e) => {
    e.preventDefault();
    const { data } = await api.post('/api/v1/payments/counter', {
      ...counterForm,
      student_id: Number(counterForm.student_id),
      fee_bill_id: counterForm.fee_bill_id ? Number(counterForm.fee_bill_id) : null,
      ledger_account_id: Number(counterForm.ledger_account_id),
      paid_amount: Number(counterForm.paid_amount),
    });
    setLastTrx(data);
    showToast(`পেমেন্ট সম্পন্ন! স্লিপ নং: ${data.slip_no}`);
    loadAll();
  };

  const initiateOnline = async (e) => {
    e.preventDefault();
    const { data } = await api.post('/api/v1/payments/online/initiate', {
      ...onlineForm,
      student_id: Number(onlineForm.student_id),
      fee_bill_id: Number(onlineForm.fee_bill_id),
      paid_amount: Number(onlineForm.paid_amount),
    });
    setPendingInv(data);
    showToast(`${data.gateway_name} ইনভয়েস তৈরি হয়েছে (${data.inv_no})`);
  };

  const confirmOnlineSandbox = async () => {
    if (!pendingInv) return;
    const { data } = await api.post(
      '/api/v1/payments/online/webhook',
      {
        inv_no: pendingInv.inv_no,
        gateway_name: pendingInv.gateway_name,
        gateway_trx_id: `TRX-${Date.now()}`,
        status: 'Paid',
        paid_amount: pendingInv.amount,
        send_sms: true,
      },
      { headers: { 'x-webhook-secret': 'dev-webhook-secret' } }
    );
    setLastTrx(data);
    setPendingInv(null);
    showToast('অনলাইন পেমেন্ট ভেরিফাই ও ডে বুকে সমন্বয় সম্পন্ন!');
    loadAll();
  };

  const studentMap = Object.fromEntries(students.map((s) => [s.id, s]));

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
        <FaFileInvoiceDollar className="text-teal-700" /> ফি ম্যানেজমেন্ট, অনলাইন পেমেন্ট ও আর্থিক রিপোর্ট
      </h2>

      <Paper className="rounded-2xl border border-slate-200 overflow-hidden">
        <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" scrollButtons="auto">
          <Tab label="কুইক কাউন্টার কালেকশন" />
          <Tab label="ফি বিল তৈরি ও বকেয়া" />
          <Tab label="অনলাইন পেমেন্ট (bKash/Nagad)" />
          <Tab label="ডিটেইল পেমেন্ট স্ট্যাটাস" />
          <Tab label="পেমেন্ট কালেকশন রিপোর্ট" />
        </Tabs>

        <div className="p-5">
          {tab === 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form onSubmit={collectCounter} className="space-y-3">
                <h3 className="font-bold text-slate-800">কাউন্টার ফি কালেকশন ফর্ম</h3>
                <TextField select fullWidth size="small" label="শিক্ষার্থী" value={counterForm.student_id} onChange={(e) => setCounterForm({ ...counterForm, student_id: e.target.value })} required>
                  {students.map((s) => <MenuItem key={s.id} value={s.id}>{s.name} ({s.student_code})</MenuItem>)}
                </TextField>
                <TextField select fullWidth size="small" label="ফি বিল (ঐচ্ছিক)" value={counterForm.fee_bill_id} onChange={(e) => setCounterForm({ ...counterForm, fee_bill_id: e.target.value })}>
                  <MenuItem value="">সরাসরি ফি গ্রহণ</MenuItem>
                  {bills.filter((b) => b.status !== 'paid').map((b) => (
                    <MenuItem key={b.id} value={b.id}>{b.billing_label} — বকেয়া ৳{b.due_amount}</MenuItem>
                  ))}
                </TextField>
                <TextField select fullWidth size="small" label="জমা অ্যাকাউন্ট" value={counterForm.ledger_account_id} onChange={(e) => setCounterForm({ ...counterForm, ledger_account_id: e.target.value })} required>
                  {accounts.map((a) => <MenuItem key={a.id} value={a.id}>{a.name} (৳{a.current_balance})</MenuItem>)}
                </TextField>
                <TextField fullWidth size="small" type="number" label="জমার পরিমাণ (টাকা)" value={counterForm.paid_amount} onChange={(e) => setCounterForm({ ...counterForm, paid_amount: e.target.value })} required />
                <TextField fullWidth size="small" label="নোট" value={counterForm.payment_note} onChange={(e) => setCounterForm({ ...counterForm, payment_note: e.target.value })} />
                <FormControlLabel
                  control={<Checkbox checked={counterForm.send_sms} onChange={(e) => setCounterForm({ ...counterForm, send_sms: e.target.checked })} />}
                  label="পেমেন্ট নিশ্চিতকরণ এসএমএস পাঠান (Send SMS)"
                />
                <Button type="submit" variant="contained" fullWidth startIcon={<FaMoneyBillWave />}>
                  পেমেন্ট সম্পন্ন ও স্লিপ তৈরি করুন
                </Button>
              </form>

              {lastTrx && (
                <div className="rounded-2xl bg-teal-50 border border-teal-200 p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-teal-900 flex items-center gap-2"><FaReceipt /> পেমেন্ট রসিদ তৈরি হয়েছে</h4>
                    <Chip size="small" label={lastTrx.status} color="success" />
                  </div>
                  <p className="text-sm">স্লিপ নং: <span className="font-bold">{lastTrx.slip_no}</span></p>
                  <p className="text-sm">পরিমাণ: <span className="font-bold">৳ {lastTrx.paid_amount}</span></p>
                  <p className="text-xs text-slate-600">কথায়: {lastTrx.in_words}</p>
                  <Button
                    variant="contained"
                    startIcon={<FaFilePdf />}
                    onClick={() => openAuthenticatedBlob(`/api/v1/payments/${lastTrx.id}/pdf`, `slip_${lastTrx.slip_no}.pdf`)}
                  >
                    ডুয়েল-কপি স্লিপ PDF প্রিন্ট
                  </Button>
                </div>
              )}
            </div>
          )}

          {tab === 1 && (
            <div className="space-y-5">
              <form onSubmit={generateBill} className="grid grid-cols-1 md:grid-cols-5 gap-2 items-center">
                <TextField select size="small" label="শিক্ষাবর্ষ" value={billGen.academic_year_id} onChange={(e) => setBillGen({ ...billGen, academic_year_id: e.target.value })}>
                  {years.map((y) => <MenuItem key={y.id} value={y.id}>{y.name}</MenuItem>)}
                </TextField>
                <TextField select size="small" label="শিক্ষার্থী" value={billGen.student_id} onChange={(e) => setBillGen({ ...billGen, student_id: e.target.value })}>
                  {students.map((s) => <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>)}
                </TextField>
                <TextField select size="small" label="ফি খাত" value={billGen.fee_head_id} onChange={(e) => setBillGen({ ...billGen, fee_head_id: e.target.value })}>
                  {feeHeads.map((h) => <MenuItem key={h.id} value={h.id}>{h.name} (৳{h.default_amount})</MenuItem>)}
                </TextField>
                <TextField size="small" type="number" label="মাস (১-১২)" value={billGen.billing_month} onChange={(e) => setBillGen({ ...billGen, billing_month: e.target.value })} />
                <Button type="submit" variant="contained">বিল তৈরি করুন</Button>
              </form>

              <div className="overflow-x-auto border rounded-xl">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-100">
                    <tr>
                      <th className="p-3">শিক্ষার্থী</th>
                      <th className="p-3">মাস / বিবরণ</th>
                      <th className="p-3">মোট ফি</th>
                      <th className="p-3">পরিশোধিত</th>
                      <th className="p-3">বকেয়া</th>
                      <th className="p-3">অবস্থা</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {bills.map((b) => (
                      <tr key={b.id}>
                        <td className="p-3 font-medium">{studentMap[b.student_id]?.name || b.student_id}</td>
                        <td className="p-3">{b.billing_label}</td>
                        <td className="p-3">৳ {b.fee_amount}</td>
                        <td className="p-3 text-emerald-700 font-semibold">৳ {b.paid_amount}</td>
                        <td className="p-3 text-rose-600 font-semibold">৳ {b.due_amount}</td>
                        <td className="p-3">
                          <Chip size="small" label={b.status === 'paid' ? 'পরিশোধিত' : b.status === 'partial' ? 'আংশিক' : 'বকেয়া'} color={b.status === 'paid' ? 'success' : 'warning'} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 2 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <form onSubmit={initiateOnline} className="space-y-3">
                <h3 className="font-bold text-slate-800 flex items-center gap-2"><FaCreditCard className="text-teal-700" /> অনলাইন গেটওয়ে চেকআউট</h3>
                <TextField select fullWidth size="small" label="শিক্ষার্থী" value={onlineForm.student_id} onChange={(e) => setOnlineForm({ ...onlineForm, student_id: e.target.value })} required>
                  {students.map((s) => <MenuItem key={s.id} value={s.id}>{s.name} ({s.student_code})</MenuItem>)}
                </TextField>
                <TextField select fullWidth size="small" label="বকেয়া বিল" value={onlineForm.fee_bill_id} onChange={(e) => setOnlineForm({ ...onlineForm, fee_bill_id: e.target.value })} required>
                  {bills.filter((b) => b.status !== 'paid').map((b) => (
                    <MenuItem key={b.id} value={b.id}>{b.billing_label} — বকেয়া ৳{b.due_amount}</MenuItem>
                  ))}
                </TextField>
                <div className="flex flex-wrap gap-2">
                  {GATEWAYS.map((gw) => (
                    <Button
                      key={gw}
                      variant={onlineForm.gateway_name === gw ? 'contained' : 'outlined'}
                      onClick={() => setOnlineForm({ ...onlineForm, gateway_name: gw })}
                    >
                      {gw}
                    </Button>
                  ))}
                </div>
                <TextField fullWidth size="small" type="number" label="পরিমাণ (টাকা)" value={onlineForm.paid_amount} onChange={(e) => setOnlineForm({ ...onlineForm, paid_amount: e.target.value })} required />
                <Button type="submit" variant="contained" fullWidth>পেমেন্ট ইনভয়েস তৈরি করুন</Button>
              </form>

              {pendingInv && (
                <div className="rounded-2xl bg-amber-50 border border-amber-200 p-5 space-y-3">
                  <h4 className="font-bold text-amber-900">{pendingInv.gateway_name} গেটওয়ে স্যান্ডবক্স</h4>
                  <p className="text-sm">ইনভয়েস নং: <span className="font-bold">{pendingInv.inv_no}</span></p>
                  <p className="text-sm">PS নং: {pendingInv.ps_no}</p>
                  <p className="text-sm">পরিমাণ: <span className="font-bold">৳ {pendingInv.amount}</span></p>
                  <Button variant="contained" color="success" onClick={confirmOnlineSandbox}>
                    গেটওয়ে ওয়েবহুক নিশ্চিত করুন (Paid)
                  </Button>
                </div>
              )}
            </div>
          )}

          {tab === 3 && (
            <div className="overflow-x-auto border rounded-xl">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100">
                  <tr>
                    <th className="p-2.5 sticky left-0 bg-slate-100">শিক্ষার্থী</th>
                    <th className="p-2.5">রোল</th>
                    <th className="p-2.5">মোট পরিশোধ</th>
                    <th className="p-2.5">মোট বকেয়া</th>
                    <th className="p-2.5">সর্বমোট (TK)</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {detailStatus.map((r) => (
                    <tr key={r.student_id}>
                      <td className="p-2.5 font-semibold sticky left-0 bg-white">{r.name} ({r.student_code})</td>
                      <td className="p-2.5">{r.class_roll}</td>
                      <td className="p-2.5 text-emerald-700 font-bold">৳ {r.total_paid}</td>
                      <td className="p-2.5 text-rose-600 font-bold">৳ {r.total_dues}</td>
                      <td className="p-2.5 font-bold">৳ {r.gross_total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 4 && collectionReport && (
            <div className="space-y-3">
              <div className="flex items-center justify-between bg-slate-50 p-3 rounded-xl border">
                <span className="text-sm font-semibold">মোট লেনদেন: {collectionReport.count}টি</span>
                <span className="text-base font-bold text-teal-700">মোট আদায়: ৳ {collectionReport.total_paid_bdt}</span>
              </div>
              <div className="overflow-x-auto border rounded-xl">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-100">
                    <tr>
                      <th className="p-3">স্লিপ নং</th>
                      <th className="p-3">তারিখ</th>
                      <th className="p-3">মাধ্যম</th>
                      <th className="p-3">আদায়কারী</th>
                      <th className="p-3">পরিমাণ</th>
                      <th className="p-3">PDF</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {collectionReport.transactions.map((t) => (
                      <tr key={t.id}>
                        <td className="p-3 font-semibold">{t.slip_no}</td>
                        <td className="p-3">{t.payment_date}</td>
                        <td className="p-3">{t.payment_channel}</td>
                        <td className="p-3">{t.received_by}</td>
                        <td className="p-3 font-bold">৳ {t.paid_amount}</td>
                        <td className="p-3">
                          <Button size="small" variant="outlined" onClick={() => openAuthenticatedBlob(`/api/v1/payments/${t.id}/pdf`, `slip_${t.slip_no}.pdf`)}>
                            PDF
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </Paper>
    </div>
  );
}
