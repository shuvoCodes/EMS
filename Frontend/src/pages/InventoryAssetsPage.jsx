import { useEffect, useState } from 'react';
import { Button, MenuItem, Paper, Tab, Tabs, TextField } from '@mui/material';
import { FaBoxes, FaPlus } from 'react-icons/fa';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const today = new Date().toISOString().slice(0, 10);

export default function InventoryAssetsPage() {
  const { hasRole } = useAuth();
  const { showToast } = useToast();
  const canManage = hasRole('admin', 'principal');
  const canSell = hasRole('admin', 'principal', 'accountant');
  const [tab, setTab] = useState(0);
  const [items, setItems] = useState([]);
  const [assets, setAssets] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [itemForm, setItemForm] = useState({ sku: '', name: '', category: 'General', unit_price: 0, stock_quantity: 0, reorder_level: 10 });
  const [sale, setSale] = useState({ item_id: '', buyer_name: '', quantity: 1, ledger_account_id: '', sale_date: today });
  const [assetForm, setAssetForm] = useState({ asset_code: '', name: '', category: '', purchase_date: today, purchase_value: 0, condition: 'Good', location: '', assigned_to: '', notes: '' });

  const loadData = async () => {
    try {
      const requests = [
        api.get('/api/v1/inventory/items'),
        api.get('/api/v1/assets'),
      ];
      if (canSell) requests.push(api.get('/api/v1/accounts/ledger-accounts'));
      const [itemRes, assetRes, accountRes] = await Promise.all(requests);
      setItems(itemRes.data);
      setAssets(assetRes.data);
      setAccounts(accountRes?.data || []);
      setSale((prev) => ({ ...prev, item_id: prev.item_id || itemRes.data[0]?.id || '', ledger_account_id: prev.ledger_account_id || accountRes?.data[0]?.id || '' }));
    } catch (err) {
      showToast(err.response?.data?.detail || 'ইনভেন্টরি তথ্য লোড করা যায়নি।', 'error');
    }
  };

  useEffect(() => { loadData(); }, []);

  const createItem = async (event) => {
    event.preventDefault();
    try {
      await api.post('/api/v1/inventory/items', { ...itemForm, unit_price: Number(itemForm.unit_price), stock_quantity: Number(itemForm.stock_quantity), reorder_level: Number(itemForm.reorder_level) });
      showToast('ইনভেন্টরি আইটেম তৈরি হয়েছে।');
      setItemForm({ sku: '', name: '', category: 'General', unit_price: 0, stock_quantity: 0, reorder_level: 10 });
      await loadData();
    } catch (err) { showToast(err.response?.data?.detail || 'আইটেম তৈরি করা যায়নি।', 'error'); }
  };

  const recordSale = async (event) => {
    event.preventDefault();
    try {
      const { data } = await api.post('/api/v1/inventory/sales', { ...sale, item_id: Number(sale.item_id), ledger_account_id: Number(sale.ledger_account_id), quantity: Number(sale.quantity), day_book_head: 'Inventory Sale' });
      showToast(`বিক্রয় এন্ট্রি হয়েছে · ভাউচার ${data.voucher_no}`);
      setSale((prev) => ({ ...prev, quantity: 1, buyer_name: '' }));
      await loadData();
    } catch (err) { showToast(err.response?.data?.detail || 'বিক্রয় রেকর্ড করা যায়নি।', 'error'); }
  };

  const createAsset = async (event) => {
    event.preventDefault();
    try {
      await api.post('/api/v1/assets', { ...assetForm, purchase_value: Number(assetForm.purchase_value), purchase_date: assetForm.purchase_date || null });
      showToast('স্থায়ী সম্পদ রেজিস্টারে যোগ হয়েছে।');
      setAssetForm({ asset_code: '', name: '', category: '', purchase_date: today, purchase_value: 0, condition: 'Good', location: '', assigned_to: '', notes: '' });
      await loadData();
    } catch (err) { showToast(err.response?.data?.detail || 'সম্পদ যোগ করা যায়নি।', 'error'); }
  };

  return (
    <div className="space-y-5">
      <div><h2 className="flex items-center gap-2 text-xl font-bold text-slate-800"><FaBoxes className="text-teal-700" /> ইনভেন্টরি ও এসেট ম্যানেজমেন্ট</h2><p className="mt-1 text-sm text-slate-500">স্টক আইটেম, বিক্রয় এবং স্থায়ী সম্পদের তালিকা।</p></div>
      <Paper className="overflow-hidden rounded-2xl border border-slate-200">
        <Tabs value={tab} onChange={(_, value) => setTab(value)}><Tab label="ইনভেন্টরি ও বিক্রয়" /><Tab label="স্থায়ী সম্পদ" /></Tabs>
        <div className="space-y-5 p-5">
          {tab === 0 && <>
            {canManage && <form onSubmit={createItem} className="grid grid-cols-1 gap-3 md:grid-cols-6">
              <TextField size="small" label="SKU" value={itemForm.sku} onChange={(e) => setItemForm({ ...itemForm, sku: e.target.value })} required />
              <TextField size="small" label="আইটেম" value={itemForm.name} onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })} required />
              <TextField size="small" label="ক্যাটাগরি" value={itemForm.category} onChange={(e) => setItemForm({ ...itemForm, category: e.target.value })} />
              <TextField size="small" type="number" label="একক মূল্য" value={itemForm.unit_price} onChange={(e) => setItemForm({ ...itemForm, unit_price: e.target.value })} />
              <TextField size="small" type="number" label="স্টক" value={itemForm.stock_quantity} onChange={(e) => setItemForm({ ...itemForm, stock_quantity: e.target.value })} />
              <Button type="submit" variant="contained" startIcon={<FaPlus />}>আইটেম যোগ</Button>
            </form>}
            <div className="overflow-x-auto rounded-xl border"><table className="w-full text-left text-sm"><thead className="bg-slate-100"><tr><th className="p-3">SKU</th><th className="p-3">আইটেম</th><th className="p-3">ক্যাটাগরি</th><th className="p-3">ইউনিট মূল্য</th><th className="p-3">স্টক</th><th className="p-3">রিঅর্ডার লেভেল</th></tr></thead><tbody className="divide-y">{items.map((item) => <tr key={item.id}><td className="p-3">{item.sku}</td><td className="p-3 font-semibold">{item.name}</td><td className="p-3">{item.category}</td><td className="p-3">৳ {item.unit_price}</td><td className={`p-3 font-semibold ${item.stock_quantity <= item.reorder_level ? 'text-rose-600' : ''}`}>{item.stock_quantity}</td><td className="p-3">{item.reorder_level}</td></tr>)}</tbody></table></div>
            {canSell && <div className="rounded-xl border border-teal-100 bg-teal-50/50 p-4"><h3 className="mb-3 font-bold text-slate-800">ইনভেন্টরি বিক্রয় (ডে বুকে স্বয়ংক্রিয় আয় এন্ট্রি)</h3><form onSubmit={recordSale} className="grid grid-cols-1 gap-3 md:grid-cols-5">
              <TextField select size="small" label="আইটেম" value={sale.item_id} onChange={(e) => setSale({ ...sale, item_id: e.target.value })} required>{items.map((item) => <MenuItem key={item.id} value={item.id}>{item.name} · স্টক {item.stock_quantity}</MenuItem>)}</TextField>
              <TextField size="small" label="ক্রেতার নাম" value={sale.buyer_name} onChange={(e) => setSale({ ...sale, buyer_name: e.target.value })} required />
              <TextField size="small" type="number" inputProps={{ min: 1 }} label="পরিমাণ" value={sale.quantity} onChange={(e) => setSale({ ...sale, quantity: e.target.value })} required />
              <TextField select size="small" label="জমার অ্যাকাউন্ট" value={sale.ledger_account_id} onChange={(e) => setSale({ ...sale, ledger_account_id: e.target.value })} required>{accounts.map((account) => <MenuItem key={account.id} value={account.id}>{account.name}</MenuItem>)}</TextField>
              <Button type="submit" variant="contained">বিক্রয় রেকর্ড</Button>
            </form></div>}
          </>}
          {tab === 1 && <>
            {canManage && <form onSubmit={createAsset} className="grid grid-cols-1 gap-3 md:grid-cols-4">
              <TextField label="এসেট কোড" value={assetForm.asset_code} onChange={(e) => setAssetForm({ ...assetForm, asset_code: e.target.value })} required />
              <TextField label="সম্পদের নাম" value={assetForm.name} onChange={(e) => setAssetForm({ ...assetForm, name: e.target.value })} required />
              <TextField label="ক্যাটাগরি" value={assetForm.category} onChange={(e) => setAssetForm({ ...assetForm, category: e.target.value })} required />
              <TextField label="অবস্থা" value={assetForm.condition} onChange={(e) => setAssetForm({ ...assetForm, condition: e.target.value })} />
              <TextField type="date" label="ক্রয়ের তারিখ" InputLabelProps={{ shrink: true }} value={assetForm.purchase_date} onChange={(e) => setAssetForm({ ...assetForm, purchase_date: e.target.value })} />
              <TextField type="number" label="ক্রয় মূল্য" inputProps={{ min: 0, step: '0.01' }} value={assetForm.purchase_value} onChange={(e) => setAssetForm({ ...assetForm, purchase_value: e.target.value })} />
              <TextField label="অবস্থান" value={assetForm.location} onChange={(e) => setAssetForm({ ...assetForm, location: e.target.value })} />
              <TextField label="দায়িত্বপ্রাপ্ত ব্যক্তি" value={assetForm.assigned_to} onChange={(e) => setAssetForm({ ...assetForm, assigned_to: e.target.value })} />
              <TextField className="md:col-span-3" label="নোট" value={assetForm.notes} onChange={(e) => setAssetForm({ ...assetForm, notes: e.target.value })} />
              <Button type="submit" variant="contained" startIcon={<FaPlus />}>সম্পদ যোগ</Button>
            </form>}
            <div className="overflow-x-auto rounded-xl border"><table className="w-full text-left text-sm"><thead className="bg-slate-100"><tr><th className="p-3">কোড</th><th className="p-3">সম্পদ</th><th className="p-3">ক্যাটাগরি</th><th className="p-3">তারিখ</th><th className="p-3">ক্রয় মূল্য</th><th className="p-3">অবস্থা / অবস্থান</th></tr></thead><tbody className="divide-y">{assets.map((asset) => <tr key={asset.id}><td className="p-3">{asset.asset_code}</td><td className="p-3 font-semibold">{asset.name}</td><td className="p-3">{asset.category}</td><td className="p-3">{asset.purchase_date || '—'}</td><td className="p-3">৳ {asset.purchase_value}</td><td className="p-3">{asset.condition} · {asset.location || '—'}</td></tr>)}</tbody></table></div>
          </>}
        </div>
      </Paper>
    </div>
  );
}
