import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, BarChart2, Users, ArrowRight } from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts';
import { useAuth } from '../../hooks/useAuth';
import { getAllStudents } from '../../api/students.api';
import { getAllSections } from '../../api/academic.api';
import ChartCard, { useChartTheme, CHART_COLORS } from '../../components/charts/ChartCard';

export default function TeacherDashboard() {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [sections, setSections] = useState([]);
  const ct = useChartTheme();

  useEffect(() => {
    getAllStudents().then((r) => setStudents(r.data)).catch(() => {});
    getAllSections().then((r) => setSections(r.data)).catch(() => {});
  }, []);

  const perSection = useMemo(
    () => sections.map((s) => ({
      name: `${s.schoolClassName} ${s.name}`.replace('Grade ', 'G'),
      students: Number(s.studentCount),
    })),
    [sections]
  );

  const links = [
    { label: 'Mark Attendance', desc: 'Record attendance for your sections', to: '/attendance/mark', icon: CalendarCheck, color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300' },
    { label: 'View Students',   desc: 'Browse students in your sections',     to: '/students',        icon: Users,         color: 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300' },
    { label: 'Exams & Marks',   desc: 'Create exams and enter marks',         to: '/exams',           icon: BarChart2,     color: 'bg-purple-50 text-purple-600 dark:bg-purple-500/15 dark:text-purple-300' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Welcome back, {user?.username}</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Here's what's happening across your classes.</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="card p-5">
          <p className="text-sm text-gray-500 dark:text-gray-400">Total Students</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">{students.length || '—'}</p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-gray-500 dark:text-gray-400">Sections</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">{sections.length || '—'}</p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-gray-500 dark:text-gray-400">Active</p>
          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
            {students.filter((s) => s.active).length || '—'}
          </p>
        </div>
      </div>

      <ChartCard title="Students per Section" subtitle="Enrollment across sections">
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={perSection} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={ct.grid} vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 12, fill: ct.axis }} tickLine={false} axisLine={{ stroke: ct.grid }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: ct.axis }} tickLine={false} axisLine={false} />
            <Tooltip {...ct.tooltip} />
            <Bar dataKey="students" radius={[6, 6, 0, 0]} fill={CHART_COLORS[0]} maxBarSize={48} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {links.map(({ label, desc, to, icon: Icon, color }) => (
          <Link key={to} to={to} className="card p-5 hover:shadow-lg transition-shadow group">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <p className="font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-1">
              {label}
              <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition-all" />
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
