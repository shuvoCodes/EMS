import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const items = [
  ['dashboard', 'Dashboard', '⌂'],
  ['admissions', 'Admissions', '＋'],
  ['students', 'Students', '♟'],
  ['academic', 'Academic', '▦'],
  ['exams', 'Exams & Result', '✓'],
  ['fees', 'Fees & Payment', '৳'],
  ['accounts', 'Accounts', '◎'],
  ['attendance', 'Attendance', '◷'],
  ['employees', 'Employees', '♙'],
  ['notices', 'Notice & SMS', '✉'],
]

export default function Sidebar() {
  const { user } = useAuth()
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark">م</span>
        <div><strong>Markajul Uloom</strong><small>Al Islamia Dhaka</small></div>
      </div>
      <nav>
        {items.map(([path, label, icon]) => (
          <NavLink key={path} to={`/${path}`} className={({ isActive }) => isActive ? 'active' : ''}>
            <span>{icon}</span>{label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-user">
        <div className="avatar">{user?.full_name?.charAt(0) || 'U'}</div>
        <div><strong>{user?.full_name}</strong><small>{user?.role}</small></div>
      </div>
    </aside>
  )
}
