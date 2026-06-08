import { useEffect, useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { getAllSections } from '../../api/academic.api';
import { getSectionAttendance, getSectionSummary } from '../../api/attendance.api';
import { attendanceBadge } from '../../utils/helpers';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const today = new Date().toISOString().split('T')[0];
const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
];

// Percentage colour thresholds
function PctBadge({ pct }) {
  const color = pct >= 75 ? 'text-green-600' : pct >= 50 ? 'text-yellow-600' : 'text-red-600';
  return (
    <div className="flex items-center gap-1.5">
      <span className={`font-semibold text-sm ${color}`}>{pct}%</span>
      {pct < 75 && (
        <span className="text-xs text-red-400">⚠</span>
      )}
    </div>
  );
}

export default function ViewAttendancePage() {
  const [tab, setTab]           = useState('daily');
  const [sections, setSections] = useState([]);

  // Daily view state
  const [dailySection, setDailySection] = useState('');
  const [dailyDate, setDailyDate]       = useState(today);
  const [dailyRecords, setDailyRecords] = useState([]);
  const [dailyLoading, setDailyLoading] = useState(false);
  const [dailyError, setDailyError]     = useState('');
  const [dailySearch, setDailySearch]   = useState('');

  // Summary view state
  const [summSection, setSummSection] = useState('');
  const [summMonth, setSummMonth]     = useState(new Date().getMonth() + 1); // 1-12
  const [summYear, setSummYear]       = useState(new Date().getFullYear());
  const [summData, setSummData]       = useState([]);
  const [summLoading, setSummLoading] = useState(false);
  const [summError, setSummError]     = useState('');

  useEffect(() => {
    getAllSections()
      .then((res) => setSections(res.data))
      .catch(() => {});
  }, []);

  // ── Daily load ─────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!dailySection || !dailyDate) { setDailyRecords([]); return; }
    setDailyLoading(true);
    setDailyError('');
    getSectionAttendance(dailySection, dailyDate)
      .then((res) => setDailyRecords(res.data))
      .catch(() => setDailyError('Failed to load attendance'))
      .finally(() => setDailyLoading(false));
  }, [dailySection, dailyDate]);

  const filteredDaily = useMemo(() => {
    if (!dailySearch) return dailyRecords;
    const q = dailySearch.toLowerCase();
    return dailyRecords.filter(
      (r) => r.studentName.toLowerCase().includes(q) || r.studentCode.toLowerCase().includes(q)
    );
  }, [dailyRecords, dailySearch]);

  // ── Summary load ───────────────────────────────────────────────────────────
  const loadSummary = () => {
    if (!summSection) return;
    const startDate = `${summYear}-${String(summMonth).padStart(2, '0')}-01`;
    const endDate   = new Date(summYear, summMonth, 0).toISOString().split('T')[0];
    setSummLoading(true);
    setSummError('');
    getSectionSummary(summSection, startDate, endDate)
      .then((res) => setSummData(res.data))
      .catch(() => setSummError('Failed to load summary'))
      .finally(() => setSummLoading(false));
  };

  // Available years for the picker
  const years = useMemo(() => {
    const yr = new Date().getFullYear();
    return [yr - 1, yr, yr + 1];
  }, []);

  return (
    <div>
      {/* Tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-800 mb-6">
        {[
          { id: 'daily',   label: 'Daily View' },
          { id: 'summary', label: 'Monthly Summary' },
        ].map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
              tab === id
                ? 'border-primary-600 text-primary-700'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ── Daily View ──────────────────────────────────────────────────── */}
      {tab === 'daily' && (
        <div>
          {/* Controls */}
          <div className="flex flex-wrap gap-3 mb-5">
            <select
              value={dailySection}
              onChange={(e) => setDailySection(e.target.value)}
              className="flex-1 min-w-48 px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-sm
                bg-white dark:bg-gray-900 outline-none focus:border-primary-500"
            >
              <option value="">Select section</option>
              {sections.map((sec) => (
                <option key={sec.id} value={sec.id}>
                  {sec.schoolClassName} – {sec.name} ({sec.academicYearName})
                </option>
              ))}
            </select>
            <input
              type="date"
              value={dailyDate}
              max={today}
              onChange={(e) => setDailyDate(e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-sm outline-none
                focus:border-primary-500"
            />
            {dailyRecords.length > 0 && (
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                <input
                  type="text"
                  placeholder="Search student..."
                  value={dailySearch}
                  onChange={(e) => setDailySearch(e.target.value)}
                  className="pl-9 pr-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-sm outline-none
                    focus:border-primary-500 w-52"
                />
              </div>
            )}
          </div>

          {dailyLoading && <LoadingSpinner className="h-32" />}
          {dailyError && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3">
              <p className="text-sm text-red-600">{dailyError}</p>
            </div>
          )}

          {!dailyLoading && dailySection && dailyRecords.length === 0 && !dailyError && (
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-10 text-center">
              <p className="text-gray-500 dark:text-gray-400 text-sm">No attendance recorded for this date.</p>
            </div>
          )}

          {!dailyLoading && filteredDaily.length > 0 && (
            <>
              {/* Stats bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                {[
                  { label: 'Present',  count: filteredDaily.filter((r) => r.status === 'PRESENT').length,  color: 'bg-green-50 text-green-700 border-green-200' },
                  { label: 'Absent',   count: filteredDaily.filter((r) => r.status === 'ABSENT').length,   color: 'bg-red-50 text-red-700 border-red-200' },
                  { label: 'Late',     count: filteredDaily.filter((r) => r.status === 'LATE').length,     color: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
                  { label: 'Half Day', count: filteredDaily.filter((r) => r.status === 'HALF_DAY').length, color: 'bg-orange-50 text-orange-700 border-orange-200' },
                ].map(({ label, count, color }) => (
                  <div key={label} className={`border rounded-xl px-4 py-3 ${color}`}>
                    <p className="text-2xl font-bold">{count}</p>
                    <p className="text-xs font-medium mt-0.5">{label}</p>
                  </div>
                ))}
              </div>

              <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">
                <div className="overflow-x-auto"><table className="w-full text-sm min-w-[640px]">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
                      {['Student Code', 'Name', 'Status', 'Marked By'].map((h) => (
                        <th key={h} className="text-left px-4 py-3 text-xs font-semibold
                          text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {filteredDaily.map((r) => (
                      <tr key={r.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                        <td className="px-4 py-3 font-mono text-xs text-gray-500 dark:text-gray-400">{r.studentCode}</td>
                        <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">{r.studentName}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2.5 py-1 rounded-full font-semibold
                            ${attendanceBadge(r.status)}`}>
                            {r.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-500 dark:text-gray-400 text-xs">{r.markedBy ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table></div>
              </div>
            </>
          )}

          {!dailySection && (
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-10 text-center">
              <p className="text-gray-500 dark:text-gray-400 text-sm">Select a section and date to view attendance.</p>
            </div>
          )}
        </div>
      )}

      {/* ── Monthly Summary ──────────────────────────────────────────────── */}
      {tab === 'summary' && (
        <div>
          {/* Controls */}
          <div className="flex flex-wrap gap-3 mb-5">
            <select
              value={summSection}
              onChange={(e) => setSummSection(e.target.value)}
              className="flex-1 min-w-48 px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-sm
                bg-white dark:bg-gray-900 outline-none focus:border-primary-500"
            >
              <option value="">Select section</option>
              {sections.map((sec) => (
                <option key={sec.id} value={sec.id}>
                  {sec.schoolClassName} – {sec.name} ({sec.academicYearName})
                </option>
              ))}
            </select>
            <select
              value={summMonth}
              onChange={(e) => setSummMonth(Number(e.target.value))}
              className="px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-900
                outline-none focus:border-primary-500"
            >
              {MONTHS.map((m, i) => (
                <option key={i} value={i + 1}>{m}</option>
              ))}
            </select>
            <select
              value={summYear}
              onChange={(e) => setSummYear(Number(e.target.value))}
              className="px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-900
                outline-none focus:border-primary-500"
            >
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
            <button
              onClick={loadSummary}
              disabled={!summSection || summLoading}
              className="px-5 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg
                hover:bg-primary-700 disabled:opacity-60 transition-colors"
            >
              {summLoading ? 'Loading...' : 'Load Summary'}
            </button>
          </div>

          {summError && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 mb-4">
              <p className="text-sm text-red-600">{summError}</p>
            </div>
          )}
          {summLoading && <LoadingSpinner className="h-32" />}

          {!summLoading && summData.length > 0 && (
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">
              <div className="px-5 py-3 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {MONTHS[summMonth - 1]} {summYear} · {summData.length} students ·
                  <span className="ml-1 text-orange-600 font-medium">75% minimum required</span>
                </p>
              </div>
              <div className="overflow-x-auto"><table className="w-full text-sm min-w-[640px]">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-800">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Student</th>
                    <th className="text-center px-3 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Total</th>
                    <th className="text-center px-3 py-3 text-xs font-semibold text-green-600 uppercase tracking-wide">P</th>
                    <th className="text-center px-3 py-3 text-xs font-semibold text-red-500 uppercase tracking-wide">A</th>
                    <th className="text-center px-3 py-3 text-xs font-semibold text-yellow-600 uppercase tracking-wide">L</th>
                    <th className="text-center px-3 py-3 text-xs font-semibold text-orange-500 uppercase tracking-wide">H</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Attendance %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {summData.map((s) => (
                    <tr key={s.studentId}
                      className={`hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${
                        s.attendancePercentage < 75 ? 'bg-red-50/30' : ''
                      }`}>
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900 dark:text-gray-100">{s.studentName}</p>
                        <p className="text-xs font-mono text-gray-400 dark:text-gray-500">{s.studentCode}</p>
                      </td>
                      <td className="text-center px-3 py-3 text-gray-600 dark:text-gray-400">{s.totalDays}</td>
                      <td className="text-center px-3 py-3 font-medium text-green-600">{s.presentDays}</td>
                      <td className="text-center px-3 py-3 font-medium text-red-500">{s.absentDays}</td>
                      <td className="text-center px-3 py-3 font-medium text-yellow-600">{s.lateDays}</td>
                      <td className="text-center px-3 py-3 font-medium text-orange-500">{s.halfDayDays}</td>
                      <td className="px-4 py-3">
                        <PctBadge pct={s.attendancePercentage} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table></div>
            </div>
          )}

          {!summLoading && !summData.length && !summError && (
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-10 text-center">
              <p className="text-gray-500 dark:text-gray-400 text-sm">
                Select a section, pick a month, then click Load Summary.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}