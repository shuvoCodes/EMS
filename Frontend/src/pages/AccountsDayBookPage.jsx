import { useEffect, useState } from 'react';
import { Button, Chip, MenuItem, Paper, TextField } from '@mui/material';
import { FaBalanceScale, FaCoins, FaPlus } from 'react-icons/fa';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';

export default function AccountsDayBookPage() {
  const { showToast } = useToast();
  const [dayBook, setDayBook] = useState(null);
  const [voucher, setVoucher] = useState({
    ledger_account_id: '',
    entry_type: 'Expense',
    head_name: 'Conveyance',
    amount: 500,
    description: '',
  });

  const loadDayBook = async () => {
    const { data } = await api.get('/api/v1/accounts/day-book');
    setDayBook(data);
    if (data.account_balances?.accounts?.[0]) {
      setVoucher((v) => ({ ...v, ledger_account_id: v.ledger_account_id || data.account_balances.accounts[0].id }));
    }
  };

  useEffect(() => {
    loadDayBook();
  }, []);

  const submitVoucher = async (e) => {
    e.preventDefault();
    await api.post('/api/v1/accounts/vouchers', {
      ...voucher,
      ledger_account_id: Number(voucher.ledger_account_id),
      amount: Number(voucher.amount),
    });
    showToast('ডে বুক ভাউচার এন্ট্রি সম্পন্ন হয়েছে।');
    setVoucher((v) => ({ ...v, description: '' }));
    loadDayBook();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <FaCoins className="text-teal-700" /> একাউন্টস ও ডে বুক রিপোর্ট
        </h2>
        {dayBook && (
          <Chip
            icon={<FaBalanceScale />}
            label={dayBook.is_balanced ? 'ডে বুক ব্যালেন্সড (সঠিক)' : 'অসামঞ্জস্য'}
            color={dayBook.is_balanced ? 'success' : 'error'}
          />
        )}
      </div>

      {/* Voucher Entry */}
      <Paper className="p-5 rounded-2xl border border-slate-200">
        <h3 className="font-bold text-slate-800 mb-3">নতুন ভাউচার এন্ট্রি (আয় / ব্যয়)</h3>
        <form onSubmit={submitVoucher} className="grid grid-cols-1 md:grid-cols-5 gap-3 items-center">
          <TextField select size="small" label="অ্যাকাউন্ট" value={voucher.ledger_account_id} onChange={(e) => setVoucher({ ...voucher, ledger_account_id: e.target.value })}>
            {(dayBook?.account_balances?.accounts || []).map((a) => (
              <MenuItem key={a.id} value={a.id}>{a.name}</MenuItem>
            ))}
          </TextField>
          <TextField select size="small" label="ধরণ" value={voucher.entry_type} onChange={(e) => setVoucher({ ...voucher, entry_type: e.target.value })}>
            <MenuItem value="Cash Receipt">ক্যাশ রিসিপ্ট (আয়)</MenuItem>
            <MenuItem value="Expense">খরচ (Expense)</MenuItem>
          </TextField>
          <TextField size="small" label="খাতের নাম" value={voucher.head_name} onChange={(e) => setVoucher({ ...voucher, head_name: e.target.value })} required />
          <TextField size="small" type="number" label="টাকা" value={voucher.amount} onChange={(e) => setVoucher({ ...voucher, amount: e.target.value })} required />
          <Button type="submit" variant="contained" startIcon={<FaPlus />}>ভাউচার যোগ</Button>
        </form>
      </Paper>

      {dayBook && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Paper className="p-4 rounded-xl border"><p className="text-xs text-slate-500">প্রারম্ভিক স্থিতি (Opening)</p><p className="text-xl font-bold">৳ {dayBook.opening_balance}</p></Paper>
            <Paper className="p-4 rounded-xl border"><p className="text-xs text-slate-500">মোট জমা (Receipts)</p><p className="text-xl font-bold text-emerald-700">৳ {dayBook.total_receipts}</p></Paper>
            <Paper className="p-4 rounded-xl border"><p className="text-xs text-slate-500">মোট খরচ (Expenses)</p><p className="text-xl font-bold text-rose-600">৳ {dayBook.total_expenses}</p></Paper>
            <Paper className="p-4 rounded-xl border"><p className="text-xs text-slate-500">সমাপনী স্থিতি (Closing)</p><p className="text-xl font-bold text-teal-800">৳ {dayBook.closing_balance}</p></Paper>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Paper className="rounded-2xl border overflow-hidden">
              <div className="bg-emerald-700 text-white px-4 py-3 font-bold text-sm">জমা / আয় (Credit / Cash Receipt)</div>
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-100"><tr><th className="p-2.5">ভাউচার</th><th className="p-2.5">খাত</th><th className="p-2.5">টাকা</th></tr></thead>
                <tbody className="divide-y">
                  {dayBook.receipts.map((r) => (
                    <tr key={r.id}><td className="p-2.5">{r.voucher_no}</td><td className="p-2.5">{r.head_name}</td><td className="p-2.5 font-bold">৳ {r.debit_amount}</td></tr>
                  ))}
                </tbody>
              </table>
            </Paper>

            <Paper className="rounded-2xl border overflow-hidden">
              <div className="bg-rose-700 text-white px-4 py-3 font-bold text-sm">খরচ / ব্যয় (Debit / Expenses)</div>
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-100"><tr><th className="p-2.5">ভাউচার</th><th className="p-2.5">খাত</th><th className="p-2.5">টাকা</th></tr></thead>
                <tbody className="divide-y">
                  {dayBook.expenses.map((ex) => (
                    <tr key={ex.id}><td className="p-2.5">{ex.voucher_no}</td><td className="p-2.5">{ex.head_name}</td><td className="p-2.5 font-bold">৳ {ex.credit_amount}</td></tr>
                  ))}
                </tbody>
              </table>
            </Paper>
          </div>
        </>
      )}
    </div>
  );
}
