import { useCallback, useEffect, useState } from 'react';
import {
  Alert, Autocomplete, Button, Checkbox, Chip, Dialog, DialogActions, DialogContent, DialogTitle,
  FormControlLabel, LinearProgress, MenuItem, Paper, Tab, Tabs, TextField,
} from '@mui/material';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { downloadReceipt, printReceipt, ReceiptPreview } from '../components/receipts';
import StatementPad from '../components/markaz/StatementPad';

const GATEWAYS = ['bKash', 'Nagad', 'CellFin', 'SSLCommerz'];
const CHANNELS = ['Cash', 'Bank', 'bKash', 'Nagad'];
const DEFAULT_HEAD = { name: 'সাধারণ ফি', code: 'DEFAULT', default_amount: 0, is_monthly: true };
// [API field, Bangla label, receipt box]
const PARTS = [
  ['fee_amount', 'বেতন (৳)', 'salary'],
  ['admission_fee', 'ভর্তি ফি (৳)', 'admission'],
  ['food_allowance', 'খোরাকী (৳)', 'food'],
  ['egg_khash_expense', 'ডিম/খাস (৳)', 'dimKhas'],
  ['miscellaneous_expense', 'বিবিধ (৳)', 'misc'],
];
const ADJUST = [
  ['waiver_amount', 'মওকুফ (৳)'], ['fine_amount', 'জরিমানা (৳)'], ['uspc', 'USPC (৳)'], ['payment_adjust', 'পেমেন্ট সমন্বয় (৳)'],
  ...PARTS.slice(1),
];

const num = (v) => Number(v || 0);
const taka = (v) => `৳ ${num(v).toLocaleString('en-IN')}`;
const sum = (rows, key) => rows.reduce((s, r) => s + num(r[key]), 0);
const today = () => new Date().toLocaleDateString('en-CA');
// Some endpoints may wrap the list in an object, e.g. { students: [...] }. Always return an array.
const list = (v) => (Array.isArray(v) ? v : Object.values(v || {}).find(Array.isArray) || []);
const cancelled = (x) => String(x.status).toLowerCase().startsWith('cancel');
const open = (b) => !cancelled(b) && b.status !== 'paid' && num(b.due_amount) > 0;
const statusText = (b) => (b.status === 'paid' ? 'পরিশোধিত' : cancelled(b) ? 'বাতিল' : b.status === 'partial' ? 'আংশিক' : 'বকেয়া');
const unpaid = (x) => /^(cancel|fail|pending|initiat)/i.test(String(x.status));
// Order in which part payments fill the receipt boxes. Change it if the madrasa uses another order.
const BOX_ORDER = ['admission', 'food', 'dimKhas', 'salary', 'misc'];

// Splits one payment into receipt boxes. `prior` is what was already paid on the same bill.
function splitFees(bill, head, prior, amount) {
  if (!bill) return { misc: amount };
  const due = Object.fromEntries(PARTS.map(([key, , box]) => [box, num(bill[key])]));
  // Older bills under a specific fee head keep fee_amount in that head's box.
  // A generic/unrecognized fee head falls back to salary instead of misc; misc
  // is reserved for the bill's explicit miscellaneous_expense amount.
  let main = 'salary';
  if (head && head.code !== DEFAULT_HEAD.code) {
    const label = `${head.code} ${head.name}`.toLowerCase();
    main = [
      ['admission', /admission|ভর্তি/], ['food', /food|meal|boarding|খোরাকী|খোরাকি|খাবার/],
      ['dimKhas', /egg|special|khas|ডিম|খাস/], ['salary', /tuition|salary|monthly|বেতন/],
    ].find(([, pattern]) => pattern.test(label))?.[0] || 'salary';
    if (main !== 'salary') { due[main] += due.salary; due.salary = 0; }
  }
  let waiver = num(bill.waiver_amount);
  for (const box of [main, ...BOX_ORDER]) {
    const off = Math.min(due[box], waiver);
    due[box] -= off;
    waiver -= off;
  }
  due.misc += num(bill.fine_amount);

  const fees = {};
  let skip = prior;
  let left = amount;
  for (const box of BOX_ORDER) {
    const used = Math.min(due[box], skip);
    skip -= used;
    const take = Math.min(due[box] - used, left);
    if (take > 0) fees[box] = take;
    left -= take;
  }
  if (left > 0) fees.misc = (fees.misc || 0) + left;
  return fees;
}
const latinDigits = (s) => s.replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d));

