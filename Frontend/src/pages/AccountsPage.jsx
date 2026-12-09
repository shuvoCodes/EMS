import { useEffect, useState } from 'react';
import { Alert, Button, MenuItem, Paper, TextField } from '@mui/material';
import { FaBalanceScale, FaPlus } from 'react-icons/fa';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';

const today = new Date().toISOString().slice(0, 10);
const money = (value) => `৳ ${Number(value || 0).toLocaleString()}`;

export default function AccountsPage() {
  const { showToast } = useToast();
  const [accounts, setAccounts] = useState([]);
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');
  const [accountForm, setAccountForm] = useState({ name: '', account_type: 'cash', account_number: '', opening_balance: 0 });
  const [voucher, setVoucher] = useState({ entry_date: today, ledger_account_id: '', entry_type: 'Cash Receipt', head_name: '', amount: '', target_account_id: '', description: '' });
  const [period, setPeriod] = useState({ start_date: today.slice(0, 8) + '01', end_date: today });

  const loadAccounts = async () => {
    setError('');
    try {
      const { data } = await api.get('/api/v1/accounts/ledger-accounts');
      setAccounts(data);
      setVoucher((prev) => ({ ...prev, ledger_account_id: prev.ledger_account_id || data[0]?.id || '' }));
    } catch (err) {
      setError(err.response?.data?.detail || 'হিসাবের তথ্য লোড করা যায়নি।');
    }
  };

  useEffect(() => { loadAccounts(); }, []);

  const loadReport = async () => {
    try {
      const { data } = await api.get('/api/v1/accounts/day-book', { params: period });
      setReport(data);
    } catch (err) {
      showToast(err.response?.data?.detail || 'ডে বুক রিপোর্ট লোড করা যায়নি।', 'error');
    }
  };

  const createAccount = async (event) => {
    event.preventDefault();
    try {
      await api.post('/api/v1/accounts/ledger-accounts', {
        ...accountForm,
        opening_balance: Number(accountForm.opening_balance),
        account_number: accountForm.account_number || null,
      });
      showToast('লেজার অ্যাকাউন্ট তৈরি হয়েছে।');
      setAccountForm({ name: '', account_type: 'cash', account_number: '', opening_balance: 0 });
      await loadAccounts();
    } catch (err) {
      showToast(err.response?.data?.detail || 'অ্যাকাউন্ট তৈরি করা যায়নি।', 'error');
    }
  };

  const postVoucher = async (event) => {
    event.preventDefault();
    try {
      await api.post('/api/v1/accounts/vouchers', {
        ...voucher,
        ledger_account_id: Number(voucher.ledger_account_id),
        target_account_id: voucher.target_account_id ? Number(voucher.target_account_id) : null,
        amount: Number(voucher.amount),
      });
      showToast('ভাউচার ডে বুকে পোস্ট হয়েছে।');
      setVoucher((prev) => ({ ...prev, amount: '', head_name: '', description: '' }));
      await Promise.all([loadAccounts(), loadReport()]);
    } catch (err) {
      showToast(err.response?.data?.detail || 'ভাউচার পোস্ট করা যায়নি।', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="flex items-center gap-2 text-xl font-bold text-slate-800"><FaBalanceScale className="text-teal-700" /> একাউন্টস ও ডে বুক</h2>
        <p className="mt-1 text-sm text-slate-500">লেজার হিসাব, আয়-ব্যয় ভাউচার এবং ব্যালেন্সড ডে বুক রিপোর্ট।</p>
      </div>
      {error && <Alert severity="error">{error}</Alert>}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Paper className="rounded-2xl border border-slate-200 p-5">
          <h3 className="mb-4 font-bold text-slate-800">নতুন লেজার অ্যাকাউন্ট</h3>
          <form onSubmit={createAccount} className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <TextField label="অ্যাকাউন্টের নাম" value={accountForm.name} onChange={(e) => setAccountForm({ ...accountForm, name: e.target.value })} required />
            <TextField select label="অ্যাকাউন্ট ধরন" value={accountForm.account_type} onChange={(e) => setAccountForm({ ...accountForm, account_type: e.target.value })}>
              <MenuItem value="cash">Cash</MenuItem><MenuItem value="bank">Bank</MenuItem><MenuItem value="bkash">bKash</MenuItem><MenuItem value="nagad">Nagad</MenuItem><MenuItem value="mfs">MFS</MenuItem>
            </TextField>
            <TextField label="অ্যাকাউন্ট নম্বর" value={accountForm.account_number} onChange={(e) => setAccountForm({ ...accountForm, account_number: e.target.value })} />
            <TextField type="number" label="প্রারম্ভিক ব্যালেন্স" inputProps={{ min: 0, step: '0.01' }} value={accountForm.opening_balance} onChange={(e) => setAccountForm({ ...accountForm, opening_balance: e.target.value })} />
            <div className="md:col-span-2"><Button type="submit" variant="contained" startIcon={<FaPlus />}>অ্যাকাউন্ট যোগ করুন</Button></div>
          </form>
          <div className="mt-5 divide-y rounded-xl border border-slate-200">
            {accounts.map((account) => <div key={account.id} className="flex items-center justify-between gap-3 p-3 text-sm"><div><p className="font-semibold">{account.name}</p><p className="text-xs text-slate-500">{account.account_type} {account.account_number ? `· ${account.account_number}` : ''}</p></div><div className="text-right"><p className="font-bold">{money(account.current_balance)}</p><p className="text-xs text-slate-500">বর্তমান ব্যালেন্স</p></div></div>)}
            {accounts.length === 0 && <p className="p-4 text-sm text-slate-500">কোনো লেজার অ্যাকাউন্ট নেই।</p>}
          </div>
        </Paper>
        <Paper className="rounded-2xl border border-slate-200 p-5">
          <h3 className="mb-4 font-bold text-slate-800">ডে বুক ভাউচার পোস্ট</h3>
          <form onSubmit={postVoucher} className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <TextField type="date" label="তারিখ" InputLabelProps={{ shrink: true }} value={voucher.entry_date} onChange={(e) => setVoucher({ ...voucher, entry_date: e.target.value })} required />
            <TextField select label="এন্ট্রি ধরন" value={voucher.entry_type} onChange={(e) => setVoucher({ ...voucher, entry_type: e.target.value })}>
              {['Cash Receipt', 'Expense', 'Bank Deposit', 'Cash Withdraw'].map((type) => <MenuItem key={type} value={type}>{type}</MenuItem>)}
            </TextField>
            <TextField select label="অ্যাকাউন্ট" value={voucher.ledger_account_id} onChange={(e) => setVoucher({ ...voucher, ledger_account_id: e.target.value })} required>
              {accounts.map((account) => <MenuItem key={account.id} value={account.id}>{account.name}</MenuItem>)}
            </TextField>
            {['Bank Deposit', 'Cash Withdraw'].includes(voucher.entry_type) && <TextField select label="গন্তব্য অ্যাকাউন্ট" value={voucher.target_account_id} onChange={(e) => setVoucher({ ...voucher, target_account_id: e.target.value })} required>
              {accounts.filter((account) => account.id !== Number(voucher.ledger_account_id)).map((account) => <MenuItem key={account.id} value={account.id}>{account.name}</MenuItem>)}
            </TextField>}
            <TextField label="আয়/ব্যয়ের খাত" value={voucher.head_name} onChange={(e) => setVoucher({ ...voucher, head_name: e.target.value })} required />
            <TextField type="number" label="পরিমাণ (৳)" inputProps={{ min: 0.01, step: '0.01' }} value={voucher.amount} onChange={(e) => setVoucher({ ...voucher, amount: e.target.value })} required />
            <TextField className="md:col-span-2" label="বিবরণ" value={voucher.description} onChange={(e) => setVoucher({ ...voucher, description: e.target.value })} />
            <div className="md:col-span-2"><Button type="submit" variant="contained">ভাউচার পোস্ট</Button></div>
          </form>
        </Paper>
      </div>
      <Paper className="space-y-4 rounded-2xl border border-slate-200 p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><h3 className="font-bold text-slate-800">ডে বুক রিপোর্ট</h3><p className="text-xs text-slate-500">আয়, ব্যয় ও ক্লোজিং ব্যালেন্স যাচাই করুন।</p></div>
          <div className="flex flex-wrap gap-2">
            <TextField size="small" type="date" label="শুরু" InputLabelProps={{ shrink: true }} value={period.start_date} onChange={(e) => setPeriod({ ...period, start_date: e.target.value })} />
            <TextField size="small" type="date" label="শেষ" InputLabelProps={{ shrink: true }} value={period.end_date} onChange={(e) => setPeriod({ ...period, end_date: e.target.value })} />
            <Button variant="contained" onClick={loadReport}>রিপোর্ট দেখুন</Button>
          </div>
        </div>
        {report && <>
          <Alert severity={report.is_balanced ? 'success' : 'error'}>{report.is_balanced ? 'ডে বুক ব্যালেন্সড' : 'ডে বুক ব্যালেন্স মিলছে না'}</Alert>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[['Opening Balance', report.opening_balance], ['Total Receipts', report.total_receipts], ['Total Expenses', report.total_expenses], ['Closing Balance', report.closing_balance]].map(([label, amount]) => <div key={label} className="rounded-xl bg-slate-50 p-4"><p className="text-xs text-slate-500">{label}</p><p className="mt-1 text-lg font-bold text-slate-800">{money(amount)}</p></div>)}
          </div>
          <div className="overflow-x-auto rounded-xl border border-slate-200"><table className="w-full text-left text-sm"><thead className="bg-slate-100"><tr><th className="p-3">তারিখ</th><th className="p-3">ভাউচার</th><th className="p-3">খাত</th><th className="p-3">ধরন</th><th className="p-3">ডেবিট</th><th className="p-3">ক্রেডিট</th></tr></thead><tbody className="divide-y">{[...report.receipts, ...report.expenses, ...report.transfers].map((entry) => <tr key={entry.id}><td className="p-3">{entry.entry_date}</td><td className="p-3">{entry.voucher_no}</td><td className="p-3">{entry.head_name}</td><td className="p-3">{entry.entry_type}</td><td className="p-3">{money(entry.debit_amount)}</td><td className="p-3">{money(entry.credit_amount)}</td></tr>)}</tbody></table></div>
        </>}
      </Paper>
    </div>
  );
}
