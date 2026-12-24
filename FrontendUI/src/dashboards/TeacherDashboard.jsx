import { Link } from 'react-router-dom'
import StatCard from '../components/StatCard'

export default function TeacherDashboard() {
  return (
    <>
      <div className="stats-grid">
        <StatCard icon="✓" label="Exam Modules" value="Ready" tone="green" detail="Enter and review marks" />
        <StatCard icon="◷" label="Attendance" value="Today" tone="blue" detail="Mark student attendance" />
        <StatCard icon="▦" label="Class Routine" value="View" tone="orange" detail="Your schedule" />
        <StatCard icon="✉" label="Notice Board" value="Live" tone="purple" detail="Latest announcements" />
      </div>
      <section className="panel">
        <div className="panel-title"><div><span>Teacher workspace</span><h2>Daily tools</h2></div></div>
        <div className="quick-actions">
          <Link to="/attendance"><span>◷</span><strong>Attendance</strong><small>Daily student attendance</small></Link>
          <Link to="/exams"><span>✓</span><strong>Marks Entry</strong><small>Manage exam marks</small></Link>
          <Link to="/academic"><span>▦</span><strong>Routine</strong><small>Class schedule</small></Link>
          <Link to="/notices"><span>✉</span><strong>Notices</strong><small>School announcements</small></Link>
        </div>
      </section>
    </>
  )
}