function downloadCsv(name, rows) {
  const cell = (v) => {
    const s = String(v ?? '');
    return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
  };
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\uFEFF' + rows.map((r) => r.map(cell).join(',')).join('\n')], { type: 'text/csv' }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function Table({ head, rows }) {
  return (
    <div className="overflow-x-auto border border-slate-200 rounded-xl">
      <table className="w-full text-sm text-left whitespace-nowrap">
        <thead className="bg-slate-50 text-slate-600">
          <tr>{head.map((h) => <th key={h} className="px-3 py-3">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map(([key, ...cells]) => (
            <tr key={key} className="hover:bg-slate-50">
              {cells.map((c, i) => <td key={i} className="px-3 py-2">{c}</td>)}
            </tr>
          ))}
          {!rows.length && <tr><td colSpan={head.length} className="p-8 text-center text-slate-500">কোনো তথ্য নেই।</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

const Pick = ({ label, value, onChange, options, ...rest }) => (
  <TextField select size="small" label={label} value={value} onChange={(e) => onChange(e.target.value)} {...rest}>
    {options.map(([v, text]) => <MenuItem key={v} value={v}>{text}</MenuItem>)}
  </TextField>
);

const Field = ({ label, value, onChange, type = 'text', ...rest }) => (
  <TextField size="small" type={type} label={label} value={value} onChange={(e) => onChange(e.target.value)} InputLabelProps={{ shrink: true }} {...rest} />
);

export default function FeesPaymentsPage() {
  const { hasRole } = useAuth();
  const { showToast } = useToast();
  const staff = hasRole('admin', 'principal', 'accountant');
  const manage = hasRole('admin', 'principal');

  const [tab, setTab] = useState(staff ? 'collect' : 'bills');
  const [data, setData] = useState({ years: [], students: [], heads: [], bills: [], accounts: [], classes: [], sections: [] });
  const [report, setReport] = useState({ transactions: [], total_paid_bdt: 0 });
  const [statementRows, setStatementRows] = useState([]);
  const [activeStatement, setActiveStatement] = useState(null);
  const [filter, setFilter] = useState({ q: '', roll: '', class_id: '', section_id: '', due: 'all' });
  const [detail, setDetail] = useState(null);
  const [year, setYear] = useState('');
  const [range, setRange] = useState({ start_date: today().slice(0, 8) + '01', end_date: today() });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('due');
  const [busy, setBusy] = useState(false);
  const [modal, setModal] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [receiptPreview, setReceiptPreview] = useState(null);
  const [invoice, setInvoice] = useState(null);

  const blankPay = { student_id: '', fee_bill_id: '', ledger_account_id: '', paid_amount: '', payment_channel: 'Cash', paid_by: 'Guardian', payment_date: today(), payment_note: '', send_sms: true };
  const [pay, setPay] = useState(blankPay);
  const [online, setOnline] = useState({ student_id: '', fee_bill_id: '', gateway_name: 'bKash', paid_amount: '' });
  const blankAmounts = Object.fromEntries([...PARTS.map(([k]) => [k, '']), ['waiver_amount', ''], ['fine_amount', '']]);
  const [gen, setGen] = useState({ academic_year_id: '', class_id: '', student_id: '', billing_month: new Date().getMonth() + 1, billing_label: '', ...blankAmounts });

  const run = async (task, message) => {
    setBusy(true);
    try {
      await task();
      if (message) showToast(message);
      return true;
    } catch (err) {
      const d = err.response?.data?.detail;
      showToast(Array.isArray(d) ? d.map((x) => `${x.loc?.at(-1)}: ${x.msg}`).join(', ') : d || err.message || 'অনুরোধটি সম্পন্ন হয়নি।', 'error');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const get = async (url, params) => (await api.get(`/api/v1/${url}`, { params })).data;

  const load = async () => {
    let [years, students, heads, bills, classes, sections, accounts] = await Promise.all([
      get('academic/years'), get('students'), get('fees/heads'), get('fees/bills'), get('academic/classes'), get('academic/sections').catch(() => []),
      staff ? get('accounts/ledger-accounts') : [],
    ]);
    [years, students, heads, bills, classes, sections, accounts] = [years, students, heads, bills, classes, sections, accounts].map(list);
    setData({ years, students, heads, bills, classes, sections, accounts });
    const first = years[0]?.id || '';
    setYear((y) => y || first);
    setGen((g) => ({ ...g, academic_year_id: g.academic_year_id || first }));
    setPay((p) => ({ ...p, ledger_account_id: p.ledger_account_id || accounts[0]?.id || '' }));
  };

  const loadReport = useCallback(async () => {
    if (!staff) return;
    const r = await get('fees/reports/collection', range);
    setReport({ ...r, transactions: Array.isArray(r.transactions) ? r.transactions : [] });
  }, [staff, range]);

  useEffect(() => { run(load); }, []);
  useEffect(() => { run(loadReport); }, [loadReport]);
  useEffect(() => {
    if (!staff || !year) return undefined;
    let stale = false;
    run(async () => {
      const rows = await get('fees/reports/detail-payment-status', { academic_year_id: year, class_id: filter.class_id || undefined });
      if (!stale) setStatementRows(list(rows));
    });
    return () => { stale = true; };
  }, [year, filter.class_id, data.bills]);

  const refresh = () => Promise.all([load(), loadReport()]);

  const studentOf = (id) => data.students.find((s) => s.id === id);
  const studentName = (id) => studentOf(id)?.name || id;
  const className = (id) => data.classes.find((c) => c.id === studentOf(id)?.class_id)?.name || '';
  const billLabel = (id) => data.bills.find((b) => b.id === id)?.billing_label || 'সরাসরি গ্রহণ';
  const billOptions = (studentId) => data.bills.filter((b) => b.student_id === studentId && open(b));
  const dueBills = data.bills.filter(open);
  const shownBills = data.bills.filter((b) =>
    (status === 'all' || (status === 'due' ? open(b) : b.status === status)) &&
    `${studentName(b.student_id)} ${b.billing_label}`.toLowerCase().includes(search.toLowerCase()));
  const live = report.transactions.filter((t) => !cancelled(t));

  const q = filter.q.trim().toLowerCase();
  const roll = latinDigits(filter.roll.trim());
  const shownStatement = statementRows.filter((r) =>
    `${r.name} ${r.student_code}`.toLowerCase().includes(q) &&
    (!roll || String(r.class_roll) === roll) &&
    (!filter.section_id || studentOf(r.student_id)?.section_id === filter.section_id) &&
    (filter.due === 'all' || (filter.due === 'due') === (num(r.total_dues) > 0)));
  const setF = (patch) => setFilter((f) => ({ ...f, ...patch }));

  // The payments API has no student or bill filter, so read every page and filter here.
  const allPayments = async () => {
    const all = [];
    for (; ;) {
      const page = await get('payments', { limit: 100, offset: all.length });
      const items = list(page);
      all.push(...items);
      if (!items.length || all.length >= (page.total ?? all.length)) return all;
    }
  };

  const studentDetail = async (row) => {
    const bills = list(await get('fees/bills', { student_id: row.student_id, academic_year_id: year }));
    const all = await allPayments();
    const payments = all.filter((p) => p.student_id === row.student_id)
      .sort((a, b) => String(b.payment_date).localeCompare(String(a.payment_date)));
    return { row, bills, payments };
  };

  // Opens the statement on the madrasa pad.
  const printPdf = (title, sections) => setActiveStatement({ title, meta: { 'তারিখ': today() }, sections });

  const printStudent = ({ row, bills, payments }) => printPdf(`${row.name} (${row.student_code}) এর স্টেটমেন্ট`, [
    { heading: `শ্রেণি: ${className(row.student_id)}, রোল: ${row.class_roll}, শিক্ষাবর্ষ: ${data.years.find((y) => y.id === year)?.name || ''}`, head: ['পরিশোধ', 'বকেয়া', 'সর্বমোট'], rows: [[taka(row.total_paid), taka(row.total_dues), taka(row.gross_total)]] },
    {
      heading: 'বিল',
      head: ['বিবরণ', 'ফি', 'পরিশোধিত', 'বকেয়া', 'ভর্তি ফি', 'খোরাকী', 'ডিম/খাস', 'বিবিধ', 'মওকুফ', 'জরিমানা', 'অবস্থা'],
      rows: bills.map((b) => [
        b.billing_label,
        taka(b.fee_amount),
        taka(b.paid_amount),
        taka(b.due_amount),
        taka(b.admission_fee),
        taka(b.food_allowance),
        taka(b.egg_khash_expense),
        taka(b.miscellaneous_expense),
        taka(b.waiver_amount),
        taka(b.fine_amount),
        statusText(b),
      ]),
    },
    { heading: 'সব লেনদেন', head: ['তারিখ', 'স্লিপ', 'বিবরণ', 'পরিমাণ', 'অবস্থা'], rows: payments.map((p) => [p.payment_date, p.slip_no, billLabel(p.fee_bill_id), taka(p.paid_amount), cancelled(p) ? 'বাতিল' : p.status]) },
  ]);

  const printList = () => printPdf('শিক্ষার্থী স্টেটমেন্ট', [{
    heading: `মোট পরিশোধ ${taka(sum(shownStatement, 'total_paid'))}, মোট বকেয়া ${taka(sum(shownStatement, 'total_dues'))}`,
    head: ['নাম', 'কোড', 'শ্রেণি', 'রোল', 'পরিশোধ', 'বকেয়া', 'সর্বমোট'],
    rows: shownStatement.map((r) => [r.name, r.student_code, className(r.student_id), r.class_roll, taka(r.total_paid), taka(r.total_dues), taka(r.gross_total)]),
  }]);

  const studentPicker = (value, onPick, required = true) => (
    <Autocomplete size="small" options={data.students}
      value={studentOf(value) || null}
      getOptionLabel={(s) => `${s.name} (${s.student_code})`}
      isOptionEqualToValue={(a, b) => a.id === b.id}
      onChange={(_, s) => onPick(s?.id || '')}
      renderInput={(p) => <TextField {...p} label="শিক্ষার্থী (নাম বা কোড)" required={required} />} />
  );

  // Picking a bill fills in its due amount.
  const billPicker = (form, setForm, required) => (
    <Pick label="বকেয়া বিল" required={required} value={form.fee_bill_id} disabled={!form.student_id}
      onChange={(id) => setForm({ ...form, fee_bill_id: id, paid_amount: data.bills.find((b) => b.id === id)?.due_amount || '' })}
      options={[...(required ? [] : [['', 'বিল ছাড়া সরাসরি গ্রহণ']]), ...billOptions(form.student_id).map((b) => [b.id, `${b.billing_label}, বকেয়া ${taka(b.due_amount)}`])]} />
  );

  const collect = (e) => {
    e.preventDefault();
    if (!pay.student_id || num(pay.paid_amount) <= 0) return showToast('শিক্ষার্থী ও সঠিক পরিমাণ দিন।', 'error');
    run(async () => {
      const res = await api.post('/api/v1/payments/counter', { ...pay, fee_bill_id: pay.fee_bill_id || null, paid_amount: num(pay.paid_amount) });
      setReceipt(res.data);
      setPay({ ...blankPay, ledger_account_id: pay.ledger_account_id });
      await refresh();
    }, 'পেমেন্ট সম্পন্ন হয়েছে।');
  };

  // The API still requires fee_head_id, so every bill goes under one default head.
  const defaultHeadId = async () => {
    const found = list(await get('fees/heads')).find((h) => h.code === DEFAULT_HEAD.code);
    return found ? found.id : (await api.post('/api/v1/fees/heads', DEFAULT_HEAD)).data.id;
  };

  const generate = (e) => {
    e.preventDefault();
    if (!gen.class_id && !gen.student_id) return showToast('শ্রেণি অথবা শিক্ষার্থী বাছাই করুন।', 'error');
    if (!PARTS.some(([k]) => num(gen[k]) > 0)) return showToast('অন্তত একটি ফি-এর পরিমাণ দিন।', 'error');
    run(async () => {
      await api.post('/api/v1/fees/bills/generate', {
        ...gen,
        ...Object.fromEntries(Object.keys(blankAmounts).map((k) => [k, num(gen[k])])),
        fee_head_id: await defaultHeadId(),
        class_id: gen.student_id ? null : gen.class_id, student_id: gen.student_id || null,
        billing_month: num(gen.billing_month), billing_label: gen.billing_label || null,
      });
      await refresh();
    }, 'বিল তৈরি হয়েছে।');
    console.log(gen);
  };
  const initiate = (e) => {
    e.preventDefault();
    run(async () => {
      setInvoice((await api.post('/api/v1/payments/online/initiate', { ...online, paid_amount: num(online.paid_amount) })).data);
    }, 'ইনভয়েস তৈরি হয়েছে।');
  };

  const checkStatus = () => run(async () => {
    const res = await get(`payments/online/${invoice.inv_no}/status`);
    setInvoice({ ...invoice, status: res.status });
    await refresh();
  });

  // Money receipt PDF, built in the browser with the madrasa's paper receipt design.
  const pdf = (payment) => run(async () => {
    const all = await allPayments();
    const p = { ...all.find((t) => t.id === payment.id), ...report.transactions.find((t) => t.id === payment.id), ...payment };
    if (unpaid(p)) return showToast('বাতিল বা অসম্পূর্ণ পেমেন্টের রসিদ ডাউনলোড করা যাবে না।', 'error');

    const bill = data.bills.find((b) => b.id === p.fee_bill_id)
      || (p.fee_bill_id ? await get(`fees/bills/${p.fee_bill_id}`) : null);
    const student = studentOf(p.student_id || bill?.student_id);
    const name = student?.name || p.student_name;
    if (!name) return showToast('এই পেমেন্টের শিক্ষার্থীর তথ্য পাওয়া যায়নি।', 'error');

    const amount = num(p.paid_amount);
    const prior = sum(all.filter((t) => bill && t.fee_bill_id === bill.id && t.id < p.id && !unpaid(t)), 'paid_amount');
    const date = String(p.payment_date || today()).slice(0, 10);
    const month = Number(bill?.billing_month || date.slice(5, 7));

    setReceiptPreview({
      receiptNo: p.slip_no,
      date: date.split('-').reverse().join('-'),
      month: ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'][month - 1] || '',
      name,
      address: student?.address || student?.present_address || '',
      fees: splitFees(bill, data.heads.find((h) => h.id === bill?.fee_head_id), prior, amount),
      fee_amount: bill?.fee_amount,
      admission_fee: bill?.admission_fee,
      food_allowance: bill?.food_allowance,
      egg_khash_expense: bill?.egg_khash_expense,
      miscellaneous_expense: bill?.miscellaneous_expense,
      total: amount,
    });
  });

  // One dialog for adjusting and cancelling.
  const ask = (title, fields, values, submit, note) => setModal({ title, fields, values, submit, note });
  const confirm = async (e) => {
    e.preventDefault();
    if (await run(async () => { await modal.submit(modal.values); await refresh(); }, 'সম্পন্ন হয়েছে।')) setModal(null);
  };

  const adjust = (b) => {
    const initial = Object.fromEntries(ADJUST.map(([k]) => [k, String(b[k] ?? '0')]));
    // Send only what changed, so untouched amounts are never overwritten.
    ask('বিল সমন্বয়', ADJUST.map(([k, label]) => [k, label, 'number']), initial,
      (v) => api.patch(`/api/v1/fees/bills/${b.id}/adjust`, Object.fromEntries(Object.entries(v).filter(([k, x]) => x !== initial[k]))));
  };

  const stats = [
    ['আজকের আদায়', taka(sum(live.filter((t) => t.payment_date === today()), 'paid_amount'))],
    ['নির্বাচিত সময়ে আদায়', taka(report.total_paid_bdt)],
    ['মোট বকেয়া', taka(sum(dueBills, 'due_amount'))],
    ['বকেয়া বিল', dueBills.length],
  ];

  const tabs = [
    staff && ['collect', 'ফি গ্রহণ'], ['bills', 'বিল ও বকেয়া'], staff && ['history', 'লেনদেন'],
    staff && ['statement', 'শিক্ষার্থী স্টেটমেন্ট'], ['online', 'অনলাইন পেমেন্ট'],
  ].filter(Boolean);

  const cancelPayment = (t) => ask('পেমেন্ট বাতিল', [], {}, async () => {
    await api.post(`/api/v1/payments/${t.id}/cancel`);
    setDetail(null);
  }, `স্লিপ ${t.slip_no} (${taka(t.paid_amount)}) বাতিল করবেন?`);

  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-bold text-slate-800">ফি ও পেমেন্ট</h2>

      {staff && (
        <dl className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200 border border-slate-200 rounded-xl overflow-hidden">
          {stats.map(([label, value]) => (
            <div key={label} className="bg-white p-4">
              <dt className="text-sm text-slate-500">{label}</dt>
              <dd className="text-2xl font-bold text-slate-800 tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      <Paper variant="outlined" className="rounded-2xl overflow-hidden">
        <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable">
          {tabs.map(([v, label]) => <Tab key={v} value={v} label={label} />)}
        </Tabs>
        {busy && <LinearProgress />}

        <div className="p-4 space-y-4">
          {tab === 'collect' && (
            <div className="grid lg:grid-cols-2 gap-6">
              <form onSubmit={collect} className="grid gap-3 content-start">
                {studentPicker(pay.student_id, (id) => setPay({ ...pay, student_id: id, fee_bill_id: '', paid_amount: '' }))}
                {billPicker(pay, setPay, false)}
                <Pick label="জমা অ্যাকাউন্ট" required value={pay.ledger_account_id} onChange={(v) => setPay({ ...pay, ledger_account_id: v })} options={data.accounts.map((a) => [a.id, `${a.name} (${taka(a.current_balance)})`])} />
                <Pick label="মাধ্যম" value={pay.payment_channel} onChange={(v) => setPay({ ...pay, payment_channel: v })} options={CHANNELS.map((c) => [c, c])} />
                <Field label="পরিমাণ (৳)" type="number" required value={pay.paid_amount} onChange={(v) => setPay({ ...pay, paid_amount: v })} />
                <Field label="প্রদানকারী" value={pay.paid_by} onChange={(v) => setPay({ ...pay, paid_by: v })} />
                <Field label="তারিখ" type="date" value={pay.payment_date} onChange={(v) => setPay({ ...pay, payment_date: v })} />
                <Field label="নোট" value={pay.payment_note} onChange={(v) => setPay({ ...pay, payment_note: v })} />
                <FormControlLabel label="এসএমএস পাঠান" control={<Checkbox checked={pay.send_sms} onChange={(e) => setPay({ ...pay, send_sms: e.target.checked })} />} />
                <Button type="submit" variant="contained" disabled={busy}>পেমেন্ট গ্রহণ করুন</Button>
              </form>
              {receipt && (
                <Alert severity="success" className="self-start" action={<Button onClick={() => pdf(receipt)}>স্লিপ PDF</Button>}>
                  স্লিপ {receipt.slip_no}: {taka(receipt.paid_amount)}<br />{receipt.in_words}
                </Alert>
              )}
            </div>
          )}

          {tab === 'bills' && (
            <>
              {staff && (
                <form onSubmit={generate} className="grid md:grid-cols-4 gap-3 p-3 bg-slate-50 rounded-xl">
                  <Pick label="শিক্ষাবর্ষ" required value={gen.academic_year_id} onChange={(v) => setGen({ ...gen, academic_year_id: v })} options={data.years.map((y) => [y.id, y.name])} />
                  <Pick label="শ্রেণি (সবার জন্য)" value={gen.class_id} onChange={(v) => setGen({ ...gen, class_id: v, student_id: '' })} options={data.classes.map((c) => [c.id, c.name])} />
                  {studentPicker(gen.student_id, (id) => setGen({ ...gen, student_id: id, class_id: '' }), false)}
                  <Field label="মাস (১-১২)" type="number" required inputProps={{ min: 1, max: 12 }} value={gen.billing_month} onChange={(v) => setGen({ ...gen, billing_month: v })} />
                  <Field label="বিবরণ" value={gen.billing_label} onChange={(v) => setGen({ ...gen, billing_label: v })} />
                  {[...PARTS, ['waiver_amount', 'মওকুফ (৳)'], ['fine_amount', 'জরিমানা (৳)']].map(([k, label]) => (
                    <Field key={k} label={label} type="number" inputProps={{ min: 0, step: 'any' }} value={gen[k]} onChange={(v) => setGen({ ...gen, [k]: v })} />
                  ))}
                  <Button type="submit" variant="contained" disabled={busy}>বিল তৈরি করুন</Button>
                </form>
              )}
              <div className="flex flex-wrap gap-2">
                <Field label="নাম বা বিবরণ খুঁজুন" value={search} onChange={setSearch} className="flex-1" />
                <Pick label="অবস্থা" className="w-36" value={status} onChange={setStatus} options={[['due', 'বকেয়া'], ['partial', 'আংশিক'], ['paid', 'পরিশোধিত'], ['all', 'সব']]} />
                <Button onClick={() => downloadCsv('bills.csv', [['নাম', 'বিবরণ', 'ফি', 'পরিশোধিত', 'বকেয়া', 'অবস্থা'], ...shownBills.map((b) => [studentName(b.student_id), b.billing_label, b.fee_amount, b.paid_amount, b.due_amount, b.status])])}>CSV</Button>
              </div>
              <Table head={['শিক্ষার্থী', 'বিবরণ', 'ফি', 'পরিশোধিত', 'বকেয়া', 'অবস্থা', 'কার্যক্রম']}
                rows={shownBills.map((b) => [b.id, studentName(b.student_id), b.billing_label, taka(b.fee_amount), taka(b.paid_amount), taka(b.due_amount),
                <Chip size="small" color={b.status === 'paid' ? 'success' : cancelled(b) ? 'default' : 'warning'} label={statusText(b)} />,
                staff && open(b) && (
                  <>
                    <Button size="small" onClick={() => { setPay({ ...pay, student_id: b.student_id, fee_bill_id: b.id, paid_amount: b.due_amount }); setTab('collect'); }}>গ্রহণ</Button>
                    <Button size="small" onClick={() => adjust(b)}>সমন্বয়</Button>
                    {manage && <Button size="small" color="error" onClick={() => ask('বিল বাতিল', [], {}, () => api.post(`/api/v1/fees/bills/${b.id}/cancel`), `${studentName(b.student_id)}, ${b.billing_label} বিলটি বাতিল করবেন?`)}>বাতিল</Button>}
                  </>
                )])} />
            </>
          )}

          {tab === 'history' && (
            <>
              <div className="flex flex-wrap gap-2">
                <Field label="শুরু" type="date" value={range.start_date} onChange={(v) => setRange({ ...range, start_date: v })} />
                <Field label="শেষ" type="date" value={range.end_date} onChange={(v) => setRange({ ...range, end_date: v })} />
                <Button onClick={() => downloadCsv('collection.csv', [['স্লিপ', 'তারিখ', 'মাধ্যম', 'আদায়কারী', 'পরিমাণ', 'অবস্থা'], ...report.transactions.map((t) => [t.slip_no, t.payment_date, t.payment_channel, t.received_by, t.paid_amount, t.status])])}>CSV</Button>
              </div>
              <Table head={['স্লিপ', 'তারিখ', 'মাধ্যম', 'আদায়কারী', 'পরিমাণ', 'কার্যক্রম']}
                rows={report.transactions.map((t) => [t.id, t.slip_no, t.payment_date, t.payment_channel, t.received_by, taka(t.paid_amount),
                <>
                  <Button size="small" onClick={() => pdf(t)}>PDF</Button>
                  {cancelled(t) ? <Chip size="small" label="বাতিল" /> : manage && <Button size="small" color="error" onClick={() => cancelPayment(t)}>বাতিল</Button>}
                </>])} />
            </>
          )}

          {tab === 'statement' && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-6 gap-2">
                <Pick label="শিক্ষাবর্ষ" value={year} onChange={setYear} options={data.years.map((y) => [y.id, y.name])} />
                <Field label="নাম বা কোড" value={filter.q} onChange={(v) => setF({ q: v })} />
                <Field label="রোল" value={filter.roll} onChange={(v) => setF({ roll: v })} />
                <Pick label="শ্রেণি" value={filter.class_id} onChange={(v) => setF({ class_id: v, section_id: '' })} options={[['', 'সব শ্রেণি'], ...data.classes.map((c) => [c.id, c.name])]} />
                <Pick label="শাখা" value={filter.section_id} disabled={!filter.class_id} onChange={(v) => setF({ section_id: v })} options={[['', 'সব শাখা'], ...data.sections.filter((s) => s.class_id === filter.class_id).map((s) => [s.id, s.name])]} />
                <Pick label="অবস্থা" value={filter.due} onChange={(v) => setF({ due: v })} options={[['all', 'সব'], ['due', 'বকেয়া আছে'], ['clear', 'বকেয়া নেই']]} />
              </div>
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <span>{shownStatement.length} জন, পরিশোধ {taka(sum(shownStatement, 'total_paid'))}, বকেয়া {taka(sum(shownStatement, 'total_dues'))}</span>
                <Button onClick={printList}>তালিকা PDF</Button>
                <Button onClick={() => downloadCsv('statement.csv', [['নাম', 'কোড', 'রোল', 'পরিশোধ', 'বকেয়া', 'মোট'], ...shownStatement.map((r) => [r.name, r.student_code, r.class_roll, r.total_paid, r.total_dues, r.gross_total])])}>CSV</Button>
              </div>
              <Table head={['শিক্ষার্থী', 'শ্রেণি', 'রোল', 'পরিশোধ', 'বকেয়া', 'সর্বমোট', 'কার্যক্রম']}
                rows={shownStatement.map((r) => [r.student_id, `${r.name} (${r.student_code})`, className(r.student_id), r.class_roll, taka(r.total_paid), taka(r.total_dues), taka(r.gross_total),
                <>
                  <Button size="small" disabled={busy} onClick={() => run(async () => setDetail(await studentDetail(r)))}>দেখুন</Button>
                  <Button size="small" disabled={busy} onClick={() => run(async () => printStudent(await studentDetail(r)))}>PDF</Button>
                </>])} />
            </>
          )}

          {tab === 'online' && (
            <form onSubmit={initiate} className="grid gap-3 max-w-md">
              {studentPicker(online.student_id, (id) => setOnline({ ...online, student_id: id, fee_bill_id: '', paid_amount: '' }))}
              {billPicker(online, setOnline, true)}
              <Pick label="গেটওয়ে" value={online.gateway_name} onChange={(v) => setOnline({ ...online, gateway_name: v })} options={GATEWAYS.map((g) => [g, g])} />
              <Field label="পরিমাণ (৳)" type="number" required value={online.paid_amount} onChange={(v) => setOnline({ ...online, paid_amount: v })} />
              <Button type="submit" variant="contained" disabled={busy}>ইনভয়েস তৈরি করুন</Button>
              {invoice && (
                <Alert severity="info">
                  {invoice.inv_no}: {taka(invoice.amount)} ({invoice.status})<br />
                  {/^https?:/.test(invoice.checkout_url) && <Button href={invoice.checkout_url} target="_blank" rel="noopener noreferrer">পেমেন্ট পেজ খুলুন</Button>}
                  <Button onClick={checkStatus}>অবস্থা যাচাই করুন</Button>
                </Alert>
              )}
            </form>
          )}
        </div>
      </Paper>

      <Dialog open={!!detail && !activeStatement} onClose={() => setDetail(null)} fullWidth maxWidth="md">
        {detail && (
          <>
            <DialogTitle>{detail.row.name} ({detail.row.student_code}), রোল {detail.row.class_roll}</DialogTitle>
            <DialogContent>
              <div className="space-y-3">
                <p>পরিশোধ {taka(detail.row.total_paid)}, বকেয়া {taka(detail.row.total_dues)}, সর্বমোট {taka(detail.row.gross_total)}</p>
                <h3 className="font-bold">নির্বাচিত বছরের বিল</h3>
                <Table head={['বিবরণ', 'ফি', 'পরিশোধিত', 'বকেয়া', 'ভর্তি ফি', 'খোরাকী', 'ডিম/খাস', 'বিবিধ', 'মওকুফ', 'জরিমানা', 'অবস্থা']}
                  rows={detail.bills.map((b) => [
                    b.id,
                    b.billing_label,
                    taka(b.fee_amount),
                    taka(b.paid_amount),
                    taka(b.due_amount),
                    taka(b.admission_fee),
                    taka(b.food_allowance),
                    taka(b.egg_khash_expense),
                    taka(b.miscellaneous_expense),
                    taka(b.waiver_amount),
                    taka(b.fine_amount),
                    statusText(b),
                  ])} />
                <h3 className="font-bold">সব লেনদেন</h3>
                <Table head={['তারিখ', 'স্লিপ', 'বিবরণ', 'পরিমাণ', 'রসিদ']}
                  rows={detail.payments.map((p) => [p.id, p.payment_date, p.slip_no, billLabel(p.fee_bill_id), taka(p.paid_amount),
                  unpaid(p) ? <Chip size="small" label={cancelled(p) ? 'বাতিল' : p.status} /> : <Button size="small" onClick={() => pdf(p)}>PDF</Button>])} />
              </div>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setDetail(null)}>বন্ধ করুন</Button>
              <Button variant="contained" onClick={() => printStudent(detail)}>স্টেটমেন্ট PDF</Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {activeStatement && (
        <StatementPad data={activeStatement} onClose={() => setActiveStatement(null)} />
      )}

      <Dialog open={!!modal} onClose={() => !busy && setModal(null)} fullWidth maxWidth="xs">
        {modal && (
          <form onSubmit={confirm}>
            <DialogTitle>{modal.title}</DialogTitle>
            <DialogContent>
              <div className="grid gap-4 pt-2">
                {modal.note && <p>{modal.note}</p>}
                {modal.fields.map(([key, label, type]) => (
                  <Field key={key} label={label} type={type} required value={modal.values[key]}
                    onChange={(v) => setModal({ ...modal, values: { ...modal.values, [key]: v } })} />
                ))}
              </div>
            </DialogContent>
            <DialogActions>
              <Button disabled={busy} onClick={() => setModal(null)}>ফিরে যান</Button>
              <Button type="submit" variant="contained" disabled={busy}>নিশ্চিত করুন</Button>
            </DialogActions>
          </form>
        )}
      </Dialog>

      <Dialog open={Boolean(receiptPreview)} onClose={() => setReceiptPreview(null)} maxWidth="lg" fullWidth>
        <DialogTitle>রসিদ দেখুন</DialogTitle>
        <DialogContent>
          {receiptPreview && <ReceiptPreview data={receiptPreview} />}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReceiptPreview(null)}>বন্ধ করুন</Button>
          <Button variant="outlined" disabled={busy} onClick={() => run(() => printReceipt(receiptPreview))}>প্রিন্ট / PDF দেখুন</Button>
          <Button variant="contained" disabled={busy} onClick={() => run(() => downloadReceipt(receiptPreview))}>PDF ডাউনলোড</Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}