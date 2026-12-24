import { useEffect, useState } from 'react'
import { hrApi } from '../api/hr'
import PageHeader from '../components/PageHeader'
import DataTable from '../components/DataTable'
import Loading from '../components/Loading'

export default function Employees() {
  const [data, setData] = useState({ employees: [], payroll: [] })
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    Promise.all([hrApi.employees(), hrApi.payroll()])
      .then(([employees, payroll]) => setData({ employees, payroll }))
      .finally(() => setLoading(false))
  }, [])
  return (
    <>
      <PageHeader eyebrow="Human Resources" title="Employees & Payroll" description="Staff directory and payroll records." />
      <div className="two-column">
        <section className="panel"><div className="panel-title"><div><span>Staff</span><h2>Employees</h2></div></div>{loading ? <Loading /> : <DataTable columns={[{ key: 'employee_code', label: 'Code' }, { key: 'name', label: 'Name' }, { key: 'designation', label: 'Designation' }, { key: 'department', label: 'Department' }]} rows={data.employees} />}</section>
        <section className="panel"><div className="panel-title"><div><span>Payroll</span><h2>Pay Records</h2></div></div>{loading ? <Loading /> : <DataTable columns={[{ key: 'employee_id', label: 'Employee' }, { key: 'pay_month', label: 'Month' }, { key: 'net_pay', label: 'Net Pay' }, { key: 'status', label: 'Status' }]} rows={data.payroll} />}</section>
      </div>
    </>
  )
}
