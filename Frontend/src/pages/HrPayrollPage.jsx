import { useEffect, useState } from 'react';
import { Button, Chip, MenuItem, Paper, Tab, Tabs, TextField } from '@mui/material';
import { FaIdCard, FaMoneyCheckAlt, FaPlus, FaUserTie } from 'react-icons/fa';
import { api, openAuthenticatedBlob } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function HrPayrollPage() {
  const { hasRole } = useAuth();
  const { showToast } = useToast();
  const [tab, setTab] = useState(0);
  const [employees, setEmployees] = useState([]);
  const [payrolls, setPayrolls] = useState([]);
  const [accounts, setAccounts] = useState([]);

  const [empForm, setEmpForm] = useState({ name: '', designation: 'Assistant Teacher', mobile: '', blood_group: 'O+', base_salary: 25000 });
  const [payGen, setPayGen] = useState({ salary_year: 2026, salary_month: 12, allowances: 1500, deductions: 0 });
  const [selectedAcct, setSelectedAcct] = useState('');

  const loadAll = async () => {
    const empRes = await api.get('/api/v1/hr/employees');
    setEmployees(empRes.data);
    if (hasRole('admin', 'principal', 'accountant')) {
      const [payRes, acctRes] = await Promise.all([
        api.get('/api/v1/hr/payroll'),
        api.get('/api/v1/accounts/ledger-accounts'),
      ]);
      setPayrolls(payRes.data);
      setAccounts(acctRes.data);
      if (acctRes.data[0]) setSelectedAcct(acctRes.data[0].id);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const addEmployee = async (e) => {
    e.preventDefault();
    await api.post('/api/v1/hr/employees', empForm);
    showToast('নতুন কর্মচারী/শিক্ষক যোগ হয়েছে।');
    setEmpForm({ name: '', designation: 'Assistant Teacher', mobile: '', blood_group: 'O+', base_salary: 25000 });
    loadAll();
  };

  const generatePayroll = async (e) => {
    e.preventDefault();
    await api.post('/api/v1/hr/payroll/generate', payGen);
    showToast('মাসিক পেরোল শিট তৈরি হয়েছে।');
    loadAll();
  };

  const paySalary = async (payrollId) => {
    await api.post(`/api/v1/hr/payroll/${payrollId}/pay`, { ledger_account_id: Number(selectedAcct) });
    showToast('বেতন পরিশোধ সম্পন্ন ও ডে বুকে খরচ এন্ট্রি হয়েছে।');
    loadAll();
  };

  const empMap = Object.fromEntries(employees.map((e) => [e.id, e]));

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
        <FaUserTie className="text-teal-700" /> এমপ্লয়ী ও পেরোল ম্যানেজমেন্ট
      </h2>

      <Paper className="rounded-2xl border border-slate-200 overflow-hidden">
        <Tabs value={tab} onChange={(_, v) => setTab(v)}>
          <Tab label="কর্মচারী ও শিক্ষক তালিকা" />
          <Tab label="পেরোল ও বেতন প্রদান" />
        </Tabs>

        <div className="p-5">
          {tab === 0 && (
            <div className="space-y-5">
              {hasRole('admin', 'principal') && (
                <form onSubmit={addEmployee} className="grid grid-cols-1 md:grid-cols-6 gap-2 items-center">
                  <TextField size="small" label="নাম" value={empForm.name} onChange={(e) => setEmpForm({ ...empForm, name: e.target.value })} required />
                  <TextField size="small" label="পদবী" value={empForm.designation} onChange={(e) => setEmpForm({ ...empForm, designation: e.target.value })} required />
                  <TextField size="small" label="মোবাইল" value={empForm.mobile} onChange={(e) => setEmpForm({ ...empForm, mobile: e.target.value })} required />
                  <TextField size="small" label="রক্তের গ্রুপ" value={empForm.blood_group} onChange={(e) => setEmpForm({ ...empForm, blood_group: e.target.value })} />
                  <TextField size="small" type="number" label="মূল বেতন" value={empForm.base_salary} onChange={(e) => setEmpForm({ ...empForm, base_salary: Number(e.target.value) })} />
                  <Button type="submit" variant="contained" startIcon={<FaPlus />}>যোগ করুন</Button>
                </form>
              )}

              <div className="overflow-x-auto border rounded-xl">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-100">
                    <tr>
                      <th className="p-3">কোড</th>
                      <th className="p-3">নাম</th>
                      <th className="p-3">পদবী</th>
                      <th className="p-3">মোবাইল</th>
                      <th className="p-3">অবস্থা</th>
                      <th className="p-3">মূল বেতন</th>
                      <th className="p-3">আইডি কার্ড</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {employees.map((e) => (
                      <tr key={e.id}>
                        <td className="p-3 font-semibold text-teal-700">{e.employee_code}</td>
                        <td className="p-3 font-semibold">{e.name}</td>
                        <td className="p-3">{e.designation}</td>
                        <td className="p-3">{e.mobile}</td>
                        <td className="p-3"><Chip size="small" label={e.work_status} color="primary" variant="outlined" /></td>
                        <td className="p-3">৳ {e.base_salary}</td>
                        <td className="p-3">
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<FaIdCard />}
                            onClick={() => openAuthenticatedBlob(`/api/v1/documents/employees/${e.id}/id-card/pdf`, `emp_${e.employee_code}.pdf`)}
                          >
                            ID কার্ড PDF
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 1 && (
            <div className="space-y-5">
              <form onSubmit={generatePayroll} className="grid grid-cols-2 md:grid-cols-6 gap-2 items-center">
                <TextField size="small" type="number" label="বছর" value={payGen.salary_year} onChange={(e) => setPayGen({ ...payGen, salary_year: Number(e.target.value) })} />
                <TextField size="small" type="number" label="মাস (১-১২)" value={payGen.salary_month} onChange={(e) => setPayGen({ ...payGen, salary_month: Number(e.target.value) })} />
                <TextField size="small" type="number" label="ভাতা (৳)" value={payGen.allowances} onChange={(e) => setPayGen({ ...payGen, allowances: Number(e.target.value) })} />
                <TextField size="small" type="number" label="কর্তন (৳)" value={payGen.deductions} onChange={(e) => setPayGen({ ...payGen, deductions: Number(e.target.value) })} />
                <TextField select size="small" label="পরিশোধ অ্যাকাউন্ট" value={selectedAcct} onChange={(e) => setSelectedAcct(e.target.value)}>
                  {accounts.map((a) => <MenuItem key={a.id} value={a.id}>{a.name}</MenuItem>)}
                </TextField>
                <Button type="submit" variant="contained" startIcon={<FaMoneyCheckAlt />}>পেরোল তৈরি</Button>
              </form>

              <div className="overflow-x-auto border rounded-xl">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-100">
                    <tr>
                      <th className="p-3">কর্মচারী</th>
                      <th className="p-3">মাস/বছর</th>
                      <th className="p-3">মূল বেতন</th>
                      <th className="p-3">ভাতা</th>
                      <th className="p-3">নিট বেতন</th>
                      <th className="p-3">অবস্থা</th>
                      <th className="p-3">কার্যক্রম</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {payrolls.map((p) => (
                      <tr key={p.id}>
                        <td className="p-3 font-semibold">{empMap[p.employee_id]?.name || p.employee_id}</td>
                        <td className="p-3">{p.salary_month}/{p.salary_year}</td>
                        <td className="p-3">৳ {p.basic_salary}</td>
                        <td className="p-3">৳ {p.allowances}</td>
                        <td className="p-3 font-bold">৳ {p.net_salary}</td>
                        <td className="p-3">
                          <Chip size="small" label={p.status === 'paid' ? 'পরিশোধিত' : 'খসড়া'} color={p.status === 'paid' ? 'success' : 'warning'} />
                        </td>
                        <td className="p-3">
                          {p.status !== 'paid' ? (
                            <Button size="small" variant="contained" onClick={() => paySalary(p.id)}>
                              বেতন পরিশোধ
                            </Button>
                          ) : (
                            <span className="text-xs text-slate-500">ভাউচার: {p.voucher_ref}</span>
                          )}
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
