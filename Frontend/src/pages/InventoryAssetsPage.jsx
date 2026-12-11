import { useEffect, useState } from 'react';
import { Button, MenuItem, Paper, Tab, Tabs, TextField } from '@mui/material';
import { FaBoxes, FaPlus, FaShoppingCart } from 'react-icons/fa';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';

export default function InventoryAssetsPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState(0);
  const [items, setItems] = useState([]);
  const [assets, setAssets] = useState([]);
  const [accounts, setAccounts] = useState([]);

  const [itemForm, setItemForm] = useState({ sku: '', name: '', category: 'Uniform/Logo', unit_price: 120, stock_quantity: 50 });
  const [saleForm, setSaleForm] = useState({ item_id: '', buyer_name: '', quantity: 1, ledger_account_id: '', day_book_head: 'Inventory Sale' });
  const [assetForm, setAssetForm] = useState({ asset_code: '', name: '', category: 'IT', purchase_value: 25000, location: 'Office' });

  const loadAll = async () => {
    const [itRes, asRes, acRes] = await Promise.all([
      api.get('/api/v1/inventory/items'),
      api.get('/api/v1/assets'),
      api.get('/api/v1/accounts/ledger-accounts').catch(() => ({ data: [] })),
    ]);
    setItems(itRes.data);
    setAssets(asRes.data);
    setAccounts(acRes.data);
    if (itRes.data[0]) setSaleForm((s) => ({ ...s, item_id: s.item_id || itRes.data[0].id }));
    if (acRes.data[0]) setSaleForm((s) => ({ ...s, ledger_account_id: s.ledger_account_id || acRes.data[0].id }));
  };

  useEffect(() => {
    loadAll();
  }, []);

  const addItem = async (e) => {
    e.preventDefault();
    await api.post('/api/v1/inventory/items', itemForm);
    showToast('ইনভেন্টরি পণ্য যোগ হয়েছে।');
    setItemForm({ sku: '', name: '', category: 'Uniform/Logo', unit_price: 120, stock_quantity: 50 });
    loadAll();
  };

  const sellItem = async (e) => {
    e.preventDefault();
    await api.post('/api/v1/inventory/sales', {
      ...saleForm,
      item_id: Number(saleForm.item_id),
      quantity: Number(saleForm.quantity),
      ledger_account_id: Number(saleForm.ledger_account_id),
    });
    showToast('পণ্য বিক্রয় সম্পন্ন ও ডে বুকে জমা হয়েছে।');
    loadAll();
  };

  const addAsset = async (e) => {
    e.preventDefault();
    await api.post('/api/v1/assets', assetForm);
    showToast('স্থায়ী সম্পদ (Asset) যুক্ত হয়েছে।');
    setAssetForm({ asset_code: '', name: '', category: 'IT', purchase_value: 25000, location: 'Office' });
    loadAll();
  };

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
        <FaBoxes className="text-teal-700" /> ইনভেন্টরি ও এসেট ম্যানেজমেন্ট
      </h2>

      <Paper className="rounded-2xl border border-slate-200 overflow-hidden">
        <Tabs value={tab} onChange={(_, v) => setTab(v)}>
          <Tab label="ইনভেন্টরি স্টক ও বিক্রয়" />
          <Tab label="স্থায়ী সম্পদ (Assets)" />
        </Tabs>

        <div className="p-5">
          {tab === 0 && (
            <div className="space-y-6">
              <form onSubmit={addItem} className="grid grid-cols-1 md:grid-cols-5 gap-2">
                <TextField size="small" label="SKU কোড" value={itemForm.sku} onChange={(e) => setItemForm({ ...itemForm, sku: e.target.value })} required />
                <TextField size="small" label="পণ্যের নাম" value={itemForm.name} onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })} required />
                <TextField size="small" type="number" label="মূল্য (৳)" value={itemForm.unit_price} onChange={(e) => setItemForm({ ...itemForm, unit_price: Number(e.target.value) })} />
                <TextField size="small" type="number" label="স্টক" value={itemForm.stock_quantity} onChange={(e) => setItemForm({ ...itemForm, stock_quantity: Number(e.target.value) })} />
                <Button type="submit" variant="contained" startIcon={<FaPlus />}>পণ্য যোগ</Button>
              </form>

              <form onSubmit={sellItem} className="grid grid-cols-1 md:grid-cols-5 gap-2 bg-teal-50 p-4 rounded-xl border border-teal-200">
                <TextField select size="small" label="পণ্য" value={saleForm.item_id} onChange={(e) => setSaleForm({ ...saleForm, item_id: e.target.value })} required>
                  {items.map((i) => <MenuItem key={i.id} value={i.id}>{i.name} (স্টক: {i.stock_quantity})</MenuItem>)}
                </TextField>
                <TextField size="small" label="ক্রেতার নাম" value={saleForm.buyer_name} onChange={(e) => setSaleForm({ ...saleForm, buyer_name: e.target.value })} required />
                <TextField size="small" type="number" label="পরিমাণ" value={saleForm.quantity} onChange={(e) => setSaleForm({ ...saleForm, quantity: e.target.value })} />
                <TextField select size="small" label="অ্যাকাউন্ট" value={saleForm.ledger_account_id} onChange={(e) => setSaleForm({ ...saleForm, ledger_account_id: e.target.value })} required>
                  {accounts.map((a) => <MenuItem key={a.id} value={a.id}>{a.name}</MenuItem>)}
                </TextField>
                <Button type="submit" variant="contained" color="success" startIcon={<FaShoppingCart />}>বিক্রয় করুন</Button>
              </form>

              <div className="overflow-x-auto border rounded-xl">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-100"><tr><th className="p-3">SKU</th><th className="p-3">নাম</th><th className="p-3">মূল্য</th><th className="p-3">স্টক</th></tr></thead>
                  <tbody className="divide-y">
                    {items.map((i) => (
                      <tr key={i.id}><td className="p-3">{i.sku}</td><td className="p-3 font-semibold">{i.name}</td><td className="p-3">৳ {i.unit_price}</td><td className="p-3 font-bold">{i.stock_quantity}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 1 && (
            <div className="space-y-5">
              <form onSubmit={addAsset} className="grid grid-cols-1 md:grid-cols-5 gap-2">
                <TextField size="small" label="এসেট কোড" value={assetForm.asset_code} onChange={(e) => setAssetForm({ ...assetForm, asset_code: e.target.value })} required />
                <TextField size="small" label="সম্পদের নাম" value={assetForm.name} onChange={(e) => setAssetForm({ ...assetForm, name: e.target.value })} required />
                <TextField size="small" label="ক্যাটাগরি" value={assetForm.category} onChange={(e) => setAssetForm({ ...assetForm, category: e.target.value })} />
                <TextField size="small" type="number" label="মূল্য (৳)" value={assetForm.purchase_value} onChange={(e) => setAssetForm({ ...assetForm, purchase_value: Number(e.target.value) })} />
                <Button type="submit" variant="contained" startIcon={<FaPlus />}>এসেট যোগ</Button>
              </form>
              <div className="overflow-x-auto border rounded-xl">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-100"><tr><th className="p-3">কোড</th><th className="p-3">নাম</th><th className="p-3">ক্যাটাগরি</th><th className="p-3">মূল্য</th><th className="p-3">অবস্থান</th></tr></thead>
                  <tbody className="divide-y">
                    {assets.map((a) => (
                      <tr key={a.id}><td className="p-3">{a.asset_code}</td><td className="p-3 font-semibold">{a.name}</td><td className="p-3">{a.category}</td><td className="p-3">৳ {a.purchase_value}</td><td className="p-3">{a.location}</td></tr>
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
