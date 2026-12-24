import { useAuth } from '../context/AuthContext'
import AdminDashboard from '../dashboards/AdminDashboard'
import TeacherDashboard from '../dashboards/TeacherDashboard'
import StudentDashboard from '../dashboards/StudentDashboard'
import PageHeader from '../components/PageHeader'

export default function Dashboard() {
  const { user } = useAuth()
  const isTeacher = ['teacher', 'principal'].includes(user?.role)
  const isStudent = ['student', 'guardian'].includes(user?.role)
  const DashboardView = isStudent ? StudentDashboard : isTeacher ? TeacherDashboard : AdminDashboard
  return (
    <>
      <PageHeader eyebrow="Overview" title={`Good day, ${user?.full_name || 'Welcome'}`} description="Here is what is happening across your institution today." />
      <DashboardView />
    </>
  )
}
