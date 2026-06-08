import { useEffect, useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import { getExamById } from '../../api/marks.api';
import { getSectionById, getClassById } from '../../api/academic.api';
import { getStudentsBySection } from '../../api/students.api';
import { enterMarks, getExamResults } from '../../api/marks.api';
import { gradeBadge } from '../../utils/helpers';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function EnterMarksPage() {
  const { examId } = useParams();

  const [exam, setExam]         = useState(null);
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [pageError, setPageError] = useState('');

  // Per-student existing marks: { studentId: { subjectId: marksObtained } }
  const [existingMarks, setExistingMarks] = useState({});

  // Right panel
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [inputMap, setInputMap]               = useState({});  // { subjectId: string }
  const [saving, setSaving]                   = useState(false);
  const [saveResult, setSaveResult]           = useState(null); // StudentExamResultResponse
  const [saveError, setSaveError]             = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        // 1. Load exam
        const examRes = await getExamById(examId);
        const examData = examRes.data;
        setExam(examData);

        // 2. Load section → class
        const secRes  = await getSectionById(examData.sectionId);
        const classId = secRes.data.schoolClassId;

        // 3. Load class subjects + students in parallel
        const [classRes, studRes, resultsRes] = await Promise.all([
          getClassById(classId),
          getStudentsBySection(examData.sectionId),
          getExamResults(examId),
        ]);

        setSubjects(classRes.data.subjects);
        setStudents(studRes.data.filter((s) => s.active));

        // Build existingMarks map
        const map = {};
        resultsRes.data.forEach((r) => {
          const subMap = {};
          r.subjectMarks.forEach((m) => { subMap[m.subjectId] = m.marksObtained; });
          map[r.studentId] = subMap;
        });
        setExistingMarks(map);
      } catch {
        setPageError('Failed to load exam data');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [examId]);

  const hasMarks = (studentId) => {
    const marks = existingMarks[studentId];
    return marks && Object.keys(marks).length > 0;
  };

  const handleStudentClick = (student) => {
    setSelectedStudent(student);
    setSaveResult(null);
    setSaveError('');
    const existing = existingMarks[student.id] ?? {};
    const inputs = {};
    subjects.forEach((sub) => {
      inputs[sub.id] = existing[sub.id] !== undefined ? String(existing[sub.id]) : '';
    });
    setInputMap(inputs);
  };

  const handleInput = (subjectId, value) => {
    // Clamp to 0 – totalMarks
    const num = parseFloat(value);
    if (value !== '' && (isNaN(num) || num < 0 || num > exam.totalMarks)) return;
    setInputMap((prev) => ({ ...prev, [subjectId]: value }));
  };

  const isInputValid = useMemo(() => {
    if (!selectedStudent || !exam) return false;
    return subjects.every((sub) => {
      const val = inputMap[sub.id];
      if (val === '' || val === undefined) return false;
      const num = parseFloat(val);
      return !isNaN(num) && num >= 0 && num <= exam.totalMarks;
    });
  }, [inputMap, subjects, selectedStudent, exam]);

  const handleSave = async () => {
    if (!isInputValid) return;
    setSaving(true); setSaveError(''); setSaveResult(null);
    try {
      const payload = {
        marks: subjects.map((sub) => ({
          subjectId: sub.id,
          marksObtained: parseFloat(inputMap[sub.id]),
        })),
      };
      const res = await enterMarks(examId, selectedStudent.id, payload);
      setSaveResult(res.data);

      // Update local existing marks
      const newSubMap = {};
      res.data.subjectMarks.forEach((m) => { newSubMap[m.subjectId] = m.marksObtained; });
      setExistingMarks((prev) => ({ ...prev, [selectedStudent.id]: newSubMap }));
    } catch (err) {
      setSaveError(err.response?.data?.error ?? 'Failed to save marks');
    } finally {
      setSaving(false);
    }
  };

  const handleNextStudent = () => {
    const idx = students.findIndex((s) => s.id === selectedStudent.id);
    if (idx < students.length - 1) handleStudentClick(students[idx + 1]);
  };

  if (loading) return <LoadingSpinner className="h-64" />;
  if (pageError) return <p className="text-red-500 text-sm p-4">{pageError}</p>;
  if (!exam) return null;

  const doneCount = students.filter((s) => hasMarks(s.id)).length;

  return (
    <div className="max-w-4xl">
      {/* Back + Header */}
      <Link to="/exams"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400
          hover:text-gray-800 mb-5 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Back to Exams
      </Link>

      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5 mb-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">{exam.name}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{exam.sectionName}</p>
          </div>
          <div className="flex gap-4 text-center">
            <div>
              <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{exam.totalMarks}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Max / Subject</p>
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{exam.passingMarks}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Pass Mark</p>
            </div>
            <div>
              <p className="text-xl font-bold text-primary-600">{doneCount}/{students.length}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Entered</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* ── Student list ─────────────────────────────────────────────── */}
        <div className="col-span-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900">
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Students</p>
          </div>
          <div className="divide-y divide-gray-100 dark:divide-gray-800 max-h-[500px] overflow-y-auto">
            {students.map((student) => {
              const done = hasMarks(student.id);
              const isSelected = selectedStudent?.id === student.id;
              return (
                <button
                  key={student.id}
                  onClick={() => handleStudentClick(student)}
                  className={`w-full text-left px-4 py-3 flex items-center gap-3
                    transition-colors ${isSelected
                      ? 'bg-primary-50 border-l-2 border-primary-500'
                      : 'hover:bg-gray-50 dark:hover:bg-gray-800 border-l-2 border-transparent'
                    }`}
                >
                  <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                    done ? 'bg-green-500' : 'bg-gray-300'
                  }`} />
                  <div className="min-w-0">
                    <p className={`text-sm font-medium truncate ${
                      isSelected ? 'text-primary-800' : 'text-gray-800 dark:text-gray-100'
                    }`}>
                      {student.fullName}
                    </p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 font-mono">{student.studentCode}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Mark entry form ──────────────────────────────────────────── */}
        <div className="col-span-2">
          {!selectedStudent ? (
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-12 text-center h-full flex items-center justify-center">
              <p className="text-gray-400 dark:text-gray-500 text-sm">Select a student on the left to enter marks.</p>
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 flex items-center
                justify-between">
                <div>
                  <p className="font-semibold text-gray-900 dark:text-gray-100">{selectedStudent.fullName}</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 font-mono">{selectedStudent.studentCode}</p>
                </div>
                {hasMarks(selectedStudent.id) && (
                  <span className="text-xs bg-green-100 text-green-700 px-2.5 py-1 rounded-full
                    font-medium flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" />
                    Marks entered
                  </span>
                )}
              </div>

              <div className="p-5 space-y-3">
                {subjects.map((sub) => (
                  <div key={sub.id} className="flex items-center justify-between gap-4">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-800 dark:text-gray-100">{sub.name}</p>
                      <p className="text-xs text-gray-400 dark:text-gray-500">Max: {exam.totalMarks} | Pass: {exam.passingMarks}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        max={exam.totalMarks}
                        step="0.5"
                        value={inputMap[sub.id] ?? ''}
                        onChange={(e) => handleInput(sub.id, e.target.value)}
                        placeholder="—"
                        className={`w-20 px-3 py-2 border rounded-lg text-sm text-center
                          outline-none transition-colors ${
                          inputMap[sub.id] !== '' && parseFloat(inputMap[sub.id]) < exam.passingMarks
                            ? 'border-red-300 bg-red-50 text-red-700'
                            : 'border-gray-300 dark:border-gray-700 focus:border-primary-500 focus:ring-1 focus:ring-primary-200'
                        }`}
                      />
                      <span className="text-xs text-gray-400 dark:text-gray-500 w-8">/{exam.totalMarks}</span>
                    </div>
                  </div>
                ))}

                {/* Save result feedback */}
                {saveResult && (
                  <div className="mt-4 bg-green-50 border border-green-200 rounded-xl p-4">
                    <p className="text-sm font-semibold text-green-800 mb-2 flex items-center gap-1.5">
                      <CheckCircle className="w-4 h-4" /> Marks saved
                    </p>
                    <div className="flex gap-4 text-sm">
                      <div>
                        <span className="text-gray-500 dark:text-gray-400">Total: </span>
                        <span className="font-medium text-gray-800 dark:text-gray-100">
                          {saveResult.totalMarksObtained}/{saveResult.totalMaxMarks}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500 dark:text-gray-400">Score: </span>
                        <span className="font-medium text-gray-800 dark:text-gray-100">{saveResult.percentage}%</span>
                      </div>
                      <div>
                        <span className={`font-semibold text-xs px-2 py-0.5 rounded-full
                          ${gradeBadge(saveResult.overallGrade)}`}>
                          {saveResult.overallGrade}
                        </span>
                      </div>
                      <div>
                        <span className={`font-semibold text-xs px-2 py-0.5 rounded-full ${
                          saveResult.passed
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-600'
                        }`}>
                          {saveResult.passed ? 'PASS' : 'FAIL'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {saveError && (
                  <p className="text-sm text-red-500 mt-2">{saveError}</p>
                )}

                <div className="flex gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
                  <button
                    onClick={handleSave}
                    disabled={saving || !isInputValid}
                    className="flex-1 py-2.5 bg-primary-600 text-white text-sm font-semibold
                      rounded-lg hover:bg-primary-700 disabled:opacity-60 transition-colors"
                  >
                    {saving ? 'Saving...' : hasMarks(selectedStudent.id) ? 'Update Marks' : 'Save Marks'}
                  </button>
                  {students.findIndex((s) => s.id === selectedStudent.id) < students.length - 1 && (
                    <button
                      onClick={handleNextStudent}
                      className="px-4 py-2.5 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-sm
                        font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                    >
                      Next →
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}