import { useEffect, useState, useMemo } from 'react';
import { CheckCircle, Users, RotateCcw } from 'lucide-react';
import { getAllSections } from '../../api/academic.api';
import { getStudentsBySection } from '../../api/students.api';
import { markAttendance, getSectionAttendance } from '../../api/attendance.api';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const STATUS_OPTIONS = [
  { value: 'PRESENT',  label: 'P', title: 'Present',
    active: 'bg-green-500 text-white',  ring: 'ring-green-400' },
  { value: 'ABSENT',   label: 'A', title: 'Absent',
    active: 'bg-red-500 text-white',    ring: 'ring-red-400' },
  { value: 'LATE',     label: 'L', title: 'Late',
    active: 'bg-yellow-500 text-white', ring: 'ring-yellow-400' },
  { value: 'HALF_DAY', label: 'H', title: 'Half Day',
    active: 'bg-orange-400 text-white', ring: 'ring-orange-400' },
];

const today = new Date().toISOString().split('T')[0];

export default function MarkAttendancePage() {
  const [sections, setSections]       = useState([]);
  const [selectedSection, setSelectedSection] = useState('');
  const [selectedDate, setSelectedDate]       = useState(today);

  const [students, setStudents]             = useState([]);
  const [attendanceMap, setAttendanceMap]   = useState({});
  const [alreadyMarked, setAlreadyMarked]   = useState(false);

  const [studentsLoading, setStudentsLoading] = useState(false);
  const [submitting, setSubmitting]           = useState(false);
  const [submitted, setSubmitted]             = useState(false);
  const [error, setError]                     = useState('');

  useEffect(() => {
    getAllSections()
      .then((res) => setSections(res.data))
      .catch(() => {});
  }, []);

  // Reload when section or date changes
  useEffect(() => {
    if (!selectedSection || !selectedDate) {
      setStudents([]);
      setAttendanceMap({});
      return;
    }
    setStudentsLoading(true);
    setError('');
    setSubmitted(false);

    Promise.all([
      getStudentsBySection(selectedSection),
      getSectionAttendance(selectedSection, selectedDate),
    ])
      .then(([studRes, attRes]) => {
        const active = studRes.data.filter((s) => s.active);
        setStudents(active);

        // Default all students to PRESENT, then override with existing records
        const map = {};
        active.forEach((s) => { map[s.id] = 'PRESENT'; });
        attRes.data.forEach((a) => { map[a.studentId] = a.status; });

        setAttendanceMap(map);
        setAlreadyMarked(attRes.data.length > 0);
      })
      .catch(() => setError('Failed to load students for this section'))
      .finally(() => setStudentsLoading(false));
  }, [selectedSection, selectedDate]);

  const stats = useMemo(() => {
    const vals = Object.values(attendanceMap);
    return {
      present:  vals.filter((v) => v === 'PRESENT').length,
      absent:   vals.filter((v) => v === 'ABSENT').length,
      late:     vals.filter((v) => v === 'LATE').length,
      halfDay:  vals.filter((v) => v === 'HALF_DAY').length,
    };
  }, [attendanceMap]);

  const setStatus = (studentId, status) =>
    setAttendanceMap((prev) => ({ ...prev, [studentId]: status }));

  const markAllPresent = () => {
    const map = {};
    students.forEach((s) => { map[s.id] = 'PRESENT'; });
    setAttendanceMap(map);
  };

  const handleSubmit = async () => {
    if (!students.length) return;
    setSubmitting(true);
    setError('');
    try {
      await markAttendance({
        sectionId: Number(selectedSection),
        date: selectedDate,
        attendanceList: students.map((s) => ({
          studentId: s.id,
          status: attendanceMap[s.id] ?? 'PRESENT',
        })),
      });
      setSubmitted(true);
      setAlreadyMarked(true);
      setTimeout(() => setSubmitted(false), 4000);
    } catch (err) {
      setError(err.response?.data?.error ?? 'Failed to save attendance');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedSectionObj = sections.find((s) => String(s.id) === selectedSection);

  return (
    <div className="max-w-3xl">
      {/* Controls */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5 mb-5">
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-48">
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase
              tracking-wide mb-1.5">
              Section
            </label>
            <select
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-900
                outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-200"
            >
              <option value="">Select section</option>
              {sections.map((sec) => (
                <option key={sec.id} value={sec.id}>
                  {sec.schoolClassName} – {sec.name} ({sec.academicYearName})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase
              tracking-wide mb-1.5">
              Date
            </label>
            <input
              type="date"
              value={selectedDate}
              max={today}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-sm outline-none
                focus:border-primary-500 focus:ring-1 focus:ring-primary-200"
            />
          </div>
        </div>

        {/* Legend */}
        <div className="flex gap-4 mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
          {STATUS_OPTIONS.map(({ value, label, title, active }) => (
            <div key={value} className="flex items-center gap-1.5">
              <span className={`w-6 h-6 rounded text-xs font-bold flex items-center
                justify-center ${active}`}>
                {label}
              </span>
              <span className="text-xs text-gray-500 dark:text-gray-400">{title}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Status */}
      {studentsLoading && <LoadingSpinner className="h-32" />}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 mb-4">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {submitted && (
        <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-3 mb-4
          flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
          <p className="text-sm text-green-700">
            Attendance saved for {students.length} students.
          </p>
        </div>
      )}

      {/* Students list */}
      {!studentsLoading && students.length > 0 && (
        <>
          {/* Header row */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400">
                <Users className="w-4 h-4" />
                <span className="font-medium">{students.length} students</span>
              </div>
              {alreadyMarked && (
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5
                  rounded-full font-medium">
                  Updating existing records
                </span>
              )}
            </div>

            {/* Live stats */}
            <div className="flex items-center gap-3">
              <div className="flex gap-2 text-xs">
                <span className="text-green-600 font-semibold">{stats.present}P</span>
                <span className="text-red-500 font-semibold">{stats.absent}A</span>
                <span className="text-yellow-600 font-semibold">{stats.late}L</span>
                <span className="text-orange-500 font-semibold">{stats.halfDay}H</span>
              </div>
              <button
                onClick={markAllPresent}
                className="flex items-center gap-1.5 text-xs px-3 py-1.5 border
                  border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                All Present
              </button>
            </div>
          </div>

          {/* Student rows */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden mb-5">
            {students.map((student, idx) => (
              <div
                key={student.id}
                className={`flex items-center justify-between px-5 py-3.5 ${
                  idx < students.length - 1 ? 'border-b border-gray-100 dark:border-gray-800' : ''
                } ${attendanceMap[student.id] === 'ABSENT' ? 'bg-red-50/40' : ''}`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center
                    justify-center text-xs font-medium text-gray-500 dark:text-gray-400">
                    {idx + 1}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{student.fullName}</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 font-mono">{student.studentCode}</p>
                  </div>
                </div>

                {/* Status toggles */}
                <div className="flex gap-1.5">
                  {STATUS_OPTIONS.map(({ value, label, title, active, ring }) => (
                    <button
                      key={value}
                      title={title}
                      onClick={() => setStatus(student.id, value)}
                      className={`w-9 h-9 rounded-lg text-xs font-bold transition-all ${
                        attendanceMap[student.id] === value
                          ? `${active} ring-2 ${ring} ring-offset-1`
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-200'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Submit */}
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="w-full py-3 bg-primary-600 text-white text-sm font-semibold
              rounded-xl hover:bg-primary-700 disabled:opacity-60 transition-colors"
          >
            {submitting
              ? 'Saving...'
              : alreadyMarked
              ? `Update Attendance for ${selectedDate}`
              : `Save Attendance for ${selectedDate}`}
          </button>
        </>
      )}

      {!studentsLoading && selectedSection && !studentsLoading && students.length === 0
        && !error && (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-10 text-center">
          <p className="text-gray-500 dark:text-gray-400 text-sm">No active students in this section.</p>
        </div>
      )}

      {!selectedSection && (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-10 text-center">
          <p className="text-gray-500 dark:text-gray-400 text-sm">Select a section above to load students.</p>
        </div>
      )}
    </div>
  );
}