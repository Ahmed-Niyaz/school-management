import { useEffect, useState, useMemo } from 'react';
import { Plus, Edit2, Trash2, BookOpen, CheckCircle, X } from 'lucide-react';
import {
  getAllClasses, createClass, updateClass, deleteClass,
  addSubjectToClass, removeSubjectFromClass,
  getAllSubjects, createSubject, updateSubject, deleteSubject,
} from '../../api/academic.api';
import Modal from '../../components/common/Modal';
import FormField from '../../components/common/FormField';
import Input from '../../components/common/Input';
import LoadingSpinner from '../../components/common/LoadingSpinner';

// ── Tabs ─────────────────────────────────────────────────────────────────────
function Tabs({ active, onChange }) {
  return (
    <div className="flex border-b border-gray-200 dark:border-gray-800 mb-6">
      {['Classes', 'Subjects'].map((tab) => (
        <button
          key={tab}
          onClick={() => onChange(tab)}
          className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
            active === tab
              ? 'border-primary-600 text-primary-700'
              : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700'
          }`}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}

// ── Main ─────────────────────────────────────────────────────────────────────
export default function ClassesPage() {
  const [tab, setTab]           = useState('Classes');
  const [classes, setClasses]   = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [flash, setFlash]       = useState('');
  const [pageError, setPageError] = useState('');

  // Class modals
  const [classModal, setClassModal]     = useState(false);
  const [editClass, setEditClass]       = useState(null);
  const [classForm, setClassForm]       = useState({ name: '', description: '' });
  const [classFormErr, setClassFormErr] = useState('');
  const [classSubmit, setClassSubmit]   = useState(false);

  // Subject modals
  const [subjectModal, setSubjectModal]     = useState(false);
  const [editSubject, setEditSubject]       = useState(null);
  const [subjectForm, setSubjectForm]       = useState({ name: '', code: '' });
  const [subjectFormErr, setSubjectFormErr] = useState('');
  const [subjectSubmit, setSubjectSubmit]   = useState(false);

  // Manage subjects modal
  const [manageModal, setManageModal]   = useState(false);
  const [manageClass, setManageClass]   = useState(null);
  const [addSubjectId, setAddSubjectId] = useState('');
  const [manageLoading, setManageLoading] = useState(false);

  useEffect(() => {
    Promise.all([getAllClasses(), getAllSubjects()])
      .then(([cRes, sRes]) => {
        setClasses(cRes.data);
        setSubjects(sRes.data);
      })
      .catch(() => setPageError('Failed to load data'))
      .finally(() => setLoading(false));
  }, []);

  const showFlash = (msg) => { setFlash(msg); setTimeout(() => setFlash(''), 3000); };

  // ── Class CRUD ─────────────────────────────────────────────────────────────
  const openAddClass = () => {
    setEditClass(null);
    setClassForm({ name: '', description: '' });
    setClassFormErr('');
    setClassModal(true);
  };

  const openEditClass = (c) => {
    setEditClass(c);
    setClassForm({ name: c.name, description: c.description ?? '' });
    setClassFormErr('');
    setClassModal(true);
  };

  const handleClassSubmit = async () => {
    if (!classForm.name.trim()) { setClassFormErr('Class name is required'); return; }
    setClassSubmit(true); setClassFormErr('');
    try {
      if (editClass) {
        const res = await updateClass(editClass.id, classForm);
        setClasses((prev) => prev.map((c) => c.id === editClass.id ? res.data : c));
        showFlash('Class updated.');
      } else {
        const res = await createClass(classForm);
        setClasses((prev) => [...prev, res.data]);
        showFlash('Class created.');
      }
      setClassModal(false);
    } catch (err) {
      setClassFormErr(err.response?.data?.error ?? 'Operation failed');
    } finally {
      setClassSubmit(false);
    }
  };

  const handleDeleteClass = async (c) => {
    if (!window.confirm(`Delete class "${c.name}"? This cannot be undone.`)) return;
    try {
      await deleteClass(c.id);
      setClasses((prev) => prev.filter((x) => x.id !== c.id));
      showFlash('Class deleted.');
    } catch (err) {
      setPageError(err.response?.data?.error ?? 'Failed to delete class');
    }
  };

  // ── Manage Subjects ────────────────────────────────────────────────────────
  const openManage = (c) => {
    setManageClass(c);
    setAddSubjectId('');
    setManageModal(true);
  };

  const availableToAdd = useMemo(() => {
    if (!manageClass) return [];
    const assignedIds = new Set(manageClass.subjects.map((s) => s.id));
    return subjects.filter((s) => !assignedIds.has(s.id));
  }, [manageClass, subjects]);

  const handleAddSubjectToClass = async () => {
    if (!addSubjectId) return;
    setManageLoading(true);
    try {
      const res = await addSubjectToClass(manageClass.id, Number(addSubjectId));
      const updated = res.data;
      setClasses((prev) => prev.map((c) => c.id === updated.id ? updated : c));
      setManageClass(updated);
      setAddSubjectId('');
    } catch (err) {
      setPageError(err.response?.data?.error ?? 'Failed to add subject');
    } finally {
      setManageLoading(false);
    }
  };

  const handleRemoveSubject = async (subjectId) => {
    setManageLoading(true);
    try {
      const res = await removeSubjectFromClass(manageClass.id, subjectId);
      const updated = res.data;
      setClasses((prev) => prev.map((c) => c.id === updated.id ? updated : c));
      setManageClass(updated);
    } catch (err) {
      setPageError(err.response?.data?.error ?? 'Failed to remove subject');
    } finally {
      setManageLoading(false);
    }
  };

  // ── Subject CRUD ───────────────────────────────────────────────────────────
  const openAddSubject = () => {
    setEditSubject(null);
    setSubjectForm({ name: '', code: '' });
    setSubjectFormErr('');
    setSubjectModal(true);
  };

  const openEditSubject = (s) => {
    setEditSubject(s);
    setSubjectForm({ name: s.name, code: s.code });
    setSubjectFormErr('');
    setSubjectModal(true);
  };

  const handleSubjectSubmit = async () => {
    if (!subjectForm.name.trim() || !subjectForm.code.trim()) {
      setSubjectFormErr('Name and code are required');
      return;
    }
    setSubjectSubmit(true); setSubjectFormErr('');
    try {
      if (editSubject) {
        const res = await updateSubject(editSubject.id, subjectForm);
        setSubjects((prev) => prev.map((s) => s.id === editSubject.id ? res.data : s));
        showFlash('Subject updated.');
      } else {
        const res = await createSubject(subjectForm);
        setSubjects((prev) => [...prev, res.data]);
        showFlash('Subject created.');
      }
      setSubjectModal(false);
    } catch (err) {
      setSubjectFormErr(err.response?.data?.error ?? 'Operation failed');
    } finally {
      setSubjectSubmit(false);
    }
  };

  const handleDeleteSubject = async (s) => {
    if (!window.confirm(`Delete subject "${s.name}"?`)) return;
    try {
      await deleteSubject(s.id);
      setSubjects((prev) => prev.filter((x) => x.id !== s.id));
      showFlash('Subject deleted.');
    } catch (err) {
      setPageError(err.response?.data?.error ?? 'Failed to delete subject');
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

      <Tabs active={tab} onChange={setTab} />

      {/* ── Classes Tab ─────────────────────────────────────────────────── */}
      {tab === 'Classes' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <p className="text-sm text-gray-500 dark:text-gray-400">{classes.length} class(es)</p>
            <button
              onClick={openAddClass}
              className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2.5
                rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Class
            </button>
          </div>

          {classes.length === 0 ? (
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-12 text-center">
              <p className="text-gray-500 dark:text-gray-400 text-sm">No classes yet. Add your first class to get started.</p>
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">
              <div className="overflow-x-auto"><table className="w-full text-sm min-w-[640px]">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
                    {['Class Name', 'Description', 'Subjects', ''].map((h) => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {classes.map((c) => (
                    <tr key={c.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">{c.name}</td>
                      <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{c.description ?? '—'}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {c.subjects.length === 0 ? (
                            <span className="text-xs text-gray-400 dark:text-gray-500">No subjects</span>
                          ) : (
                            c.subjects.slice(0, 4).map((s) => (
                              <span key={s.id}
                                className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">
                                {s.code}
                              </span>
                            ))
                          )}
                          {c.subjects.length > 4 && (
                            <span className="text-xs text-gray-400 dark:text-gray-500">+{c.subjects.length - 4} more</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1 justify-end">
                          <button
                            onClick={() => openManage(c)}
                            className="flex items-center gap-1 px-2.5 py-1.5 text-xs border border-gray-300 dark:border-gray-700
                              rounded-lg text-gray-600 dark:text-gray-400 hover:bg-primary-50 hover:border-primary-300
                              hover:text-primary-700 transition-colors"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            Subjects
                          </button>
                          <button
                            onClick={() => openEditClass(c)}
                            className="p-1.5 rounded-lg text-gray-400 dark:text-gray-500 hover:text-primary-600
                              hover:bg-primary-50 transition-colors"
                            title="Edit"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteClass(c)}
                            className="p-1.5 rounded-lg text-gray-400 dark:text-gray-500 hover:text-red-600
                              hover:bg-red-50 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table></div>
            </div>
          )}
        </div>
      )}

      {/* ── Subjects Tab ────────────────────────────────────────────────── */}
      {tab === 'Subjects' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <p className="text-sm text-gray-500 dark:text-gray-400">{subjects.length} subject(s)</p>
            <button
              onClick={openAddSubject}
              className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2.5
                rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Subject
            </button>
          </div>

          {subjects.length === 0 ? (
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-12 text-center">
              <p className="text-gray-500 dark:text-gray-400 text-sm">No subjects yet.</p>
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">
              <div className="overflow-x-auto"><table className="w-full text-sm min-w-[640px]">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
                    {['Subject Name', 'Code', ''].map((h) => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {subjects.map((s) => (
                    <tr key={s.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">{s.name}</td>
                      <td className="px-4 py-3">
                        <span className="font-mono text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-2 py-1 rounded">
                          {s.code}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1 justify-end">
                          <button
                            onClick={() => openEditSubject(s)}
                            className="p-1.5 rounded-lg text-gray-400 dark:text-gray-500 hover:text-primary-600
                              hover:bg-primary-50 transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteSubject(s)}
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
            </div>
          )}
        </div>
      )}

      {/* ── Add / Edit Class Modal ───────────────────────────────────────── */}
      <Modal
        isOpen={classModal}
        onClose={() => setClassModal(false)}
        title={editClass ? 'Edit Class' : 'Add Class'}
      >
        <div className="space-y-4">
          <FormField label="Class Name" required>
            <Input
              value={classForm.name}
              onChange={(e) => setClassForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Grade 6, Class 10"
            />
          </FormField>
          <FormField label="Description">
            <Input
              value={classForm.description}
              onChange={(e) => setClassForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Optional description"
            />
          </FormField>
          {classFormErr && <p className="text-sm text-red-500">{classFormErr}</p>}
          <div className="flex gap-3 pt-2">
            <button onClick={handleClassSubmit} disabled={classSubmit}
              className="px-5 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg
                hover:bg-primary-700 disabled:opacity-60 transition-colors">
              {classSubmit ? 'Saving...' : editClass ? 'Update' : 'Create'}
            </button>
            <button onClick={() => setClassModal(false)}
              className="px-5 py-2 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-sm rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800">
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* ── Add / Edit Subject Modal ─────────────────────────────────────── */}
      <Modal
        isOpen={subjectModal}
        onClose={() => setSubjectModal(false)}
        title={editSubject ? 'Edit Subject' : 'Add Subject'}
      >
        <div className="space-y-4">
          <FormField label="Subject Name" required>
            <Input
              value={subjectForm.name}
              onChange={(e) => setSubjectForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Mathematics"
            />
          </FormField>
          <FormField label="Subject Code" required>
            <Input
              value={subjectForm.code}
              onChange={(e) => setSubjectForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
              placeholder="e.g. MATH"
              className="uppercase"
            />
          </FormField>
          {subjectFormErr && <p className="text-sm text-red-500">{subjectFormErr}</p>}
          <div className="flex gap-3 pt-2">
            <button onClick={handleSubjectSubmit} disabled={subjectSubmit}
              className="px-5 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg
                hover:bg-primary-700 disabled:opacity-60 transition-colors">
              {subjectSubmit ? 'Saving...' : editSubject ? 'Update' : 'Create'}
            </button>
            <button onClick={() => setSubjectModal(false)}
              className="px-5 py-2 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-sm rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800">
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* ── Manage Subjects Modal ────────────────────────────────────────── */}
      <Modal
        isOpen={manageModal}
        onClose={() => setManageModal(false)}
        title={`Subjects — ${manageClass?.name ?? ''}`}
        maxWidth="max-w-md"
      >
        {manageClass && (
          <div>
            {/* Assigned subjects */}
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-3">
              Assigned ({manageClass.subjects.length})
            </p>
            {manageClass.subjects.length === 0 ? (
              <p className="text-sm text-gray-400 dark:text-gray-500 mb-4">No subjects assigned yet.</p>
            ) : (
              <div className="space-y-2 mb-5">
                {manageClass.subjects.map((s) => (
                  <div key={s.id}
                    className="flex items-center justify-between bg-gray-50 dark:bg-gray-900 rounded-lg px-3 py-2">
                    <div>
                      <span className="text-sm font-medium text-gray-800 dark:text-gray-100">{s.name}</span>
                      <span className="ml-2 font-mono text-xs text-gray-500 dark:text-gray-400">{s.code}</span>
                    </div>
                    <button
                      onClick={() => handleRemoveSubject(s.id)}
                      disabled={manageLoading}
                      className="p-1 text-gray-400 dark:text-gray-500 hover:text-red-500 rounded transition-colors"
                      title="Remove"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Add subject */}
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-3">
              Add Subject
            </p>
            {availableToAdd.length === 0 ? (
              <p className="text-sm text-gray-400 dark:text-gray-500">All subjects are already assigned.</p>
            ) : (
              <div className="flex gap-2">
                <select
                  value={addSubjectId}
                  onChange={(e) => setAddSubjectId(e.target.value)}
                  className="flex-1 border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-900
                    outline-none focus:border-primary-500"
                >
                  <option value="">Select subject</option>
                  {availableToAdd.map((s) => (
                    <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
                  ))}
                </select>
                <button
                  onClick={handleAddSubjectToClass}
                  disabled={!addSubjectId || manageLoading}
                  className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg
                    hover:bg-primary-700 disabled:opacity-50 transition-colors"
                >
                  Add
                </button>
              </div>
            )}

            <p className="text-xs text-gray-400 dark:text-gray-500 mt-4">
              Don't see a subject?{' '}
              <button
                onClick={() => { setManageModal(false); setTab('Subjects'); openAddSubject(); }}
                className="text-primary-600 hover:underline"
              >
                Create it in the Subjects tab
              </button>
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}