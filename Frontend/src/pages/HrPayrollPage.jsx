import { Component, useCallback, useEffect, useState } from 'react';
import {
  Alert, Autocomplete, Avatar, Button, Checkbox, Chip, Dialog, DialogActions, DialogContent,
  DialogTitle, LinearProgress, MenuItem, Paper, Tab, Tabs, TextField,
} from '@mui/material';
import { FaEye, FaFileCsv, FaIdCard, FaMoneyCheckAlt, FaPlus } from 'react-icons/fa';
import { api, openAuthenticatedBlob } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
const num = (v) => Number(v || 0);
const taka = (v) => `৳ ${num(v).toLocaleString('en-IN')}`;
const sum = (rows, key) => rows.reduce((s, r) => s + num(r[key]), 0);
const esc = (v) => String(v ?? '').replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

function PayrollPanel({
  employees, accounts, payrolls, period, setPeriod, reload, run, setDialog, canManage,
}) {
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState([]);
  const [modal, setModal] = useState(null);
  const [working, setWorking] = useState(false);

  useEffect(() => setSelected([]), [period]);

  const emp = Object.fromEntries(employees.map((e) => [e.id, e]));
  const nameOf = (p) => emp[p.employee_id]?.name || p.employee_id;
  const rows = payrolls.filter((p) =>
    (filter === 'all' || (p.status === 'paid') === (filter === 'paid')) &&
    `${nameOf(p)} ${emp[p.employee_id]?.employee_code} ${emp[p.employee_id]?.department}`
      .toLowerCase().includes(search.toLowerCase()));
  const due = rows.filter((p) => p.status !== 'paid');
  const picked = due.filter((p) => selected.includes(p.id));
  const missing = employees.filter(
    (e) => e.is_active !== false && !payrolls.some((p) => p.employee_id === e.id));

  const departments = payrolls.reduce((m, p) => {
    const key = emp[p.employee_id]?.department || 'বিভাগ নেই';
    m[key] = (m[key] || 0) + num(p.net_salary);
    return m;
  }, {});

  // ---------- bulk tasks: one request per record, failures are counted ----------
  const bulk = async (items, task, label) => {
    setWorking(true);
    let ok = 0;
    for (const item of items) {
      try { await task(item); ok += 1; } catch { /* counted below */ }
    }
    const failed = items.length - ok;
    showToast(`${label}: ${ok} সফল${failed ? `, ${failed} ব্যর্থ` : ''}`, failed ? 'error' : 'success');
    await run(reload);
    setSelected([]);
    setModal(null);
    setWorking(false);
  };

  const openBulkPay = () => run(async () => {
    const fresh = (await api.get('/api/v1/accounts/ledger-accounts')).data;
    setModal({ type: 'bulk', items: picked, accounts: fresh, account: '', date: new Date().toLocaleDateString('en-CA') });
  });

  const openCopy = () => run(async () => {
    const m = period.salary_month;
    const prev = (await api.get('/api/v1/hr/payroll', {
      params: { salary_month: m === 1 ? 12 : m - 1, salary_year: period.salary_year - (m === 1 ? 1 : 0) },
    })).data;
    const items = payrolls.filter((p) => p.status !== 'paid').flatMap((p) => {
      const old = prev.find((o) => o.employee_id === p.employee_id);
      return old ? [{ id: p.id, allowances: old.allowances, deductions: old.deductions }] : [];
    });
    setModal({ type: 'copy', items });
  });

  const openAdjust = (p) => {
    setModal({ type: 'adjust', p, allowances: String(p.allowances), deductions: String(p.deductions), days: '' });
    api.get('/api/v1/leaves/balance', { params: { employee_id: p.employee_id } })
      .then((r) => setModal((m) => m?.p?.id === p.id ? { ...m, leave: r.data } : m))
      .catch(() => {});
  };

  const openHistory = (employeeId) => run(async () => {
    const all = (await api.get('/api/v1/hr/payroll', { params: { salary_year: period.salary_year } })).data;
    const list = employeeId ? all.filter((p) => p.employee_id === employeeId) : all;
    const months = MONTHS.map((m, i) => {
      const r = list.filter((p) => p.salary_month === i + 1);
      return { m, count: r.length, net: sum(r, 'net_salary'), paid: sum(r.filter((p) => p.status === 'paid'), 'net_salary') };
    }).filter((x) => x.count);
    setModal({ type: 'history', months, title: `${employeeId ? emp[employeeId]?.name : 'সকল কর্মচারী'} - ${period.salary_year}` });
  });

  // ---------- printable salary sheet ----------
  const printSheet = () => {
    const w = window.open('', '_blank');
    if (!w) return showToast('পপ-আপ অনুমতি দিন।', 'error');
    const body = rows.map((p, i) => `<tr><td>${i + 1}</td><td>${esc(nameOf(p))}</td><td>${esc(emp[p.employee_id]?.designation)}</td>${['basic_salary', 'allowances', 'deductions', 'net_salary'].map((k) => `<td>${taka(p[k])}</td>`).join('')}<td style="width:120px"></td></tr>`).join('');
    w.document.write(`<meta charset="utf-8"><title>Salary sheet</title><style>body{font-family:sans-serif}table{width:100%;border-collapse:collapse}td,th{border:1px solid #444;padding:8px;font-size:12px}@page{size:A4 landscape}</style><h2>বেতন শিট: ${MONTHS[period.salary_month - 1]} ${period.salary_year}</h2><table><tr>${['ক্রম', 'নাম', 'পদবী', 'মূল', 'ভাতা', 'কর্তন', 'নিট', 'স্বাক্ষর'].map((h) => `<th>${h}</th>`).join('')}</tr>${body}<tr><th colspan="6">মোট</th><th>${taka(sum(rows, 'net_salary'))}</th><th></th></tr></table>`);
    w.document.close();
    w.print();
  };

  const submit = () => {
    if (modal.type === 'bulk') {
      return bulk(modal.items, (p) => api.post(`/api/v1/hr/payroll/${p.id}/pay`, {
        ledger_account_id: Number(modal.account), payment_date: modal.date,
      }), 'বেতন পরিশোধ');
    }
    if (modal.type === 'copy') {
      return bulk(modal.items, ({ id, ...body }) => api.patch(`/api/v1/hr/payroll/${id}`, body), 'ভাতা-কর্তন কপি');
    }
    return bulk([modal.p], (p) => api.patch(`/api/v1/hr/payroll/${p.id}`, {
      allowances: modal.allowances || 0, deductions: modal.deductions || 0,
    }), 'সংশোধন');
  };

  const field = (key, label, type = 'number') => (
    <TextField size="small" type={type} label={label} value={modal[key]} InputLabelProps={{ shrink: true }}
      onChange={(e) => setModal({ ...modal, [key]: e.target.value })} />
  );
  const select = (label, value, onChange, options, width = 'w-36') => (
    <TextField select size="small" label={label} className={width} value={value} onChange={(e) => onChange(e.target.value)}>
      {options.map(([v, text]) => <MenuItem key={v} value={v}>{text}</MenuItem>)}
    </TextField>
  );

  const year = new Date().getFullYear();
  const net = modal?.type === 'adjust' ? num(modal.p.basic_salary) + num(modal.allowances) - num(modal.deductions) : 0;
  const bulkTotal = modal?.type === 'bulk' ? sum(modal.items, 'net_salary') : 0;
  const account = modal?.accounts?.find((a) => a.id === modal.account);
  const invalid = modal && (
    (modal.type === 'bulk' && (!modal.account || !modal.date)) ||
    (modal.type === 'copy' && !modal.items.length) ||
    (modal.type === 'adjust' && (net < 0 || num(modal.allowances) < 0 || num(modal.deductions) < 0)));

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {select('মাস', period.salary_month, (v) => setPeriod({ ...period, salary_month: v }), MONTHS.map((m, i) => [i + 1, m]))}
        {select('বছর', period.salary_year, (v) => setPeriod({ ...period, salary_year: v }), [-3, -2, -1, 0, 1].map((n) => [year + n, year + n]), 'w-28')}
        {select('অবস্থা', filter, setFilter, [['all', 'সব'], ['due', 'বকেয়া'], ['paid', 'পরিশোধিত']])}
        <TextField size="small" label="নাম, কোড বা বিভাগ খুঁজুন" className="flex-1 min-w-[200px]" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="flex flex-wrap gap-2">
        <Button variant="contained" disabled={!picked.length} onClick={openBulkPay}>
          নির্বাচিতদের পরিশোধ ({picked.length}) {taka(sum(picked, 'net_salary'))}
        </Button>
        {canManage && <Button variant="outlined" disabled={!payrolls.some((p) => p.status !== 'paid')} onClick={openCopy}>গত মাসের ভাতা-কর্তন আনুন</Button>}
        <Button variant="outlined" disabled={!rows.length} onClick={printSheet}>বেতন শিট প্রিন্ট</Button>
        <Button variant="outlined" onClick={() => openHistory()}>বার্ষিক রিপোর্ট</Button>
      </div>

      {missing.length > 0 && (
        <Alert severity="warning">{missing.length} জন সক্রিয় কর্মচারীর পেরোল তৈরি হয়নি: {missing.map((e) => e.name).join(', ')}</Alert>
      )}
      <div className="flex flex-wrap gap-2">
        {Object.entries(departments).map(([d, v]) => <Chip key={d} variant="outlined" label={`${d}: ${taka(v)}`} />)}
      </div>

      <div className="overflow-x-auto border border-slate-200 rounded-xl">
        <table className="w-full text-sm text-left whitespace-nowrap">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th><Checkbox disabled={!due.length} checked={due.length > 0 && picked.length === due.length}
                indeterminate={picked.length > 0 && picked.length < due.length}
                onChange={(e) => setSelected(e.target.checked ? due.map((p) => p.id) : [])} /></th>
              {['কর্মচারী', 'মূল বেতন', 'ভাতা', 'কর্তন', 'নিট বেতন', 'অবস্থা', 'কার্যক্রম'].map((h) => <th key={h} className="px-3 py-3">{h}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((p) => {
              const paid = p.status === 'paid';
              return (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td><Checkbox disabled={paid} checked={!paid && selected.includes(p.id)}
                    onChange={(e) => setSelected(e.target.checked ? [...selected, p.id] : selected.filter((id) => id !== p.id))} /></td>
                  <td className="px-3 font-semibold">{nameOf(p)}</td>
                  {['basic_salary', 'allowances', 'deductions', 'net_salary'].map((k) => <td key={k} className="px-3 tabular-nums">{taka(p[k])}</td>)}
                  <td className="px-3"><Chip size="small" color={paid ? 'success' : 'warning'} label={paid ? 'পরিশোধিত' : 'খসড়া'} /></td>
                  <td className="px-3">
                    <Button size="small" onClick={() => run(() => openAuthenticatedBlob(`/api/v1/hr/payroll/${p.id}/payslip/pdf`, `payslip_${p.id}.pdf`))}>পে-স্লিপ</Button>
                    <Button size="small" onClick={() => openHistory(p.employee_id)}>ইতিহাস</Button>
                    {!paid && canManage && <Button size="small" onClick={() => openAdjust(p)}>সংশোধন</Button>}
                    {!paid && <Button size="small" variant="contained" onClick={() => setDialog({ type: 'pay', id: p.id, data: { account: accounts[0]?.id ?? '', date: new Date().toLocaleDateString('en-CA'), name: nameOf(p), amount: p.net_salary } })}>পরিশোধ</Button>}
                    {paid && <span className="text-xs text-slate-500">ভাউচার: {p.voucher_ref}</span>}
                  </td>
                </tr>
              );
            })}
            {!rows.length && <tr><td colSpan={8} className="p-8 text-center text-slate-500">কোনো পেরোল পাওয়া যায়নি।</td></tr>}
          </tbody>
          {rows.length > 0 && (
            <tfoot className="bg-slate-50 font-bold">
              <tr><td /><td className="px-3 py-2">মোট ({rows.length})</td>
                {['basic_salary', 'allowances', 'deductions', 'net_salary'].map((k) => <td key={k} className="px-3">{taka(sum(rows, k))}</td>)}
                <td colSpan={2} /></tr>
            </tfoot>
          )}
        </table>
      </div>

      <Dialog open={!!modal} onClose={() => !working && setModal(null)} fullWidth maxWidth="xs">
        {modal && (
          <>
            <DialogTitle>{{ bulk: 'একসাথে বেতন পরিশোধ', copy: 'গত মাসের ভাতা-কর্তন', adjust: 'ভাতা ও কর্তন সংশোধন', history: modal.title }[modal.type]}</DialogTitle>
            <DialogContent>
              <div className="grid gap-4 pt-2">
                {modal.type === 'bulk' && (
                  <>
                    <p>{modal.items.length} জন, মোট <strong>{taka(bulkTotal)}</strong></p>
                    {select('পরিশোধ অ্যাকাউন্ট', modal.account, (v) => setModal({ ...modal, account: v }), modal.accounts.map((a) => [a.id, `${a.name} (${taka(a.current_balance)})`]), 'w-full')}
                    {field('date', 'পরিশোধের তারিখ', 'date')}
                    {account && num(account.current_balance) < bulkTotal && <Alert severity="warning">অ্যাকাউন্টের ব্যালেন্স মোট বেতনের চেয়ে কম।</Alert>}
                  </>
                )}
                {modal.type === 'copy' && <p>{modal.items.length} টি খসড়া পেরোলের বর্তমান ভাতা-কর্তন গত মাসের মান দিয়ে বদলে যাবে।</p>}
                {modal.type === 'adjust' && (
                  <>
                    {modal.leave && <Alert severity="info">বার্ষিক ছুটি {modal.leave.annual_allowance}, নিয়েছেন {modal.leave.used}, বাকি {modal.leave.remaining}</Alert>}
                    {field('allowances', 'ভাতা (৳)')}
                    {field('deductions', 'কর্তন (৳)')}
                    {field('days', 'অনুপস্থিত দিন (৩০ দিনের হিসাবে)')}
                    <Button disabled={!(num(modal.days) > 0)} onClick={() => setModal({ ...modal, days: '', deductions: (num(modal.deductions) + num(modal.p.basic_salary) / 30 * num(modal.days)).toFixed(2) })}>কর্তনে যোগ করুন</Button>
                    <p>নিট বেতন: <strong>{taka(net)}</strong></p>
                  </>
                )}
                {modal.type === 'history' && (modal.months.length ? modal.months.map((x) => (
                  <div key={x.m} className="flex justify-between gap-3 border-b border-slate-200 pb-2 text-sm">
                    <span>{x.m}</span><span>নিট {taka(x.net)}, পরিশোধিত {taka(x.paid)}</span>
                  </div>
                )) : <p>এই বছরে কোনো পেরোল নেই।</p>)}
                {modal.type === 'history' && modal.months.length > 0 && <strong>বছরের মোট: {taka(sum(modal.months, 'net'))}</strong>}
              </div>
            </DialogContent>
            <DialogActions>
              <Button disabled={working} onClick={() => setModal(null)}>বন্ধ করুন</Button>
              {modal.type !== 'history' && <Button variant="contained" disabled={working || invalid} onClick={submit}>{working ? 'চলছে...' : 'নিশ্চিত করুন'}</Button>}
            </DialogActions>
          </>
        )}
      </Dialog>
    </>
  );
}

