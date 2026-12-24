import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { studentsApi } from '../api/students'
import { academicApi } from '../api/academic'
import { feesApi } from '../api/fees'
import StatCard from '../components/StatCard'
import Loading from '../components/Loading'

export default function AdminDashboard() {
  const [data, setData] = useState({ students: [], classes: [], bills: [] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([studentsApi.list(), academicApi.classes(), feesApi.bills()])
      .then(([students, classes, bills]) => setData({ students, classes, bills }))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Loading label="Preparing dashboard..." />
  const pending = data.bills.filter((bill) => bill.status !== 'paid').length
  return (
    <>
      <div className="stats-grid">
        <StatCard icon="♟" label="Total Students" value={data.students.length} tone="green" detail="Active directory" />
        <StatCard icon="▦" label="Classes" value={data.classes.length} tone="blue" detail="Academic structure" />
        <StatCard icon="৳" label="Fee Bills" value={data.bills.length} tone="orange" detail={`${pending} pending`} />
        <StatCard icon="✓" label="System Status" value="Live" tone="purple" detail="Backend connected" />
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-title"><div><span>Quick actions</span><h2>Manage your school</h2></div></div>
          <div className="quick-actions">
            <Link to="/admissions"><span>＋</span><strong>New Admission</strong><small>Review applications</small></Link>
            <Link to="/students"><span>♟</span><strong>Student List</strong><small>Search and filter</small></Link>
            <Link to="/exams"><span>✓</span><strong>Exam Result</strong><small>Results and grading</small></Link>
            <Link to="/fees"><span>৳</span><strong>Fee Collection</strong><small>Billing and payment</small></Link>
          </div>
        </section>
        <section className="panel">
          <div className="panel-title"><div><span>Recent activity</span><h2>Latest student records</h2></div></div>
          <div className="mini-list">
            {data.students.slice(0, 5).map((student) => (
              <div key={student.id}><span className="avatar small">{student.name.charAt(0)}</span><div><strong>{student.name}</strong><small>{student.student_code}</small></div><b>{student.is_active ? 'Active' : 'Inactive'}</b></div>
            ))}
          </div>
        </section>
      </div>
    </>
  )
}
