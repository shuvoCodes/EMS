import { useEffect, useState } from 'react'
import { feesApi } from '../api/fees'
import PageHeader from '../components/PageHeader'
import DataTable from '../components/DataTable'
import Loading from '../components/Loading'

export default function Fees() {
  const [data, setData] = useState({ heads: [], bills: [] })
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    Promise.all([feesApi.heads(), feesApi.bills()])
      .then(([heads, bills]) => setData({ heads, bills }))
      .finally(() => setLoading(false))
  }, [])
  const columns = [
    { key: 'student_id', label: 'Student ID' },
    { key: 'billing_label', label: 'Billing' },
    { key: 'fee_amount', label: 'Fee' },
    { key: 'paid_amount', label: 'Paid' },
    { key: 'due_amount', label: 'Due' },
    { key: 'status', label: 'Status', render: (value) => <span className={`status ${value === 'paid' ? 'approved' : 'pending'}`}>{value}</span> },
  ]
  return (
    <>
      <PageHeader eyebrow="Fees & Payments" title="Fee Collection" description="Monitor fee heads and student billing status." />
      <div className="summary-cards"><article><span>Fee Heads</span><strong>{data.heads.length}</strong></article><article><span>Total Bills</span><strong>{data.bills.length}</strong></article><article><span>Pending</span><strong>{data.bills.filter((bill) => bill.status !== 'paid').length}</strong></article></div>
      <section className="panel"><div className="panel-title"><div><span>Billing</span><h2>Student Fee Bills</h2></div></div>{loading ? <Loading /> : <DataTable columns={columns} rows={data.bills} empty="No fee bills found." />}</section>
    </>
  )
}
