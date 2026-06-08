import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Layers, DollarSign, Briefcase, ArrowRight } from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { getAllStudents } from '../../api/students.api';
import { getAllSections, getCurrentYear } from '../../api/academic.api';
import { getTeachers } from '../../api/teachers.api';
import ChartCard, { useChartTheme, CHART_COLORS } from '../../components/charts/ChartCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function AdminDashboard() {
  const [students, setStudents] = useState([]);
  const [sections, setSections] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [year, setYear]         = useState(null);
  const [loading, setLoading]   = useState(true);
  const ct = useChartTheme();

  useEffect(() => {
    Promise.all([getAllStudents(), getAllSections(), getCurrentYear(), getTeachers()])
      .then(([studRes, secRes, yearRes, tchRes]) => {
        setStudents(studRes.data);
        setSections(secRes.data);
        setYear(yearRes.data);
        setTeachers(tchRes.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const perSection = useMemo(
    () => sections.map((s) => ({
      name: `${s.schoolClassName} ${s.name}`.replace('Grade ', 'G'),
      students: Number(s.studentCount),
    })),
    [sections]
  );

  const genderData = useMemo(() => {
    const counts = { Male: 0, Female: 0, Other: 0 };
    students.forEach((s) => {
      if (s.gender === 'MALE') counts.Male++;
      else if (s.gender === 'FEMALE') counts.Female++;
      else counts.Other++;
    });
    return Object.entries(counts)
      .filter(([, v]) => v > 0)
      .map(([name, value]) => ({ name, value }));
  }, [students]);

  const cards = [
    { label: 'Total Students', value: students.length, icon: Users,     to: '/students',          color: 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300' },
    { label: 'Teachers',       value: teachers.length, icon: Briefcase, to: '/teachers',          color: 'bg-purple-50 text-purple-600 dark:bg-purple-500/15 dark:text-purple-300' },
    { label: 'Sections',       value: sections.length, icon: Layers,    to: '/academic/sections', color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300' },
    { label: 'Fees',           value: 'Manage',        icon: DollarSign, to: '/fees/payments',    color: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300' },
  ];

  if (loading) return <LoadingSpinner className="h-64" />;

  return (
    <div className="space-y-6">
      {year && (
        <div className="inline-flex items-center gap-2 bg-primary-50 dark:bg-primary-600/10 border border-primary-100 dark:border-primary-600/20 rounded-xl px-4 py-2">
          <span className="text-sm text-primary-700 dark:text-primary-300">
            Current Academic Year: <strong>{year.name}</strong>
          </span>
        </div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(({ label, value, icon: Icon, to, color }) => (
          <Link key={to} to={to} className="card p-5 hover:shadow-lg transition-shadow group">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{value}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5 flex items-center gap-1">
              {label}
              <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition-all" />
            </p>
          </Link>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <ChartCard title="Students per Section" subtitle="Enrollment across sections" className="lg:col-span-2">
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

        <ChartCard title="Gender Distribution" subtitle="All enrolled students">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={genderData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3}>
                {genderData.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} stroke="none" />
                ))}
              </Pie>
              <Tooltip {...ct.tooltip} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 12, color: ct.axis }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Quick actions */}
      <div className="card p-6">
        <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          {[
            { label: 'Enroll Student',  to: '/students/enroll' },
            { label: 'Add Teacher',     to: '/teachers' },
            { label: 'Mark Attendance', to: '/attendance/mark' },
            { label: 'Record Payment',  to: '/fees/payments' },
          ].map(({ label, to }) => (
            <Link key={to} to={to}
              className="px-4 py-2 bg-primary-50 text-primary-700 dark:bg-primary-600/15 dark:text-primary-300 rounded-xl text-sm font-medium hover:bg-primary-100 dark:hover:bg-primary-600/25 transition-colors">
              {label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
