import { useCallback, useEffect, useState } from 'react';
import {
  Alert, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, LinearProgress,
  MenuItem, Paper, Tab, Tabs, TextField,
} from '@mui/material';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const PAGE = 50;
const num = (v) => Number(v || 0);
const taka = (v) => `৳ ${num(v).toLocaleString('en-IN')}`;
const today = () => new Date().toLocaleDateString('en-CA');
const list = (v) => (Array.isArray(v) ? v : []);
const CONDITIONS = ['Good', 'Needs Repair', 'Damaged', 'Disposed'];

// [key, label, type, required]
const ITEM_FIELDS = [
  ['name', 'পণ্যের নাম', 'text', true], ['category', 'ক্যাটাগরি'],
  ['unit_price', 'একক মূল্য (৳)', 'number', true], ['reorder_level', 'ন্যূনতম স্টক', 'number'],
];
const ASSET_FIELDS = [
  ['name', 'সম্পদের নাম', 'text', true], ['category', 'ক্যাটাগরি', 'text', true],
  ['purchase_date', 'ক্রয়ের তারিখ', 'date'], ['purchase_value', 'ক্রয় মূল্য (৳)', 'number'],
  ['condition', 'অবস্থা', 'condition'], ['location', 'অবস্থান'], ['assigned_to', 'দায়িত্বপ্রাপ্ত'], ['notes', 'নোট'],
];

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
            <tr key={key} className="hover:bg-slate-50">{cells.map((c, i) => <td key={i} className="px-3 py-2">{c}</td>)}</tr>
          ))}
          {!rows.length && <tr><td colSpan={head.length} className="p-8 text-center text-slate-500">কোনো তথ্য নেই।</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

export default function InventoryAssetsPage() {
  const { hasRole } = useAuth();
  const { showToast } = useToast();
  const manage = hasRole('admin', 'principal');
  const canSell = hasRole('admin', 'principal', 'accountant');

  const [tab, setTab] = useState(0);
  const [data, setData] = useState({ items: [], low: [], assets: [], accounts: [], students: [] });
  const [sales, setSales] = useState({ items: [], total: 0 });
  const [offset, setOffset] = useState(0);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [busy, setBusy] = useState(false);

  const run = async (task, message) => {
    setBusy(true);
    try {
      await task();
      if (message) showToast(message);
      return true;
    } catch (err) {
      const d = err.response?.data?.detail;
      showToast(Array.isArray(d) ? d.map((x) => `${x.loc?.at(-1)}: ${x.msg}`).join(', ') : d || 'অনুরোধটি সম্পন্ন হয়নি।', 'error');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const get = async (url, params) => (await api.get(`/api/v1/${url}`, { params })).data;

  const load = async () => {
    const [items, assets, accounts, students] = await Promise.all([
      get('inventory/items'), get('assets'),
      canSell ? get('accounts/ledger-accounts') : [],
      canSell ? get('students').catch(() => []) : [],
    ]);
    // Computed here: the /items/low-stock request is read as /items/{item_id} by the backend.
    const low = items.filter((i) => num(i.stock_quantity) <= num(i.reorder_level));
    setData({ items, low, assets, accounts, students });
  };
  const loadSales = useCallback(async () => {
    setSales(await get('inventory/sales', { limit: PAGE, offset }));
  }, [offset]);

  useEffect(() => { run(load); }, []);
  useEffect(() => { run(loadSales); }, [loadSales]);

  const match = (...values) => values.join(' ').toLowerCase().includes(search.toLowerCase());
  const items = data.items.filter((i) => match(i.name, i.sku, i.category));
  const assets = data.assets.filter((a) => match(a.name, a.asset_code, a.category, a.location, a.assigned_to));
  const itemName = (id) => data.items.find((i) => i.id === id)?.name || id;
  const isLow = (id) => data.low.some((i) => i.id === id);

  const openForm = (type, row, extra = {}) => {
    const fields = type === 'item' ? ITEM_FIELDS : ASSET_FIELDS;
    const codeKey = type === 'item' ? 'sku' : 'asset_code';
    const all = row ? fields : [[codeKey, type === 'item' ? 'SKU কোড' : 'এসেট কোড', 'text', true], ...fields,
      ...(type === 'item' ? [['stock_quantity', 'প্রারম্ভিক স্টক', 'number']] : [])];
    const defaults = { category: type === 'item' ? 'General' : '', condition: 'Good', reorder_level: '10', stock_quantity: '0' };
    const values = Object.fromEntries(all.map(([k]) => [k, String(row ? row[k] ?? '' : defaults[k] ?? '')]));
    setModal({ type, id: row?.id, fields: all, values, original: values, ...extra });
  };

  const openSale = (item) => setModal({
    type: 'sale',
    values: { item_id: item?.id || '', student_id: '', buyer_name: '', quantity: '1', ledger_account_id: data.accounts[0]?.id || '', sale_date: today(), day_book_head: 'Inventory Sale' },
  });

  const set = (key, value) => setModal((m) => ({ ...m, values: { ...m.values, [key]: value } }));

  const submit = async (e) => {
    e.preventDefault();
    const { type, id, values, original } = modal;
    const item = data.items.find((i) => i.id === values.item_id);
    if ((type === 'sale' || type === 'stock') && !(Number.isInteger(num(values.quantity)) && num(values.quantity) > 0)) {
      return showToast('পরিমাণ পূর্ণসংখ্যা ও ০ এর বেশি হতে হবে।', 'error');
    }
    if (type === 'sale' && !item) return showToast('পণ্য বাছাই করুন।', 'error');
    if (type === 'sale' && num(values.quantity) > num(item?.stock_quantity)) return showToast('পর্যাপ্ত স্টক নেই।', 'error');

    const ok = await run(async () => {
      if (type === 'sale') {
        const res = await api.post('/api/v1/inventory/sales', { ...values, student_id: values.student_id || null, item_id: num(values.item_id), ledger_account_id: num(values.ledger_account_id), quantity: num(values.quantity) });
        showToast(`বিক্রয় সম্পন্ন। ভাউচার: ${res.data.voucher_no}, মোট ${taka(res.data.total_amount)}`);
      } else if (type === 'stock') {
        await api.post(`/api/v1/inventory/items/${id}/stock-in`, null, { params: { quantity: num(values.quantity) } });
      } else if (type === 'return') {
        await api.post(`/api/v1/inventory/sales/${id}/return`);
      } else {
        const url = type === 'item' ? '/api/v1/inventory/items' : '/api/v1/assets';
        // Editing sends only changed fields; creating leaves out empty ones.
        const body = Object.fromEntries(Object.entries(values)
          .filter(([k, v]) => (id ? v !== original[k] : v !== ''))
          .map(([k, v]) => [k, v === '' ? null : v]));
        await (id ? api.patch(`${url}/${id}`, body) : api.post(url, body));
      }
      await Promise.all([load(), loadSales()]);
    }, type === 'sale' ? null : 'সম্পন্ন হয়েছে।');
    if (ok) setModal(null);
  };

  const input = (key, label, type = 'text', required = false, options) => (
    <TextField key={key} size="small" label={label} required={required} value={modal.values[key]}
      select={!!options} type={options ? undefined : type} InputLabelProps={{ shrink: true }}
      inputProps={type === 'number' ? { min: 0, step: 'any' } : undefined}
      onChange={(e) => set(key, e.target.value)}>
      {options?.map(([v, text]) => <MenuItem key={v} value={v}>{text}</MenuItem>)}
    </TextField>
  );

  const exportCsv = () => {
    if (tab === 0) return downloadCsv('stock.csv', [['SKU', 'নাম', 'ক্যাটাগরি', 'মূল্য', 'স্টক'], ...items.map((i) => [i.sku, i.name, i.category, i.unit_price, i.stock_quantity])]);
    if (tab === 1) return downloadCsv('sales.csv', [['তারিখ', 'ভাউচার', 'পণ্য', 'ক্রেতা', 'পরিমাণ', 'মোট'], ...list(sales.items).map((s) => [s.sale_date, s.voucher_no, itemName(s.item_id), s.buyer_name, s.quantity, s.total_amount])]);
    return downloadCsv('assets.csv', [['কোড', ...ASSET_FIELDS.map((f) => f[1])], ...assets.map((a) => [a.asset_code, ...ASSET_FIELDS.map((f) => a[f[0]])])]);
  };

  const stats = [
    ['মোট পণ্য', data.items.length],
    ['স্টকের মোট মূল্য', taka(data.items.reduce((s, i) => s + num(i.unit_price) * num(i.stock_quantity), 0))],
    ['কম স্টক', data.low.length],
    ['সম্পদের ক্রয় মূল্য', taka(data.assets.reduce((s, a) => s + num(a.purchase_value), 0))],
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-slate-800">ইনভেন্টরি ও সম্পদ</h2>
        <div className="flex gap-2">
          <Button variant="outlined" onClick={exportCsv}>CSV</Button>
          {canSell && tab !== 2 && <Button variant="contained" color="success" onClick={() => openSale()}>বিক্রয় করুন</Button>}
          {manage && tab === 0 && <Button variant="contained" onClick={() => openForm('item')}>নতুন পণ্য</Button>}
          {manage && tab === 2 && <Button variant="contained" onClick={() => openForm('asset')}>নতুন সম্পদ</Button>}
        </div>
      </div>

      <dl className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200 border border-slate-200 rounded-xl overflow-hidden">
        {stats.map(([label, value]) => (
          <div key={label} className="bg-white p-4">
            <dt className="text-sm text-slate-500">{label}</dt>
            <dd className="text-2xl font-bold text-slate-800 tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      {data.low.length > 0 && <Alert severity="warning">কম স্টক: {data.low.map((i) => `${i.name} (${i.stock_quantity})`).join(', ')}</Alert>}

      <Paper variant="outlined" className="rounded-2xl overflow-hidden">
        <Tabs value={tab} onChange={(_, v) => { setTab(v); setSearch(''); }} variant="scrollable">
          <Tab label="স্টক" />
          <Tab label="বিক্রয় ইতিহাস" />
          <Tab label="স্থায়ী সম্পদ" />
        </Tabs>
        {busy && <LinearProgress />}

        <div className="p-4 space-y-4">
          {tab !== 1 && <TextField size="small" fullWidth label="নাম, কোড বা ক্যাটাগরি খুঁজুন" value={search} onChange={(e) => setSearch(e.target.value)} />}

          {tab === 0 && (
            <Table head={['SKU', 'নাম', 'ক্যাটাগরি', 'মূল্য', 'স্টক', 'কার্যক্রম']}
              rows={items.map((i) => [i.id, i.sku, i.name, i.category, taka(i.unit_price),
                <Chip size="small" color={isLow(i.id) ? 'warning' : 'default'} label={i.stock_quantity} />,
                <>
                  {canSell && <Button size="small" disabled={num(i.stock_quantity) <= 0} onClick={() => openSale(i)}>বিক্রয়</Button>}
                  {manage && <Button size="small" onClick={() => setModal({ type: 'stock', id: i.id, name: i.name, values: { quantity: '' } })}>স্টক যোগ</Button>}
                  {manage && <Button size="small" onClick={() => openForm('item', i)}>সম্পাদনা</Button>}
                </>])} />
          )}

          {tab === 1 && (
            <>
              <Table head={['তারিখ', 'ভাউচার', 'পণ্য', 'ক্রেতা', 'পরিমাণ', 'মোট', 'কার্যক্রম']}
                rows={list(sales.items).map((s) => [s.id, s.sale_date, s.voucher_no, itemName(s.item_id), s.buyer_name, s.quantity, taka(s.total_amount),
                  String(s.status).toLowerCase().startsWith('return')
                    ? <Chip size="small" label="ফেরত" />
                    : manage && <Button size="small" color="error" onClick={() => setModal({ type: 'return', id: s.id, name: `${itemName(s.item_id)}, ${s.buyer_name}`, values: {} })}>ফেরত নিন</Button>])} />
              <div className="flex items-center justify-end gap-2 text-sm">
                <span>মোট {sales.total}টি</span>
                <Button disabled={busy || offset === 0} onClick={() => setOffset(offset - PAGE)}>আগের</Button>
                <Button disabled={busy || offset + PAGE >= sales.total} onClick={() => setOffset(offset + PAGE)}>পরের</Button>
              </div>
            </>
          )}

          {tab === 2 && (
            <Table head={['কোড', 'নাম', 'ক্যাটাগরি', 'মূল্য', 'অবস্থা', 'অবস্থান', 'দায়িত্বপ্রাপ্ত', 'কার্যক্রম']}
              rows={assets.map((a) => [a.id, a.asset_code, a.name, a.category, taka(a.purchase_value),
                <Chip size="small" color={a.condition === 'Good' ? 'success' : 'warning'} label={a.condition || '-'} />,
                a.location || '-', a.assigned_to || '-', manage && <Button size="small" onClick={() => openForm('asset', a)}>সম্পাদনা</Button>])} />
          )}
        </div>
      </Paper>

      <Dialog open={!!modal} onClose={() => !busy && setModal(null)} fullWidth maxWidth="xs">
        {modal && (
          <form onSubmit={submit}>
            <DialogTitle>
              {{ item: modal.id ? 'পণ্য সম্পাদনা' : 'নতুন পণ্য', asset: modal.id ? 'সম্পদ সম্পাদনা' : 'নতুন সম্পদ', sale: 'পণ্য বিক্রয়', stock: 'স্টক যোগ', return: 'বিক্রয় ফেরত' }[modal.type]}
            </DialogTitle>
            <DialogContent>
              <div className="grid gap-4 pt-2">
                {(modal.type === 'item' || modal.type === 'asset') && modal.fields.map(([k, label, type, required]) =>
                  input(k, label, type, required, type === 'condition' ? CONDITIONS.map((c) => [c, c]) : undefined))}
                {modal.type === 'sale' && (
                  <>
                    {input('item_id', 'পণ্য', 'text', true, data.items.map((i) => [i.id, `${i.name} (স্টক ${i.stock_quantity})`]))}
                    <TextField select size="small" label="শিক্ষার্থী (ঐচ্ছিক)" value={modal.values.student_id}
                      onChange={(e) => {
                        const st = data.students.find((s) => s.id === e.target.value);
                        setModal({ ...modal, values: { ...modal.values, student_id: e.target.value, buyer_name: st?.name || '' } });
                      }}>
                      <MenuItem value="">বাইরের ক্রেতা</MenuItem>
                      {data.students.map((s) => <MenuItem key={s.id} value={s.id}>{s.name} ({s.student_code})</MenuItem>)}
                    </TextField>
                    {input('buyer_name', 'ক্রেতার নাম', 'text', true)}
                    {input('quantity', 'পরিমাণ', 'number', true)}
                    {input('ledger_account_id', 'জমা অ্যাকাউন্ট', 'text', true, data.accounts.map((a) => [a.id, a.name]))}
                    {input('sale_date', 'তারিখ', 'date', true)}
                    <p>মোট: <strong>{taka(num(data.items.find((i) => i.id === modal.values.item_id)?.unit_price) * num(modal.values.quantity))}</strong></p>
                  </>
                )}
                {modal.type === 'stock' && <><p>{modal.name}</p>{input('quantity', 'যোগ করার পরিমাণ', 'number', true)}</>}
                {modal.type === 'return' && <p>{modal.name}: এই বিক্রয় ফেরত নেবেন?</p>}
              </div>
            </DialogContent>
            <DialogActions>
              <Button disabled={busy} onClick={() => setModal(null)}>বাতিল</Button>
              <Button type="submit" variant="contained" disabled={busy}>নিশ্চিত করুন</Button>
            </DialogActions>
          </form>
        )}
      </Dialog>
    </div>
  );
}