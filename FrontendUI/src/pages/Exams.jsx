import { useEffect, useState } from 'react'
import { examsApi } from '../api/exams'
import PageHeader from '../components/PageHeader'
import DataTable from '../components/DataTable'
import Loading from '../components/Loading'

export default function Exams() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  useEffect(() => { examsApi.list().then(setRows).finally(() => setLoading(false)) }, [])
  const columns = [
    { key: 'name', label: 'Exam' },
    { key: 'term_code', label: 'Term' },
    { key: 'start_date', label: 'Start' },
    { key: 'end_date', label: 'End' },
    { key: 'is_published', label: 'Status', render: (value) => <span className={`status ${value ? 'approved' : 'pending'}`}>{value ? 'Published' : 'Draft'}</span> },
  ]
  return (
    <>
      <PageHeader eyebrow="Exams & Results" title="Exams" description="Review exam setup and publication status." />
      <section className="panel"><div className="panel-toolbar"><div><strong>{rows.length}</strong> exams</div></div>{loading ? <Loading /> : <DataTable columns={columns} rows={rows} empty="No exams have been created." />}</section>
    </>
  )
}