const today = () => new Date().toLocaleDateString('en-CA');
const errorText = (err) => {
  const d = err.response?.data?.detail;
  return Array.isArray(d) ? d.map((x) => `${x.loc?.at(-1)}: ${x.msg}`).join(', ') : d || 'অনুরোধটি সম্পন্ন হয়নি।';
};

// key, label, type, required
const EMP_FIELDS = [
  ['name', 'নাম', 'text', true], ['employee_code', 'কর্মচারী কোড'], ['designation', 'পদবী', 'list', true],
  ['department', 'বিভাগ', 'list'], ['mobile', 'মোবাইল', 'tel', true], ['nid', 'জাতীয় পরিচয়পত্র নম্বর', 'text', true],
  ['email', 'ইমেইল', 'email'], ['blood_group', 'রক্তের গ্রুপ'], ['dob', 'জন্ম তারিখ', 'date'],
  ['joining_date', 'যোগদানের তারিখ', 'date'], ['base_salary', 'মূল বেতন (৳)', 'number', true],
];

function downloadCsv(filename, rows) {
  const cell = (v) => {
    let s = String(v ?? '');
    if (/^[=+\-@]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\uFEFF' + rows.map((r) => r.map(cell).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' }));
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function HrPayroll() {
  const { hasRole } = useAuth();
  const { showToast } = useToast();
  const canManage = hasRole('admin', 'principal');
  const canPayroll = hasRole('admin', 'principal', 'accountant');

  const [tab, setTab] = useState(0);
  const [employees, setEmployees] = useState([]);
  const [payrolls, setPayrolls] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [lists, setLists] = useState({ designation: [], department: [] });
  const [period, setPeriod] = useState({ salary_year: new Date().getFullYear(), salary_month: new Date().getMonth() + 1 });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('active');
  const [dialog, setDialog] = useState(null);
  const [view, setView] = useState(null);
  const [busy, setBusy] = useState(false);

  const run = async (task, message) => {
    setBusy(true);
    try {
      await task();
      if (message) showToast(message);
      return true;
    } catch (err) {
      showToast(errorText(err), 'error');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const loadEmployees = useCallback(async () => {
    setEmployees((await api.get('/api/v1/hr/employees')).data);
  }, []);

  const loadPayroll = useCallback(async () => {
    if (!canPayroll) return;
    setPayrolls((await api.get('/api/v1/hr/payroll', { params: period })).data);
  }, [canPayroll, period]);

  useEffect(() => {
    run(async () => {
      await loadEmployees();
      const [des, dep] = await Promise.all([api.get('/api/v1/hr/designations'), api.get('/api/v1/hr/departments')]);
      setLists({ designation: des.data.map((x) => x.name), department: dep.data.map((x) => x.name) });
      if (canPayroll) setAccounts((await api.get('/api/v1/accounts/ledger-accounts')).data);
    });
  }, []);

  useEffect(() => { run(loadPayroll); }, [loadPayroll]);

  const active = employees.filter((e) => e.is_active !== false);
  const shown = employees.filter((e) =>
    (status === 'all' || (e.is_active !== false) === (status === 'active')) &&
    `${e.name} ${e.employee_code} ${e.designation} ${e.department} ${e.mobile}`.toLowerCase().includes(search.toLowerCase()));
  const due = payrolls.filter((p) => p.status !== 'paid');

  const setField = (key, value) => setDialog((d) => ({ ...d, data: { ...d.data, [key]: value } }));

  const openEmployee = (e) => {
    const data = Object.fromEntries(EMP_FIELDS.map(([k]) => [k, String(e?.[k] ?? '')]));
    setDialog({ type: 'employee', id: e?.id, data, original: data });
  };

  const openView = (id) => run(async () => setView((await api.get(`/api/v1/hr/employees/${id}`)).data));

  const submit = async (ev) => {
    ev.preventDefault();
    const { type, id, data, original } = dialog;
    const ok = await run(async () => {
      if (type === 'employee') {
        const body = Object.fromEntries(Object.entries(data)
          .filter(([k, v]) => (id ? v !== original[k] : v !== ''))
          .map(([k, v]) => [k, v === '' ? null : v]));
        await (id ? api.patch(`/api/v1/hr/employees/${id}`, body) : api.post('/api/v1/hr/employees', body));
        await loadEmployees();
      } else if (type === 'toggle') {
        await api.patch(`/api/v1/hr/employees/${id}`, { is_active: data.activate });
        await loadEmployees();
      } else if (type === 'generate') {
        await api.post('/api/v1/hr/payroll/generate', {
          ...period, employee_id: data.employee_id || null,
          allowances: data.allowances || 0, deductions: data.deductions || 0,
        });
        await loadPayroll();
      } else {
        await api.post(`/api/v1/hr/payroll/${id}/pay`, { ledger_account_id: Number(data.account), payment_date: data.date });
        await loadPayroll();
      }
    }, 'সফলভাবে সম্পন্ন হয়েছে।');
    if (ok) setDialog(null);
  };

  const exportCsv = () => {
    if (tab === 0) {
      return downloadCsv('employees.csv', [
        ['কোড', 'নাম', 'পদবী', 'বিভাগ', 'মোবাইল', 'মূল বেতন'],
        ...shown.map((e) => [e.employee_code, e.name, e.designation, e.department, e.mobile, e.base_salary]),
      ]);
    }
    return downloadCsv(`payroll_${period.salary_year}_${period.salary_month}.csv`, [
      ['নাম', 'মূল বেতন', 'ভাতা', 'কর্তন', 'নিট বেতন', 'অবস্থা', 'ভাউচার'],
      ...payrolls.map((p) => [
        employees.find((e) => e.id === p.employee_id)?.name || p.employee_id,
        p.basic_salary, p.allowances, p.deductions, p.net_salary,
        p.status === 'paid' ? 'পরিশোধিত' : 'খসড়া', p.voucher_ref,
      ]),
    ]);
  };

  const input = (key, label, type = 'text', required = false) =>
    type === 'list' ? (
      <Autocomplete key={key} freeSolo options={lists[key]} inputValue={dialog.data[key]}
        onInputChange={(_, v) => setField(key, v)}
        renderInput={(props) => <TextField {...props} size="small" label={label} required={required} />} />
    ) : (
      <TextField key={key} size="small" type={type} label={label} required={required}
        value={dialog.data[key]} onChange={(e) => setField(key, e.target.value)}
        InputLabelProps={type === 'date' ? { shrink: true } : undefined}
        inputProps={type === 'number' ? { min: 0, step: '0.01' } : key === 'nid' ? { inputMode: 'numeric', pattern: '[0-9]+' } : undefined} />
    );

  const stats = [['সক্রিয় কর্মচারী', active.length], ['মাসিক মূল বেতন', taka(sum(active, 'base_salary'))]];
  if (canPayroll) {
    stats.push(
      [`${MONTHS[period.salary_month - 1]} মাসে পরিশোধিত`, taka(sum(payrolls, 'net_salary') - sum(due, 'net_salary'))],
      ['বকেয়া', taka(sum(due, 'net_salary'))]);
  }

  const titles = { employee: dialog?.id ? 'কর্মচারীর তথ্য সম্পাদনা' : 'নতুন কর্মচারী', generate: 'পেরোল তৈরি', pay: 'বেতন পরিশোধ', toggle: 'অবস্থা পরিবর্তন' };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-slate-800">কর্মচারী ও পেরোল</h2>
        <div className="flex gap-2">
          <Button variant="outlined" startIcon={<FaFileCsv />} onClick={exportCsv}>CSV ডাউনলোড</Button>
          {tab === 0 && canManage && <Button variant="contained" startIcon={<FaPlus />} onClick={() => openEmployee()}>কর্মচারী যোগ করুন</Button>}
          {tab === 1 && canPayroll && (
            <Button variant="contained" startIcon={<FaMoneyCheckAlt />}
              onClick={() => setDialog({ type: 'generate', data: { employee_id: '', allowances: '0', deductions: '0' } })}>
              পেরোল তৈরি করুন
            </Button>
          )}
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

      <Paper variant="outlined" className="rounded-2xl overflow-hidden">
        <Tabs value={tab} onChange={(_, v) => setTab(v)}>
          <Tab label="কর্মচারী তালিকা" />
          {canPayroll && <Tab label="পেরোল ও বেতন" />}
        </Tabs>
        {busy && <LinearProgress />}

        <div className="p-4 space-y-4">
          {tab === 0 ? (
            <>
              <div className="flex flex-wrap gap-2">
                <TextField size="small" label="নাম, কোড, পদবী বা মোবাইল খুঁজুন" value={search} onChange={(e) => setSearch(e.target.value)} className="flex-1 min-w-[220px]" />
                <TextField select size="small" label="অবস্থা" value={status} onChange={(e) => setStatus(e.target.value)} className="w-40">
                  <MenuItem value="active">সক্রিয়</MenuItem>
                  <MenuItem value="inactive">নিষ্ক্রিয়</MenuItem>
                  <MenuItem value="all">সবাই</MenuItem>
                </TextField>
              </div>
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-sm text-left whitespace-nowrap">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>{['কর্মচারী', 'পদবী ও বিভাগ', 'মোবাইল', 'অবস্থা', 'মূল বেতন', 'কার্যক্রম'].map((h) => <th key={h} className="px-3 py-3">{h}</th>)}</tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {shown.map((e) => (
                      <tr key={e.id} className="hover:bg-slate-50">
                        <td className="px-3 py-2"><div className="font-semibold">{e.name}</div><div className="text-xs text-teal-700">{e.employee_code}</div></td>
                        <td className="px-3 py-2"><div>{e.designation}</div><div className="text-xs text-slate-500">{e.department}</div></td>
                        <td className="px-3 py-2">{e.mobile}</td>
                        <td className="px-3 py-2">
                          <Chip size="small" variant="outlined" color={e.is_active === false ? 'default' : 'success'} label={e.is_active === false ? 'নিষ্ক্রিয়' : e.work_status} />
                        </td>
                        <td className="px-3 py-2 tabular-nums">{taka(e.base_salary)}</td>
                        <td className="px-3 py-2">
                          <Button size="small" startIcon={<FaEye />} onClick={() => openView(e.id)}>দেখুন</Button>
                          <Button size="small" startIcon={<FaIdCard />} onClick={() => run(() => openAuthenticatedBlob(`/api/v1/documents/employees/${e.id}/id-card/pdf`, `emp_${e.employee_code}.pdf`))}>আইডি কার্ড</Button>
                          {canManage && (
                            <>
                              <Button size="small" onClick={() => openEmployee(e)}>সম্পাদনা</Button>
                              <Button size="small" color={e.is_active === false ? 'success' : 'error'}
                                onClick={() => setDialog({ type: 'toggle', id: e.id, data: { name: e.name, activate: e.is_active === false } })}>
                                {e.is_active === false ? 'সক্রিয় করুন' : 'নিষ্ক্রিয় করুন'}
                              </Button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                    {!shown.length && <tr><td colSpan={6} className="p-8 text-center text-slate-500">কোনো কর্মচারী পাওয়া যায়নি।</td></tr>}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <PayrollPanel employees={employees} accounts={accounts} payrolls={payrolls} period={period} setPeriod={setPeriod}
              reload={loadPayroll} run={run} setDialog={setDialog} canManage={canManage} />
          )}
        </div>
      </Paper>

      <Dialog open={!!view} onClose={() => setView(null)} fullWidth maxWidth="sm">
        {view && (
          <>
            <DialogTitle>কর্মচারীর বিস্তারিত তথ্য</DialogTitle>
            <DialogContent dividers>
              <div className="flex items-center gap-4 mb-4">
                <Avatar src={view.photo_url || ''} sx={{ width: 80, height: 80 }}>{view.name?.charAt(0)}</Avatar>
                <Chip color={view.is_active !== false ? 'success' : 'default'} label={view.is_active !== false ? 'সক্রিয়' : 'নিষ্ক্রিয়'} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[...EMP_FIELDS, ['work_status', 'কাজের অবস্থা']].map(([k, label]) => (
                  <div key={k} className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-xs text-slate-500">{label}</div>
                    <div className="font-medium break-words">{k === 'base_salary' ? taka(view[k]) : String(view[k] || '-')}</div>
                  </div>
                ))}
              </div>
            </DialogContent>
            <DialogActions><Button onClick={() => setView(null)}>বন্ধ করুন</Button></DialogActions>
          </>
        )}
      </Dialog>

      <Dialog open={!!dialog} onClose={() => !busy && setDialog(null)} fullWidth maxWidth={dialog?.type === 'employee' ? 'sm' : 'xs'}>
        {dialog && (
          <form onSubmit={submit}>
            <DialogTitle>{titles[dialog.type]}</DialogTitle>
            <DialogContent>
              <div className={`grid gap-4 pt-2 ${dialog.type === 'employee' ? 'sm:grid-cols-2' : ''}`}>
                {dialog.type === 'employee' && EMP_FIELDS.map((f) => input(...f))}
                {dialog.type === 'generate' && (
                  <>
                    <p>{MONTHS[period.salary_month - 1]} {period.salary_year}</p>
                    <TextField select size="small" label="কার জন্য" value={dialog.data.employee_id}
                      onChange={(e) => setField('employee_id', e.target.value)}
                      SelectProps={{ displayEmpty: true }} InputLabelProps={{ shrink: true }}>
                      <MenuItem value="">সকল সক্রিয় কর্মচারী</MenuItem>
                      {active.map((e) => <MenuItem key={e.id} value={e.id}>{e.name}</MenuItem>)}
                    </TextField>
                    {input('allowances', 'ভাতা (৳)', 'number')}
                    {input('deductions', 'কর্তন (৳)', 'number')}
                  </>
                )}
                {dialog.type === 'pay' && (
                  <>
                    <p>{dialog.data.name}: <strong>{taka(dialog.data.amount)}</strong></p>
                    <TextField select required size="small" label="পরিশোধ অ্যাকাউন্ট" value={dialog.data.account} onChange={(e) => setField('account', e.target.value)}>
                      {accounts.map((a) => <MenuItem key={a.id} value={a.id}>{a.name}</MenuItem>)}
                    </TextField>
                    {input('date', 'পরিশোধের তারিখ', 'date', true)}
                  </>
                )}
                {dialog.type === 'toggle' && <p>{dialog.data.name}-কে {dialog.data.activate ? 'আবার সক্রিয়' : 'নিষ্ক্রিয়'} করতে চান?</p>}
              </div>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setDialog(null)} disabled={busy}>বাতিল</Button>
              <Button type="submit" variant="contained" disabled={busy}>নিশ্চিত করুন</Button>
            </DialogActions>
          </form>
        )}
      </Dialog>
    </div>
  );
}

// Shows the error on screen instead of a blank page.
class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    return this.state.error
      ? <Alert severity="error">পেজে সমস্যা হয়েছে: {String(this.state.error.message)}</Alert>
      : this.props.children;
  }
}

export default function HrPayrollPage() {
  return <ErrorBoundary><HrPayroll /></ErrorBoundary>;
}