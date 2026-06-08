import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit2, Trash2, ClipboardList, BarChart2, CheckCircle } from 'lucide-react';
import { getAllSections } from '../../api/academic.api';
import {
  getExamsBySection, createExam, updateExam,
  deleteExam, getExamResults,
} from '../../api/marks.api';
import { formatDate, gradeBadge } from '../../utils/helpers';
import Modal from '../../components/common/Modal';
import FormField from '../../components/common/FormField';
import Input from '../../components/common/Input';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const EMPTY = { name: '', examDate: '', totalMarks: '', passingMarks: '' };

export default function ExamsPage() {
  const navigate = useNavigate();

  const [sections, setSections]           = useState([]);
  const [selectedSection, setSelectedSection] = useState('');
  const [exams, setExams]                 = useState([]);
  const [examsLoading, setExamsLoading]   = useState(false);
  const [flash, setFlash]                 = useState('');
  const [pageError, setPageError]         = useState('');

  // Create / edit exam modal
  const [examModal, setExamModal]       = useState(false);
  const [editExam, setEditExam]         = useState(null);
  const [form, setForm]                 = useState(EMPTY);
  const [formErr, setFormErr]           = useState('');
  const [formSaving, setFormSaving]     = useState(false);

  // Results modal
  const [resultsModal, setResultsModal]   = useState(false);
  const [resultsExam, setResultsExam]     = useState(null);
  const [examResults, setExamResults]     = useState([]);
  const [resultsLoading, setResultsLoading] = useState(false);

  useEffect(() => {
    getAllSections().then((r) => setSections(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedSection) { setExams([]); return; }
    setExamsLoading(true);
    getExamsBySection(selectedSection)
      .then((r) => setExams(r.data))
      .catch(() => setPageError('Failed to load exams'))
      .finally(() => setExamsLoading(false));
  }, [selectedSection]);

  const showFlash = (msg) => { setFlash(msg); setTimeout(() => setFlash(''), 3000); };

  // ── Exam CRUD ──────────────────────────────────────────────────────────────
  const openAdd = () => {
    setEditExam(null); setForm(EMPTY); setFormErr(''); setExamModal(true);
  };

  const openEdit = (e) => {
    setEditExam(e);
    setForm({ name: e.name, examDate: e.examDate ?? '', totalMarks: String(e.totalMarks), passingMarks: String(e.passingMarks) });
    setFormErr(''); setExamModal(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.totalMarks || !form.passingMarks) {
      setFormErr('Name, total marks, and passing marks are required'); return;
    }
    if (parseFloat(form.passingMarks) > parseFloat(form.totalMarks)) {
      setFormErr('Passing marks cannot exceed total marks'); return;
    }
    setFormSaving(true); setFormErr('');
    const payload = {
      name: form.name,
      sectionId: Number(selectedSection),
      examDate: form.examDate || undefined,
      totalMarks: parseFloat(form.totalMarks),
      passingMarks: parseFloat(form.passingMarks),
    };
    try {
      if (editExam) {
        const r = await updateExam(editExam.id, payload);
        setExams((p) => p.map((e) => e.id === editExam.id ? r.data : e));
        showFlash('Exam updated.');
      } else {
        const r = await createExam(payload);
        setExams((p) => [...p, r.data]);
        showFlash('Exam created.');
      }
      setExamModal(false);
    } catch (err) {
      setFormErr(err.response?.data?.error ?? 'Operation failed');
    } finally {
      setFormSaving(false);
    }
  };

  const handleDelete = async (exam) => {
    if (!window.confirm(`Delete "${exam.name}"?`)) return;
    try {
      await deleteExam(exam.id);
      setExams((p) => p.filter((e) => e.id !== exam.id));
      showFlash('Exam deleted.');
    } catch (err) {
      setPageError(err.response?.data?.error ?? 'Failed to delete');
    }
  };

  // ── Results ────────────────────────────────────────────────────────────────
  const openResults = async (exam) => {
    setResultsExam(exam); setResultsModal(true);
    setResultsLoading(true); setExamResults([]);
    try {
      const r = await getExamResults(exam.id);
      setExamResults(r.data);
    } catch {
      setPageError('Failed to load results');
    } finally {
      setResultsLoading(false);
    }
  };

  // Collect unique subjects from all students' marks
  const subjectCols = useMemo(() => {
    const seen = new Map();
    examResults.forEach((r) =>
      r.subjectMarks.forEach((m) => {
        if (!seen.has(m.subjectId))
          seen.set(m.subjectId, { id: m.subjectId, name: m.subjectName, code: m.subjectCode });
      })
    );
    return Array.from(seen.values());
  }, [examResults]);

  const getMarkVal = (result, subjectId) =>
    result.subjectMarks.find((m) => m.subjectId === subjectId);

  return (
    <div>
      {flash && (
        <div className="mb-4 bg-green-50 border border-green-200 rounded-lg px-4 py-3 flex gap-2">
          <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-green-700">{flash}</p>
        </div>
      )}
      {pageError && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          <p className="text-sm text-red-600">{pageError}</p>
        </div>
      )}

      {/* Controls */}
      <div className="flex flex-wrap gap-3 items-center justify-between mb-5">
        <select
          value={selectedSection}
          onChange={(e) => setSelectedSection(e.target.value)}
          className="flex-1 min-w-60 px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-sm
            bg-white dark:bg-gray-900 outline-none focus:border-primary-500"
        >
          <option value="">Select section to manage exams</option>
          {sections.map((s) => (
            <option key={s.id} value={s.id}>
              {s.schoolClassName} – {s.name} ({s.academicYearName})
            </option>
          ))}
        </select>
        {selectedSection && (
          <button onClick={openAdd}
            className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2.5
              rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors">
            <Plus className="w-4 h-4" />
            Create Exam
          </button>
        )}
      </div>

      {examsLoading && <LoadingSpinner className="h-32" />}

      {!examsLoading && selectedSection && exams.length === 0 && (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-12 text-center">
          <p className="text-gray-500 dark:text-gray-400 text-sm">No exams yet for this section.</p>
        </div>
      )}

      {!examsLoading && exams.length > 0 && (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
                {['Exam Name', 'Date', 'Total Marks', 'Passing Marks', ''].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold
                    text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {exams.map((exam) => (
                <tr key={exam.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">{exam.name}</td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{exam.examDate ? formatDate(exam.examDate) : '—'}</td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{exam.totalMarks}</td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{exam.passingMarks}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 justify-end">
                      <button
                        onClick={() => navigate(`/exams/${exam.id}/marks`)}
                        title="Enter marks"
                        className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs border
                          border-gray-300 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-primary-50
                          hover:border-primary-300 hover:text-primary-700 transition-colors"
                      >
                        <ClipboardList className="w-3.5 h-3.5" />
                        Enter Marks
                      </button>
                      <button
                        onClick={() => openResults(exam)}
                        title="View results"
                        className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs border
                          border-gray-300 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-green-50
                          hover:border-green-300 hover:text-green-700 transition-colors"
                      >
                        <BarChart2 className="w-3.5 h-3.5" />
                        Results
                      </button>
                      <button onClick={() => openEdit(exam)}
                        className="p-1.5 rounded-lg text-gray-400 dark:text-gray-500 hover:text-primary-600
                          hover:bg-primary-50 transition-colors">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(exam)}
                        className="p-1.5 rounded-lg text-gray-400 dark:text-gray-500 hover:text-red-600
                          hover:bg-red-50 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!selectedSection && (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-12 text-center">
          <p className="text-gray-500 dark:text-gray-400 text-sm">Select a section to view and manage its exams.</p>
        </div>
      )}

      {/* ── Create / Edit Exam Modal ──────────────────────────────────── */}
      <Modal isOpen={examModal} onClose={() => setExamModal(false)}
        title={editExam ? 'Edit Exam' : 'Create Exam'}>
        <div className="space-y-4">
          <FormField label="Exam Name" required>
            <Input value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Unit Test 1, Mid Term" />
          </FormField>
          <FormField label="Exam Date">
            <Input type="date" value={form.examDate}
              onChange={(e) => setForm((f) => ({ ...f, examDate: e.target.value }))} />
          </FormField>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Total Marks (per subject)" required>
              <Input type="number" min="1" value={form.totalMarks}
                onChange={(e) => setForm((f) => ({ ...f, totalMarks: e.target.value }))}
                placeholder="25" />
            </FormField>
            <FormField label="Passing Marks" required>
              <Input type="number" min="1" value={form.passingMarks}
                onChange={(e) => setForm((f) => ({ ...f, passingMarks: e.target.value }))}
                placeholder="10" />
            </FormField>
          </div>
          {formErr && <p className="text-sm text-red-500">{formErr}</p>}
          <div className="flex gap-3 pt-2">
            <button onClick={handleSave} disabled={formSaving}
              className="px-5 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg
                hover:bg-primary-700 disabled:opacity-60 transition-colors">
              {formSaving ? 'Saving...' : editExam ? 'Update' : 'Create'}
            </button>
            <button onClick={() => setExamModal(false)}
              className="px-5 py-2 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-sm rounded-lg
                hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* ── Results Modal ──────────────────────────────────────────────── */}
      <Modal isOpen={resultsModal} onClose={() => setResultsModal(false)}
        title={`Results — ${resultsExam?.name ?? ''}`} maxWidth="max-w-5xl">
        {resultsLoading && <LoadingSpinner className="h-24" />}
        {!resultsLoading && examResults.length === 0 && (
          <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-8">
            No marks entered yet. Use "Enter Marks" to add student marks.
          </p>
        )}
        {!resultsLoading && examResults.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
                  <th className="text-left px-3 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide sticky left-0 bg-gray-50 dark:bg-gray-900">
                    Student
                  </th>
                  {subjectCols.map((s) => (
                    <th key={s.id} className="text-center px-3 py-3 text-xs font-semibold
                      text-gray-500 dark:text-gray-400 uppercase tracking-wide whitespace-nowrap">
                      {s.code}
                    </th>
                  ))}
                  <th className="text-center px-3 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Total</th>
                  <th className="text-center px-3 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">%</th>
                  <th className="text-center px-3 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Grade</th>
                  <th className="text-center px-3 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {examResults.map((r) => (
                  <tr key={r.studentId} className={`hover:bg-gray-50 dark:hover:bg-gray-800 ${!r.passed ? 'bg-red-50/20' : ''}`}>
                    <td className="px-3 py-3 sticky left-0 bg-inherit">
                      <p className="font-medium text-gray-900 dark:text-gray-100 whitespace-nowrap">{r.studentName}</p>
                      <p className="text-xs text-gray-400 dark:text-gray-500 font-mono">{r.studentCode}</p>
                    </td>
                    {subjectCols.map((s) => {
                      const m = getMarkVal(r, s.id);
                      return (
                        <td key={s.id} className="text-center px-3 py-3">
                          {m ? (
                            <div>
                              <span className="font-medium text-gray-800 dark:text-gray-100">{m.marksObtained}</span>
                              <span className="text-gray-400 dark:text-gray-500 text-xs">/{m.maxMarks}</span>
                            </div>
                          ) : <span className="text-gray-300 text-xs">—</span>}
                        </td>
                      );
                    })}
                    <td className="text-center px-3 py-3 text-gray-700 dark:text-gray-300 font-medium">
                      {r.totalMarksObtained}/{r.totalMaxMarks}
                    </td>
                    <td className={`text-center px-3 py-3 font-semibold ${
                      r.percentage >= 75 ? 'text-green-600' :
                      r.percentage >= 50 ? 'text-yellow-600' : 'text-red-500'
                    }`}>
                      {r.percentage}%
                    </td>
                    <td className="text-center px-3 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold
                        ${gradeBadge(r.overallGrade)}`}>
                        {r.overallGrade ?? '—'}
                      </span>
                    </td>
                    <td className="text-center px-3 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                        r.passed
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-600'
                      }`}>
                        {r.passed ? 'PASS' : 'FAIL'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Modal>
    </div>
  );
}