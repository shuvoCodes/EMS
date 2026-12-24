import { useCallback, useEffect, useState } from 'react';
import {
  Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle,
  MenuItem, Paper, Tab, Tabs, TextField,
} from '@mui/material';
import {
  FaBan, FaEye, FaFileCsv, FaFileInvoice, FaFilePdf, FaLock, FaPen, FaPlus, FaWallet,
} from 'react-icons/fa';
import { api, openAuthenticatedBlob } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const BASE = '/api/v1/accounts';
const PAGE = 20;
const taka = (v) => `৳ ${Number(v || 0).toLocaleString('en-IN')}`;
const today = () => new Date().toLocaleDateString('en-CA');
const list = (v) => (Array.isArray(v) ? v : []);
const isTransfer = (type) => type === 'Bank Deposit' || type === 'Cash Withdraw';
const TYPES = [
  ['Cash Receipt', 'ক্যাশ রিসিপ্ট (আয়)'], ['Expense', 'খরচ'],
  ['Bank Deposit', 'ব্যাংকে জমা'], ['Cash Withdraw', 'ব্যাংক থেকে উত্তোলন'],
];

const showDate = (v) => (v ? String(v).slice(0, 10).split('-').reverse().join('/') : '-');
const typeLabel = (t) => TYPES.find(([v]) => v === t)?.[1] || t || '-';
const TYPE_COLOR = { 'Cash Receipt': 'success', Expense: 'error', 'Bank Deposit': 'info', 'Cash Withdraw': 'warning' };
const ACCOUNT_TYPES = [['cash', 'ক্যাশ'], ['bank', 'ব্যাংক'], ['bkash', 'bKash'], ['nagad', 'Nagad'], ['mfs', 'MFS']];
const typeChip = (t) => <Chip size="small" variant="outlined" color={TYPE_COLOR[t] || 'default'} label={typeLabel(t)} />;
const money = (v) => <span className="tabular-nums">{taka(v)}</span>;
const voucherNo = (v) => <span className="font-semibold text-teal-800">{v}</span>;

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

