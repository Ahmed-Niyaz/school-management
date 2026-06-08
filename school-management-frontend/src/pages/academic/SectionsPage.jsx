import { useEffect, useState, useMemo } from 'react';
import { Plus, Edit2, Trash2, UserCheck, CheckCircle } from 'lucide-react';
import {
  getAllSections, createSection, updateSection,
  assignTeacherToSection, deleteSection,
  getAllClasses, getAcademicYears
} from '../../api/academic.api';
import { getTeachers } from '../../api/attendance.api';
import Modal from '../../components/common/Modal';
import FormField from '../../components/common/FormField';
import Input from '../../components/common/Input';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function SectionsPage() {
  const [sections, setSections] = useState([]);
  const [classes, setClasses]   = useState([]);
  const [years, setYears]       = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [flash, setFlash]       = useState('');
  const [pageError, setPageError] = useState('');

  // Filters
  const [filterYear, setFilterYear]   = useState('');
  const [filterClass, setFilterClass] = useState('');

  // Add / Edit section
  const [sectionModal, setSectionModal]     = useState(false);
  const [editSection, setEditSection]       = useState(null);
  const [sectionForm, setSectionForm]       = useState({ schoolClassId: '', name: '', academicYearId: '', classTeacherId: '' });
  const [sectionFormErr, setSectionFormErr] = useState('');
  const [sectionSubmit, setSectionSubmit]   = useState(false);

  // Assign teacher
  const [teacherModal, setTeacherModal]   = useState(false);
  const [assignSection, setAssignSection] = useState(null);
  const [teacherId, setTeacherId]         = useState('');
  const [teacherSubmit, setTeacherSubmit] = useState(false);

  useEffect(() => {
    Promise.all([getAllSections(), getAllClasses(), getAcademicYears(), getTeachers()])
      .then(([secRes, clsRes, yrRes, tchRes]) => {
        setSections(secRes.data);
        setClasses(clsRes.data);
        setYears(yrRes.data);
        setTeachers(tchRes.data);
        // Default filter to current year if one exists
        const current = yrRes.data.find((y) => y.current);
        if (current) setFilterYear(String(current.id));
      })
      .catch(() => setPageError('Failed to load sections'))
      .finally(() => setLoading(false));
  }, []);

  const showFlash = (msg) => { setFlash(msg); setTimeout(() => setFlash(''), 3000); };

  const filtered = useMemo(() => sections.filter((s) => {
    const matchYear  = !filterYear  || String(s.academicYearId) === filterYear;
    const matchClass = !filterClass || String(s.schoolClassId)  === filterClass;
    return matchYear && matchClass;
  }), [sections, filterYear, filterClass]);

  // ── Section CRUD ───────────────────────────────────────────────────────────
  const openAddSection = () => {
    setEditSection(null);
    setSectionForm({ schoolClassId: '', name: '', academicYearId: filterYear, classTeacherId: '' });
    setSectionFormErr('');
    setSectionModal(true);
  };

  const openEditSection = (sec) => {
    setEditSection(sec);
    setSectionForm({
      schoolClassId:  String(sec.schoolClassId),
      name:           sec.name,
      academicYearId: String(sec.academicYearId),
      classTeacherId: sec.classTeacherId ? String(sec.classTeacherId) : '',
    });
    setSectionFormErr('');
    setSectionModal(true);
  };

  const handleSectionSubmit = async () => {
    const { schoolClassId, name, academicYearId } = sectionForm;
    if (!schoolClassId || !name.trim() || !academicYearId) {
      setSectionFormErr('Class, section name, and academic year are required');
      return;
    }
    setSectionSubmit(true); setSectionFormErr('');
    try {
      if (editSection) {
        const res = await updateSection(editSection.id, { name: sectionForm.name });
        setSections((prev) => prev.map((s) => s.id === editSection.id ? res.data : s));
        showFlash('Section updated.');
      } else {
        const payload = {
          schoolClassId:  Number(schoolClassId),
          name:           name.trim().toUpperCase(),
          academicYearId: Number(academicYearId),
          ...(sectionForm.classTeacherId && { classTeacherId: Number(sectionForm.classTeacherId) }),
        };
        const res = await createSection(payload);
        setSections((prev) => [...prev, res.data]);
        showFlash('Section created.');
      }
      setSectionModal(false);
    } catch (err) {
      setSectionFormErr(err.response?.data?.error ?? 'Operation failed');
    } finally {
      setSectionSubmit(false);
    }
  };

  const handleDeleteSection = async (sec) => {
    if (sec.studentCount > 0) {
      setPageError(`Cannot delete "${sec.schoolClassName} – ${sec.name}" — ${sec.studentCount} student(s) are enrolled.`);
      setTimeout(() => setPageError(''), 5000);
      return;
    }
    if (!window.confirm(`Delete section "${sec.schoolClassName} – ${sec.name}"?`)) return;
    try {
      await deleteSection(sec.id);
      setSections((prev) => prev.filter((s) => s.id !== sec.id));
      showFlash('Section deleted.');
    } catch (err) {
      setPageError(err.response?.data?.error ?? 'Failed to delete section');
    }
  };

  // ── Assign Teacher ─────────────────────────────────────────────────────────
  const openAssignTeacher = (sec) => {
    setAssignSection(sec);
    setTeacherId(sec.classTeacherId ? String(sec.classTeacherId) : '');
    setTeacherModal(true);
  };

  const handleAssignTeacher = async () => {
    if (!teacherId) return;
    setTeacherSubmit(true);
    try {
      const res = await assignTeacherToSection(assignSection.id, Number(teacherId));
      setSections((prev) => prev.map((s) => s.id === assignSection.id ? res.data : s));
      setTeacherModal(false);
      showFlash('Class teacher assigned.');
    } catch (err) {
      setPageError(err.response?.data?.error ?? 'Failed to assign teacher');
    } finally {
      setTeacherSubmit(false);
    }
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  if (loading) return <LoadingSpinner className="h-64" />;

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

      {/* Header + Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex gap-3">
          <select
            value={filterYear}
            onChange={(e) => setFilterYear(e.target.value)}
            className="border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-900 outline-none
              focus:border-primary-500"
          >
            <option value="">All Years</option>
            {years.map((y) => (
              <option key={y.id} value={y.id}>
                {y.name}{y.current ? ' (Current)' : ''}
              </option>
            ))}
          </select>
          <select
            value={filterClass}
            onChange={(e) => setFilterClass(e.target.value)}
            className="border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-900 outline-none
              focus:border-primary-500"
          >
            <option value="">All Classes</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <button
          onClick={openAddSection}
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2.5
            rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Section
        </button>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-12 text-center">
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            {sections.length === 0
              ? 'No sections yet. Create your first section.'
              : 'No sections match the selected filters.'}
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto"><table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
                {['Section', 'Class', 'Year', 'Class Teacher', 'Students', ''].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold
                    text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {filtered.map((sec) => (
                <tr key={sec.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center justify-center w-8 h-8
                      bg-primary-100 text-primary-700 rounded-lg font-bold text-sm">
                      {sec.name}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">{sec.schoolClassName}</td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{sec.academicYearName}</td>
                  <td className="px-4 py-3">
                    {sec.classTeacherName ? (
                      <span className="text-gray-800 dark:text-gray-100">{sec.classTeacherName}</span>
                    ) : (
                      <span className="text-gray-400 dark:text-gray-500 text-xs italic">Not assigned</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      sec.studentCount > 0
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
                    }`}>
                      {sec.studentCount} student{sec.studentCount !== 1 ? 's' : ''}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 justify-end">
                      <button
                        onClick={() => openAssignTeacher(sec)}
                        title="Assign teacher"
                        className="p-1.5 rounded-lg text-gray-400 dark:text-gray-500 hover:text-blue-600
                          hover:bg-blue-50 transition-colors"
                      >
                        <UserCheck className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openEditSection(sec)}
                        title="Edit name"
                        className="p-1.5 rounded-lg text-gray-400 dark:text-gray-500 hover:text-primary-600
                          hover:bg-primary-50 transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteSection(sec)}
                        title="Delete"
                        className="p-1.5 rounded-lg text-gray-400 dark:text-gray-500 hover:text-red-600
                          hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table></div>
          <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-800 text-xs text-gray-400 dark:text-gray-500">
            {filtered.length} section(s) shown
          </div>
        </div>
      )}

      {/* ── Add / Edit Section Modal ─────────────────────────────────────── */}
      <Modal
        isOpen={sectionModal}
        onClose={() => setSectionModal(false)}
        title={editSection ? `Edit Section — ${editSection.schoolClassName} ${editSection.name}` : 'Add Section'}
      >
        <div className="space-y-4">
          {!editSection && (
            <>
              <FormField label="Class" required>
                <select
                  value={sectionForm.schoolClassId}
                  onChange={(e) => setSectionForm((f) => ({ ...f, schoolClassId: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-900
                    outline-none focus:border-primary-500"
                >
                  <option value="">Select class</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </FormField>
              <FormField label="Academic Year" required>
                <select
                  value={sectionForm.academicYearId}
                  onChange={(e) => setSectionForm((f) => ({ ...f, academicYearId: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-900
                    outline-none focus:border-primary-500"
                >
                  <option value="">Select year</option>
                  {years.map((y) => (
                    <option key={y.id} value={y.id}>
                      {y.name}{y.current ? ' (Current)' : ''}
                    </option>
                  ))}
                </select>
              </FormField>
            </>
          )}

          <FormField label="Section Name" required>
            <Input
              value={sectionForm.name}
              onChange={(e) => setSectionForm((f) => ({ ...f, name: e.target.value.toUpperCase() }))}
              placeholder="A, B, C..."
              maxLength={5}
            />
          </FormField>

          {!editSection && (
            <FormField label="Class Teacher (optional)">
              <select
                value={sectionForm.classTeacherId}
                onChange={(e) => setSectionForm((f) => ({ ...f, classTeacherId: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-900
                  outline-none focus:border-primary-500"
              >
                <option value="">Assign later</option>
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.fullName} — {t.employeeCode}
                  </option>
                ))}
              </select>
            </FormField>
          )}

          {sectionFormErr && <p className="text-sm text-red-500">{sectionFormErr}</p>}

          <div className="flex gap-3 pt-2">
            <button onClick={handleSectionSubmit} disabled={sectionSubmit}
              className="px-5 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg
                hover:bg-primary-700 disabled:opacity-60 transition-colors">
              {sectionSubmit ? 'Saving...' : editSection ? 'Update' : 'Create Section'}
            </button>
            <button onClick={() => setSectionModal(false)}
              className="px-5 py-2 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-sm rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800">
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* ── Assign Teacher Modal ─────────────────────────────────────────── */}
      <Modal
        isOpen={teacherModal}
        onClose={() => setTeacherModal(false)}
        title={`Assign Class Teacher — ${assignSection?.schoolClassName} ${assignSection?.name}`}
      >
        <div className="space-y-4">
          {teachers.length === 0 ? (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-800">
                No teachers registered yet. Use <strong>Auth → Register Teacher</strong> to add teachers first.
              </p>
            </div>
          ) : (
            <FormField label="Select Teacher" required>
              <select
                value={teacherId}
                onChange={(e) => setTeacherId(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-900
                  outline-none focus:border-primary-500"
              >
                <option value="">Choose a teacher</option>
                {teachers.filter((t) => t.active).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.fullName} — {t.employeeCode}
                  </option>
                ))}
              </select>
            </FormField>
          )}

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleAssignTeacher}
              disabled={!teacherId || teacherSubmit || teachers.length === 0}
              className="px-5 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg
                hover:bg-primary-700 disabled:opacity-60 transition-colors"
            >
              {teacherSubmit ? 'Assigning...' : 'Assign Teacher'}
            </button>
            <button onClick={() => setTeacherModal(false)}
              className="px-5 py-2 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-sm rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800">
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}