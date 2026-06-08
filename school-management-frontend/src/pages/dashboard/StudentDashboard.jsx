import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, GraduationCap, DollarSign, ArrowRight } from 'lucide-react';
import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend,
  LineChart, Line, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import { useAuth } from '../../hooks/useAuth';
import { getMySummary } from '../../api/attendance.api';
import { getMyReportCard } from '../../api/marks.api';
import ChartCard, { useChartTheme, CHART_COLORS } from '../../components/charts/ChartCard';

const iso = (d) => d.toISOString().slice(0, 10);

export default function StudentDashboard() {
  const { user } = useAuth();
  const [summary, setSummary]       = useState(null);
  const [reportCard, setReportCard] = useState(null);
  const ct = useChartTheme();

  useEffect(() => {
    const end = new Date();
    const start = new Date();
    start.setFullYear(start.getFullYear() - 1);
    getMySummary(iso(start), iso(end)).then((r) => setSummary(r.data)).catch(() => {});
    getMyReportCard().then((r) => setReportCard(r.data)).catch(() => {});
  }, []);

  const attendanceData = useMemo(() => {
    if (!summary) return [];
    return [
      { name: 'Present',  value: summary.presentDays },
      { name: 'Absent',   value: summary.absentDays },
      { name: 'Late',     value: summary.lateDays },
      { name: 'Half Day', value: summary.halfDayDays },
    ].filter((d) => d.value > 0);
  }, [summary]);

  const resultsTrend = useMemo(() => {
    if (!reportCard?.examResults) return [];
    return reportCard.examResults.map((e) => ({
      name: e.examName,
      percentage: e.percentage,
    }));
  }, [reportCard]);

  const links = [
    { label: 'My Attendance', desc: 'History and summary',     to: '/my-attendance', icon: ClipboardList, color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300' },
    { label: 'My Results',    desc: 'Marks and report card',   to: '/my-results',    icon: GraduationCap, color: 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300' },
    { label: 'My Fees',       desc: 'Fee status and payments', to: '/my-fees',       icon: DollarSign,    color: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Welcome back, {user?.username}</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Here's a snapshot of your academic progress.</p>
      </div>

      {/* Highlight stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5">
          <p className="text-sm text-gray-500 dark:text-gray-400">Attendance</p>
          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
            {summary ? `${summary.attendancePercentage}%` : '—'}
          </p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-gray-500 dark:text-gray-400">Days Present</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">
            {summary ? `${summary.presentDays}/${summary.totalDays}` : '—'}
          </p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-gray-500 dark:text-gray-400">Latest Result</p>
          <p className="text-2xl font-bold text-primary-600 dark:text-primary-400 mt-1">
            {resultsTrend.length ? `${resultsTrend[resultsTrend.length - 1].percentage}%` : '—'}
          </p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-gray-500 dark:text-gray-400">Exams Taken</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">{resultsTrend.length || '—'}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="Attendance Breakdown" subtitle="Last 12 months">
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={attendanceData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={3}>
                {attendanceData.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} stroke="none" />
                ))}
              </Pie>
              <Tooltip {...ct.tooltip} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 12, color: ct.axis }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Results Trend" subtitle="Overall percentage per exam">
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={resultsTrend} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={ct.grid} vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: ct.axis }} tickLine={false} axisLine={{ stroke: ct.grid }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: ct.axis }} tickLine={false} axisLine={false} />
              <Tooltip {...ct.tooltip} />
              <Line type="monotone" dataKey="percentage" stroke={CHART_COLORS[0]} strokeWidth={3}
                dot={{ r: 4, fill: CHART_COLORS[0] }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Quick links */}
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
