import { useEffect, useState } from 'react'
import { studentsApi } from '../api/students'
import PageHeader from '../components/PageHeader'
import DataTable from '../components/DataTable'
import Loading from '../components/Loading'

export default function Students() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    studentsApi.list().then(setRows).finally(() => setLoading(false))
  }, [])
  const filtered = rows.filter((row) => `${row.name} ${row.student_code}`.toLowerCase().includes(search.toLowerCase()))
  const columns = [
    { key: 'student_code', label: 'Student Code' },
    { key: 'name', label: 'Name' },
    { key: 'class_roll', label: 'Roll' },
    { key: 'mobile', label: 'Mobile' },
    { key: 'class_id', label: 'Class ID' },
    { key: 'is_active', label: 'Status', render: (value) => <span className={`status ${value ? 'approved' : 'rejected'}`}>{value ? 'Active' : 'Inactive'}</span> },
  ]
  return (
    <>
      <PageHeader eyebrow="Student Directory" title="Students" description="Search the institution's enrolled student records." />
      <section className="panel">
        <div className="panel-toolbar"><div><strong>{filtered.length}</strong> students</div><input className="search-input" placeholder="Search name or code..." value={search} onChange={(e) => setSearch(e.target.value)} /></div>
        {loading ? <Loading /> : <DataTable columns={columns} rows={filtered} empty="No students found." />}
      </section>
    </>
  )
}
