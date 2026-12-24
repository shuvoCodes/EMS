import { useAuth } from '../context/AuthContext'

export default function Topbar() {
  const { user, logout } = useAuth()
  return (
    <header className="topbar">
      <div>
        <strong>Markajul Uloom Al Islamia Dhaka</strong>
        <span>Management System</span>
      </div>
      <div className="topbar-actions">
        <button className="icon-button" aria-label="Notifications">♢<span className="notification-dot" /></button>
        <span className="role-pill">{user?.role}</span>
        <button className="logout-button" onClick={logout}>Sign out</button>
      </div>
    </header>
  )
}
