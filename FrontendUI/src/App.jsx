import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Admissions from './pages/Admissions'
import Students from './pages/Students'
import Academic from './pages/Academic'
import Exams from './pages/Exams'
import Fees from './pages/Fees'
import Accounts from './pages/Accounts'
import Attendance from './pages/Attendance'
import Employees from './pages/Employees'
import Notices from './pages/Notices'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/admissions" element={<Admissions />} />
          <Route path="/students" element={<Students />} />
          <Route path="/academic" element={<Academic />} />
          <Route path="/exams" element={<Exams />} />
          <Route path="/fees" element={<Fees />} />
          <Route path="/accounts" element={<Accounts />} />
          <Route path="/attendance" element={<Attendance />} />
          <Route path="/employees" element={<Employees />} />
          <Route path="/notices" element={<Notices />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
