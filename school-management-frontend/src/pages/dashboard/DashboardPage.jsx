import { useAuth } from '../../hooks/useAuth';
import AdminDashboard   from './AdminDashboard';
import TeacherDashboard from './TeacherDashboard';
import StudentDashboard from './StudentDashboard';

export default function DashboardPage() {
  const { user } = useAuth();

  if (user?.role === 'ADMIN')   return <AdminDashboard />;
  if (user?.role === 'TEACHER') return <TeacherDashboard />;
  return <StudentDashboard />;
}