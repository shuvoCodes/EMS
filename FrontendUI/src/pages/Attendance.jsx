import { useEffect, useState } from 'react'
import { attendanceApi } from '../api/attendance'
import PageHeader from '../components/PageHeader'
import DataTable from '../components/DataTable'
import Loading from '../components/Loading'

export default function Attendance() {
  const [data, setData] = useState({ summary: [], leaves: [] })
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    Promise.all([attendanceApi.summary(), attendanceApi.leaves()])
      .then(([summary, leaves]) => setData({ summary, leaves }))
      .finally(() => setLoading(false))
  }, [])
  return (
    <>
      <PageHeader eyebrow="Attendance" title="Attendance & Leave" description="Student attendance summary and leave requests." />
      <div className="two-column">
        <section className="panel"><div className="panel-title"><div><span>Students</span><h2>Attendance Summary</h2></div></div>{loading ? <Loading /> : <DataTable columns={[{ key: 'student_id', label: 'Student ID' }, { key: 'present', label: 'Present' }, { key: 'absent', label: 'Absent' }, { key: 'late', label: 'Late' }]} rows={Array.isArray(data.summary) ? data.summary : []} />}</section>
        <section className="panel"><div className="panel-title"><div><span>Leave</span><h2>Leave Requests</h2></div></div>{loading ? <Loading /> : <DataTable columns={[{ key: 'leave_type', label: 'Type' }, { key: 'start_date', label: 'Start' }, { key: 'end_date', label: 'End' }, { key: 'status', label: 'Status' }]} rows={data.leaves} />}</section>
      </div>
    </>
  )
}
