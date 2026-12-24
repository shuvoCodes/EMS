import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { studentsApi } from '../api/students'
import PageHeader from '../components/PageHeader'
import DataTable from '../components/DataTable'
import Loading from '../components/Loading'

export default function Admissions() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')

  const load = () => {
    setLoading(true)
    studentsApi.admissions().then(setRows).finally(() => setLoading(false))
  }
  useEffect(load, [])

  const decide = async (id, status) => {
    try {
      await studentsApi.decideAdmission(id, { status, remarks: status === 'approved' ? 'Approved from frontend' : 'Rejected from frontend' })
      toast.success(`Application ${status}`)
      load()
    } catch { /* API client shows backend error */ }
  }

  const filtered = statusFilter ? rows.filter((row) => row.status === statusFilter) : rows
  const columns = [
    { key: 'application_no', label: 'Application' },
    { key: 'student_name', label: 'Student' },
    { key: 'mobile', label: 'Mobile' },
    { key: 'class_id', label: 'Class ID' },
    { key: 'status', label: 'Status', render: (value) => <span className={`status ${value}`}>{value}</span> },
    { key: 'actions', label: 'Actions', render: (_, row) => row.status === 'pending' ? (
      <div className="table-actions"><button onClick={() => decide(row.id, 'approved')}>Approve</button><button className="danger" onClick={() => decide(row.id, 'rejected')}>Reject</button></div>
    ) : 'Processed' },
  ]
  return (
    <>
      <PageHeader eyebrow="Admissions" title="Admission Applications" description="Review pending applications and enroll approved students." />
      <section className="panel">
        <div className="panel-toolbar">
          <div><strong>{rows.length}</strong> applications</div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}><option value="">All statuses</option><option>pending</option><option>approved</option><option>rejected</option></select>
        </div>
        {loading ? <Loading /> : <DataTable columns={columns} rows={filtered} empty="No admission applications found." />}
      </section>
    </>
  )
}
