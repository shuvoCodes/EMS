import { Link } from 'react-router-dom'
import StatCard from '../components/StatCard'

export default function StudentDashboard() {
  return (
    <>
      <div className="stats-grid">
        <StatCard icon="✓" label="My Results" value="View" tone="green" detail="Published exam results" />
        <StatCard icon="◷" label="Attendance" value="Check" tone="blue" detail="Attendance history" />
        <StatCard icon="৳" label="My Fees" value="Status" tone="orange" detail="Payment and bills" />
        <StatCard icon="✉" label="Notice Board" value="Latest" tone="purple" detail="School updates" />
      </div>
      <section className="panel">
        <div className="panel-title"><div><span>Student portal</span><h2>My school</h2></div></div>
        <div className="quick-actions">
          <Link to="/exams"><span>✓</span><strong>Results</strong><small>Published marks</small></Link>
          <Link to="/attendance"><span>◷</span><strong>Attendance</strong><small>My records</small></Link>
          <Link to="/fees"><span>৳</span><strong>Fees</strong><small>Billing status</small></Link>
          <Link to="/notices"><span>✉</span><strong>Notices</strong><small>Latest news</small></Link>
        </div>
      </section>
    </>
  )
}
