import { useEffect, useState, useMemo } from 'react';
import { getMyAttendance } from '../../api/attendance.api';
import { attendanceBadge, formatDate } from '../../utils/helpers';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
];

function StatCard({ label, value, sub, color }) {
  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5">
      <p className={`text-3xl font-bold ${color}`}>{value}</p>
      <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mt-1">{label}</p>
      {sub && <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{sub}</p>}
    </div>
  );
}

export default function MyAttendancePage() {
  const [allRecords, setAllRecords] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');

  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear]   = useState(now.getFullYear());

  useEffect(() => {
    getMyAttendance()
      .then((res) => setAllRecords(res.data))
      .catch(() => setError('Failed to load your attendance records'))
      .finally(() => setLoading(false));
  }, []);

  // Filter records by selected month/year
  const monthRecords = useMemo(() => allRecords.filter((r) => {
    const d = new Date(r.date);
    return d.getFullYear() === selectedYear && d.getMonth() + 1 === selectedMonth;
  }), [allRecords, selectedMonth, selectedYear]);

  // Sort by date descending
  const sortedRecords = useMemo(() =>
    [...monthRecords].sort((a, b) => new Date(b.date) - new Date(a.date)),
    [monthRecords]
  );

  const stats = useMemo(() => {
    const total   = monthRecords.length;
    const present = monthRecords.filter((r) => r.status === 'PRESENT').length;
    const late    = monthRecords.filter((r) => r.status === 'LATE').length;
    const absent  = monthRecords.filter((r) => r.status === 'ABSENT').length;
    const halfDay = monthRecords.filter((r) => r.status === 'HALF_DAY').length;
    const pct     = total > 0 ? Math.round(((present + late) / total) * 100) : 0;
    return { total, present, late, absent, halfDay, pct };
  }, [monthRecords]);

  const years = useMemo(() => {
    const yr = new Date().getFullYear();
    return [yr - 1, yr];
  }, []);

  if (loading) return <LoadingSpinner className="h-64" />;

  if (error) return (
    <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3">
      <p className="text-sm text-red-600">{error}</p>
    </div>
  );

  return (
    <div className="max-w-3xl">
      {/* Month selector */}
      <div className="flex gap-3 mb-6">
        <select
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(Number(e.target.value))}
          className="px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-900
            outline-none focus:border-primary-500"
        >
          {MONTHS.map((m, i) => (
            <option key={i} value={i + 1}>{m}</option>
          ))}
        </select>
        <select
          value={selectedYear}
          onChange={(e) => setSelectedYear(Number(e.target.value))}
          className="px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-900
            outline-none focus:border-primary-500"
        >
          {years.map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <StatCard
          label="Attendance"
          value={`${stats.pct}%`}
          sub={stats.total > 0 ? `${stats.present + stats.late} of ${stats.total} days` : 'No data'}
          color={stats.pct >= 75 ? 'text-green-600' : stats.pct >= 50 ? 'text-yellow-600' : 'text-red-600'}
        />
        <StatCard label="Present"  value={stats.present}  color="text-green-600" />
        <StatCard label="Absent"   value={stats.absent}   color="text-red-500"   />
        <StatCard label="Late"     value={stats.late}      color="text-yellow-600" />
      </div>

      {/* Warning if below 75% */}
      {stats.total > 0 && stats.pct < 75 && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg px-4 py-3 mb-5">
          <p className="text-sm text-orange-700 font-medium">
            ⚠ Your attendance is {stats.pct}% — below the 75% minimum requirement.
          </p>
        </div>
      )}

      {/* Records table */}
      {sortedRecords.length === 0 ? (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-10 text-center">
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            No attendance records for {MONTHS[selectedMonth - 1]} {selectedYear}.
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">
          <div className="px-5 py-3 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {MONTHS[selectedMonth - 1]} {selectedYear} · {sortedRecords.length} records
            </p>
          </div>
          <div className="overflow-x-auto"><table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-800">
                {['Date', 'Day', 'Status', 'Section'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold
                    text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {sortedRecords.map((r) => {
                const d = new Date(r.date);
                const isWeekend = d.getDay() === 0 || d.getDay() === 6;
                return (
                  <tr key={r.id} className={`transition-colors ${
                    isWeekend ? 'bg-gray-50/50' : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}>
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">
                      {formatDate(r.date)}
                    </td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400 text-xs">
                      {d.toLocaleDateString('en-IN', { weekday: 'short' })}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-semibold
                        ${attendanceBadge(r.status)}`}>
                        {r.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{r.sectionName}</td>
                  </tr>
                );
              })}
            </tbody>
          </table></div>
        </div>
      )}
    </div>
  );
}