function Table({ title, head, rows }) {
  return (
    <Paper variant="outlined" className="rounded-2xl overflow-hidden">
      {title && <h3 className="px-4 pt-4 pb-2 font-bold text-teal-800">{title}</h3>}
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left whitespace-nowrap">
          <thead className="bg-slate-100 text-slate-700">
            <tr>{head.map((h) => <th key={h} className="p-3">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map(([key, ...cells]) => (
              <tr key={key} className="hover:bg-slate-50">
                {cells.map((c, i) => <td key={i} className="p-3">{c}</td>)}
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={head.length} className="p-6 text-center text-slate-500">কোনো তথ্য পাওয়া যায়নি</td></tr>}
          </tbody>
        </table>
      </div>
    </Paper>
  );
}

export default function AccountsDayBookPage() {
  const { hasRole } = useAuth();
  const { showToast } = useToast();
  const manage = hasRole('admin', 'principal');
  const canPost = hasRole('admin', 'principal', 'accountant');

  const [tab, setTab] = useState(0);
  const [range, setRange] = useState({ start_date: today().slice(0, 8) + '01', end_date: today() });
  const [dayBook, setDayBook] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [vouchers, setVouchers] = useState({ items: [], total: 0 });
  const [offset, setOffset] = useState(0);
  const [modal, setModal] = useState(null);
  const [summary, setSummary] = useState(null);
  const [busy, setBusy] = useState(false);

  const run = async (task, message) => {
    setBusy(true);
    try {
      await task();
      if (message) showToast(message);
      return true;
    } catch (err) {
      const d = err.response?.data?.detail;
      showToast(Array.isArray(d) ? d.map((x) => `${x.loc?.at(-1)}: ${x.msg}`).join(', ') : d || 'অনুরোধটি সম্পন্ন হয়নি। আবার চেষ্টা করুন।', 'error');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const loadDayBook = useCallback(async () => {
    setDayBook((await api.get(`${BASE}/day-book`, { params: range })).data);
  }, [range]);
  const loadAccounts = async () => setAccounts((await api.get(`${BASE}/ledger-accounts`)).data);
  const loadVouchers = useCallback(async () => {
    setVouchers((await api.get(`${BASE}/vouchers`, { params: { limit: PAGE, offset } })).data);
  }, [offset]);

  const loadSummary = async () => setSummary((await api.get(`${BASE}/summary`)).data);

  useEffect(() => { run(loadSummary); }, []);
  useEffect(() => { run(loadDayBook); }, [loadDayBook]);
  useEffect(() => { run(loadVouchers); }, [loadVouchers]);
  useEffect(() => { run(loadAccounts); }, []);

  const refresh = () => Promise.all([loadDayBook(), loadAccounts(), loadVouchers(), loadSummary()]);
  const set = (key, value) => setModal((m) => ({ ...m, data: { ...m.data, [key]: value } }));

  const openVoucher = () => setModal({
    type: 'voucher',
    data: { entry_date: today(), entry_type: 'Expense', ledger_account_id: accounts[0]?.id || '', target_account_id: '', head_name: '', amount: '', description: '' },
  });

  const openStatement = (a) => run(async () => {
    const rows = (await api.get(`${BASE}/ledger-accounts/${a.id}/statement`)).data;
    setModal({ type: 'statement', account: a, rows: list(rows) });
  });

  const openDetail = (id) => run(async () => {
    setModal({ type: 'detail', voucher: (await api.get(`${BASE}/vouchers/${id}`)).data });
  });

  const submit = async (e) => {
    e.preventDefault();
    const { type, data, id } = modal;
    if (type === 'voucher') {
      if (Number(data.amount) <= 0) return showToast('সঠিক পরিমাণ দিন।', 'error');
      if (isTransfer(data.entry_type) && data.ledger_account_id === data.target_account_id) {
        return showToast('দুটি আলাদা অ্যাকাউন্ট বাছাই করুন।', 'error');
      }
    }
    const ok = await run(async () => {
      if (type === 'voucher') {
        await api.post(`${BASE}/vouchers`, {
          ...data, amount: Number(data.amount),
          target_account_id: isTransfer(data.entry_type) ? data.target_account_id : null,
          description: data.description || null,
        });
      } else if (type === 'account') {
        await api.post(`${BASE}/ledger-accounts`, { ...data, account_number: data.account_number || null, opening_balance: data.opening_balance || '0' });
      } else if (type === 'editAccount') {
        await api.patch(`${BASE}/ledger-accounts/${id}`, { name: data.name, account_number: data.account_number || null });
      } else if (type === 'cancel') {
        await api.post(`${BASE}/vouchers/${id}/cancel`);
      } else {
        await api.post(`${BASE}/day-book/close`, { entry_date: data.entry_date });
      }
      await refresh();
    }, 'সম্পন্ন হয়েছে।');
    if (ok) setModal(null);
  };

  const field = (key, label, type = 'text', required = true) => (
    <TextField size="small" type={type} label={label} required={required} value={modal.data[key]}
      onChange={(e) => set(key, e.target.value)} InputLabelProps={{ shrink: true }} />
  );
  const pick = (key, label, options) => (
    <TextField select size="small" label={label} required value={modal.data[key]} onChange={(e) => set(key, e.target.value)}>
      {options.map(([v, text]) => <MenuItem key={v} value={v}>{text}</MenuItem>)}
    </TextField>
  );
  const accountOptions = accounts.map((a) => [a.id, `${a.name} (${taka(a.current_balance)})`]);

  const receipts = list(dayBook?.receipts);
  const expenses = list(dayBook?.expenses);
  const transfers = list(dayBook?.transfers);
  const amountOf = (v) => (Number(v.debit_amount) ? v.debit_amount : v.credit_amount);

  const exportDayBook = () => downloadCsv(`daybook_${range.start_date}_${range.end_date}.csv`, [
    ['ধরণ', 'ভাউচার', 'তারিখ', 'খাত', 'পরিমাণ'],
    ...receipts.map((r) => ['আয়', r.voucher_no, r.entry_date, r.head_name, r.debit_amount]),
    ...expenses.map((r) => ['ব্যয়', r.voucher_no, r.entry_date, r.head_name, r.credit_amount]),
    ...transfers.map((r) => ['স্থানান্তর', r.voucher_no, r.entry_date, r.head_name, amountOf(r)]),
  ]);

  const stats = dayBook ? [
    ['প্রারম্ভিক স্থিতি', dayBook.opening_balance, 'text-slate-800'],
    ['মোট জমা', dayBook.total_receipts, 'text-[#2e7d32]'],
    ['মোট খরচ', dayBook.total_expenses, 'text-red-700'],
    ['সমাপনী স্থিতি', dayBook.closing_balance, 'text-teal-800'],
  ] : [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <FaWallet className="text-teal-700" /> অ্যাকাউন্টস ও ডে বুক
        </h2>
        <div className="flex flex-wrap gap-2">
          {manage && (
            <Button variant="outlined" startIcon={<FaLock />} disabled={busy} onClick={() => setModal({ type: 'close', data: { entry_date: today() } })}>
              দিন ক্লোজ করুন
            </Button>
          )}
          {canPost && (
            <Button variant="contained" startIcon={<FaPlus />} disabled={busy || !accounts.length} onClick={openVoucher}>
              নতুন ভাউচার
            </Button>
          )}
        </div>
      </div>

      <dl className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map(([label, value, color]) => (
          <Paper key={label} variant="outlined" className="rounded-2xl p-4">
            <dt className="text-xs text-slate-500">{label}</dt>
            <dd className={`text-2xl lg:text-3xl font-bold tabular-nums break-words ${color}`}>{taka(value)}</dd>
          </Paper>
        ))}
      </dl>

      {summary && (
        <div className="flex flex-wrap gap-2">
          <Chip variant="outlined" label={`সামগ্রিক আয়: ${taka(summary.income)}`} />
          <Chip variant="outlined" label={`সামগ্রিক ব্যয়: ${taka(summary.expense)}`} />
          <Chip variant="outlined" label={`ট্রায়াল ব্যালেন্স: ${taka(summary.trial_balance)}`} />
        </div>
      )}

      <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable">
        <Tab label="ডে বুক" />
        <Tab label="সব ভাউচার" />
        <Tab label="অ্যাকাউন্ট" />
      </Tabs>
      {busy && (
        <div className="flex justify-center py-2">
          <CircularProgress size={28} />
        </div>
      )}

      {tab === 0 && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            {[['start_date', 'শুরু'], ['end_date', 'শেষ']].map(([key, label]) => (
              <TextField key={key} size="small" type="date" label={label} InputLabelProps={{ shrink: true }}
                value={range[key]} onChange={(e) => e.target.value && setRange({ ...range, [key]: e.target.value })} />
            ))}
            <Button onClick={() => setRange({ start_date: today().slice(0, 8) + '01', end_date: today() })}>রিসেট</Button>
            {dayBook && <Chip size="small" color={dayBook.is_balanced ? 'success' : 'error'} label={dayBook.is_balanced ? 'ব্যালেন্সড' : 'অসামঞ্জস্য'} />}
            <div className="ml-auto flex flex-wrap gap-2">
              <Button variant="outlined" startIcon={<FaFileCsv />} disabled={!dayBook || busy} onClick={exportDayBook}>CSV</Button>
              <Button variant="outlined" startIcon={<FaFilePdf />} disabled={busy}
                onClick={() => run(() => openAuthenticatedBlob(`${BASE}/day-book/pdf`, `daybook_${today()}.pdf`))}>ডে বুক PDF</Button>
            </div>
          </div>
          <div className="grid lg:grid-cols-2 gap-5">
            <Table title="জমা / আয়" head={['ভাউচার', 'খাত', 'টাকা']} rows={receipts.map((r) => [r.id, voucherNo(r.voucher_no), r.head_name, money(r.debit_amount)])} />
            <Table title="খরচ / ব্যয়" head={['ভাউচার', 'খাত', 'টাকা']} rows={expenses.map((r) => [r.id, voucherNo(r.voucher_no), r.head_name, money(r.credit_amount)])} />
          </div>
          <Table title="স্থানান্তর" head={['ভাউচার', 'খাত', 'টাকা']} rows={transfers.map((r) => [r.id, voucherNo(r.voucher_no), r.head_name, money(amountOf(r))])} />
        </div>
      )}

      {tab === 1 && (
        <div className="space-y-3">
          <Table head={['ভাউচার', 'তারিখ', 'ধরণ', 'বিবরণ', 'ডেবিট', 'ক্রেডিট', 'কার্যক্রম']}
            rows={list(vouchers.items).map((v) => [v.id, voucherNo(v.voucher_no), showDate(v.entry_date), typeChip(v.entry_type), v.head_name || v.description || '-', money(v.debit_amount), money(v.credit_amount),
              <div className="flex gap-2">
                <Button size="small" variant="outlined" startIcon={<FaEye />} onClick={() => openDetail(v.id)}>দেখুন</Button>
                {manage && (
                  <Button size="small" variant="outlined" color="error" startIcon={<FaBan />} onClick={() => setModal({ type: 'cancel', id: v.id, no: v.voucher_no, data: {} })}>বাতিল</Button>
                )}
              </div>])} />
          <div className="flex items-center justify-end gap-2 text-sm">
            <span className="text-slate-500">
              {vouchers.total ? `${offset + 1}–${Math.min(offset + PAGE, vouchers.total)}, ` : ''}মোট {vouchers.total}টি
            </span>
            <Button variant="outlined" size="small" disabled={busy || offset === 0} onClick={() => setOffset(offset - PAGE)}>আগের</Button>
            <Button variant="outlined" size="small" disabled={busy || offset + PAGE >= vouchers.total} onClick={() => setOffset(offset + PAGE)}>পরের</Button>
          </div>
        </div>
      )}

      {tab === 2 && (
        <div className="space-y-3">
          {canPost && (
            <div className="flex justify-end">
              <Button variant="outlined" startIcon={<FaPlus />} onClick={() => setModal({ type: 'account', data: { name: '', account_type: 'cash', account_number: '', opening_balance: '0' } })}>নতুন অ্যাকাউন্ট</Button>
            </div>
          )}
          <Table head={['নাম', 'ধরণ', 'নম্বর', 'বর্তমান ব্যালেন্স', 'কার্যক্রম']}
            rows={accounts.map((a) => [a.id, <span className="font-semibold">{a.name}</span>,
              ACCOUNT_TYPES.find(([v]) => v === a.account_type)?.[1] || a.account_type, a.account_number || '-', money(a.current_balance),
              <div className="flex gap-2">
                <Button size="small" variant="outlined" startIcon={<FaFileInvoice />} onClick={() => openStatement(a)}>স্টেটমেন্ট</Button>
                {manage && (
                  <Button size="small" variant="outlined" startIcon={<FaPen />} onClick={() => setModal({ type: 'editAccount', id: a.id, data: { name: a.name, account_number: a.account_number || '' } })}>সম্পাদনা</Button>
                )}
              </div>])} />
        </div>
      )}

      <Dialog open={!!modal} onClose={() => !busy && setModal(null)} fullWidth maxWidth={modal?.type === 'statement' ? 'md' : modal?.type === 'voucher' ? 'sm' : 'xs'}>
        {modal && (
          <form onSubmit={submit}>
            <DialogTitle>
              {{ voucher: 'নতুন ভাউচার', account: 'নতুন অ্যাকাউন্ট', editAccount: 'অ্যাকাউন্ট সম্পাদনা', cancel: 'ভাউচার বাতিল', close: 'দিন ক্লোজ', statement: modal.account?.name, detail: 'ভাউচারের বিস্তারিত' }[modal.type]}
            </DialogTitle>
            <DialogContent dividers>
              <div className={`grid gap-4 pt-2 ${modal.type === 'voucher' ? 'sm:grid-cols-2' : ''}`}>
                {modal.type === 'voucher' && (
                  <>
                    {pick('entry_type', 'ধরণ', TYPES)}
                    {pick('ledger_account_id', isTransfer(modal.data.entry_type) ? 'কোন অ্যাকাউন্ট থেকে' : 'অ্যাকাউন্ট', accountOptions)}
                    {isTransfer(modal.data.entry_type) && pick('target_account_id', 'কোন অ্যাকাউন্টে', accountOptions)}
                    {field('head_name', 'খাতের নাম')}
                    {field('amount', 'টাকা', 'number')}
                    {field('entry_date', 'তারিখ', 'date')}
                    {field('description', 'বিবরণ', 'text', false)}
                  </>
                )}
                {modal.type === 'account' && (
                  <>
                    {field('name', 'নাম')}
                    {pick('account_type', 'ধরণ', ACCOUNT_TYPES)}
                    {field('account_number', 'অ্যাকাউন্ট নম্বর', 'text', false)}
                    {field('opening_balance', 'প্রারম্ভিক স্থিতি', 'number', false)}
                  </>
                )}
                {modal.type === 'detail' && [['voucher_no', 'ভাউচার'], ['entry_date', 'তারিখ'], ['entry_type', 'ধরণ'], ['description', 'বিবরণ'], ['debit_amount', 'ডেবিট'], ['credit_amount', 'ক্রেডিট']].map(([k, label]) => (
                  <p key={k}>
                    <span className="text-slate-500">{label}: </span>
                    {k === 'entry_date' ? showDate(modal.voucher[k])
                      : k === 'entry_type' ? typeLabel(modal.voucher[k])
                      : k.endsWith('_amount') ? taka(modal.voucher[k])
                      : modal.voucher[k] || '-'}
                  </p>
                ))}
                {modal.type === 'editAccount' && (
                  <>
                    {field('name', 'নাম')}
                    {field('account_number', 'অ্যাকাউন্ট নম্বর', 'text', false)}
                  </>
                )}
                {modal.type === 'cancel' && <p>ভাউচার {modal.no} বাতিল করবেন?</p>}
                {modal.type === 'close' && (
                  <>
                    <p>দিন ক্লোজ করার আগে সব এন্ট্রি মিলিয়ে নিন।</p>
                    {field('entry_date', 'তারিখ', 'date')}
                  </>
                )}
                {modal.type === 'statement' && (
                  <Table head={['তারিখ', 'ভাউচার', 'বিবরণ', 'ডেবিট', 'ক্রেডিট']}
                    rows={modal.rows.map((r) => [r.id, showDate(r.entry_date), voucherNo(r.voucher_no), r.description || '-', money(r.debit_amount), money(r.credit_amount)])} />
                )}
              </div>
            </DialogContent>
            <DialogActions>
              <Button disabled={busy} onClick={() => setModal(null)}>বন্ধ করুন</Button>
              {modal.type === 'statement' ? (
                <Button variant="contained" startIcon={<FaFileCsv />} onClick={() => downloadCsv('statement.csv', [['তারিখ', 'ভাউচার', 'বিবরণ', 'ডেবিট', 'ক্রেডিট'], ...modal.rows.map((r) => [r.entry_date, r.voucher_no, r.description, r.debit_amount, r.credit_amount])])}>CSV</Button>
              ) : modal.type !== 'detail' && (
                <Button type="submit" variant="contained" color={modal.type === 'cancel' ? 'error' : 'primary'} disabled={busy}>
                  {modal.type === 'cancel' ? 'ভাউচার বাতিল করুন' : 'নিশ্চিত করুন'}
                </Button>
              )}
            </DialogActions>
          </form>
        )}
      </Dialog>
    </div>
  );
}