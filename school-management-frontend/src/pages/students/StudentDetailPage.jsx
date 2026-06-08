import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { ArrowLeft, Edit2, Key, UserX, Eye, EyeOff } from 'lucide-react';
import {
  getStudentById, updateStudent,
  deactivateStudent, createStudentLogin,
  assignSection,
} from '../../api/students.api';
import { getAllSections } from '../../api/academic.api';
import { formatDate } from '../../utils/helpers';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import FormField from '../../components/common/FormField';
import Input from '../../components/common/Input';

// ── Schemas ──────────────────────────────────────────────────────────────────

const editSchema = yup.object({
  firstName:   yup.string().required('Required'),
  lastName:    yup.string().required('Required'),
  dateOfBirth: yup.string().required('Required'),
  gender:      yup.string().required('Required'),
  address:     yup.string().nullable(),
  parentName:  yup.string().required('Required'),
  parentPhone: yup.string().required('Required'),
  parentEmail: yup.string().email('Invalid email').nullable()
    .transform((v) => v === '' ? null : v),
});

const loginSchema = yup.object({
  username: yup.string().required('Username is required'),
  password: yup.string().required('Password is required').min(6, 'Min 6 characters'),
});

// ── Info row component ───────────────────────────────────────────────────────

function InfoRow({ label, value }) {
  return (
    <div className="flex items-start py-2.5 border-b border-gray-100 dark:border-gray-800 last:border-0">
      <span className="w-36 text-sm text-gray-500 dark:text-gray-400 flex-shrink-0">{label}</span>
      <span className="text-sm text-gray-900 dark:text-gray-100 font-medium">{value ?? '—'}</span>
    </div>
  );
}

// ── Main page ────────────────────────────────────────────────────────────────

export default function StudentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [student, setStudent]     = useState(null);
  const [sections, setSections]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');

  const [editOpen, setEditOpen]   = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [showPw, setShowPw]       = useState(false);

  const [actionMsg, setActionMsg] = useState('');
  const [actionError, setActionError] = useState('');

  // Edit form
  const editForm = useForm({ resolver: yupResolver(editSchema) });
  // Login form
  const loginForm = useForm({ resolver: yupResolver(loginSchema) });

  const flash = (msg, isError = false) => {
    if (isError) { setActionError(msg); setTimeout(() => setActionError(''), 4000); }
    else          { setActionMsg(msg);   setTimeout(() => setActionMsg(''), 3000); }
  };

  useEffect(() => {
    Promise.all([getStudentById(id), getAllSections()])
      .then(([studRes, secRes]) => {
        setStudent(studRes.data);
        setSections(secRes.data);
        // Pre-fill edit form
        editForm.reset({
          firstName:   studRes.data.firstName,
          lastName:    studRes.data.lastName,
          dateOfBirth: studRes.data.dateOfBirth,
          gender:      studRes.data.gender ?? '',
          address:     studRes.data.address ?? '',
          parentName:  studRes.data.parentName,
          parentPhone: studRes.data.parentPhone,
          parentEmail: studRes.data.parentEmail ?? '',
        });
      })
      .catch(() => setError('Failed to load student details'))
      .finally(() => setLoading(false));
  }, [id]);

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleEdit = async (data) => {
    try {
      const res = await updateStudent(id, {
        ...data,
        address:     data.address || undefined,
        parentEmail: data.parentEmail || undefined,
      });
      setStudent(res.data);
      setEditOpen(false);
      flash('Student details updated.');
    } catch (err) {
      editForm.setError('root', {
        message: err.response?.data?.error ?? 'Update failed',
      });
    }
  };

  const handleCreateLogin = async (data) => {
    try {
      await createStudentLogin(id, data);
      setStudent((prev) => ({ ...prev, hasLoginAccount: true }));
      setLoginOpen(false);
      loginForm.reset();
      flash('Login account created successfully.');
    } catch (err) {
      loginForm.setError('root', {
        message: err.response?.data?.error ?? 'Failed to create account',
      });
    }
  };

  const handleDeactivate = async () => {
    if (!window.confirm(`Deactivate ${student.fullName}?`)) return;
    try {
      await deactivateStudent(id);
      setStudent((prev) => ({ ...prev, active: false }));
      flash('Student deactivated.');
    } catch (err) {
      flash(err.response?.data?.error ?? 'Failed to deactivate', true);
    }
  };

  const handleAssignSection = async (e) => {
    const newSectionId = Number(e.target.value);
    if (!newSectionId) return;
    try {
      const res = await assignSection(id, newSectionId);
      setStudent(res.data);
      flash('Section updated.');
    } catch (err) {
      flash(err.response?.data?.error ?? 'Failed to update section', true);
    }
  };

  // ── Render ─────────────────────────────────────────────────────────────────

  if (loading) return <LoadingSpinner className="h-64" />;
  if (error)   return <p className="text-red-500 text-sm p-4">{error}</p>;
  if (!student) return null;

  return (
    <div className="max-w-3xl">
      {/* Back */}
      <Link
        to="/students"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-800 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Students
      </Link>

      {/* Flash messages */}
      {actionMsg && (
        <div className="mb-4 bg-green-50 border border-green-200 rounded-lg px-4 py-3">
          <p className="text-sm text-green-700">{actionMsg}</p>
        </div>
      )}
      {actionError && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          <p className="text-sm text-red-600">{actionError}</p>
        </div>
      )}

      {/* Header card */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 mb-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-primary-100 flex items-center justify-center
              text-primary-700 font-bold text-xl">
              {student.firstName[0]}{student.lastName[0]}
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">{student.fullName}</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 font-mono">{student.studentCode}</p>
              <div className="flex gap-2 mt-1.5">
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  student.active ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-600'
                }`}>
                  {student.active ? 'Active' : 'Inactive'}
                </span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  student.hasLoginAccount ? 'bg-green-100 text-green-700' : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
                }`}>
                  {student.hasLoginAccount ? 'Has Portal Access' : 'No Portal Access'}
                </span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <button
              onClick={() => setEditOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 text-sm border border-gray-300 dark:border-gray-700
                rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-gray-700 dark:text-gray-300"
            >
              <Edit2 className="w-4 h-4" />
              Edit
            </button>
            {!student.hasLoginAccount && (
              <button
                onClick={() => setLoginOpen(true)}
                className="flex items-center gap-1.5 px-3 py-2 text-sm border border-gray-300 dark:border-gray-700
                  rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-gray-700 dark:text-gray-300"
              >
                <Key className="w-4 h-4" />
                Give Login
              </button>
            )}
            {student.active && (
              <button
                onClick={handleDeactivate}
                className="flex items-center gap-1.5 px-3 py-2 text-sm border border-red-200
                  rounded-lg hover:bg-red-50 transition-colors text-red-600"
              >
                <UserX className="w-4 h-4" />
                Deactivate
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Personal Info */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
          <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-3">
            Personal
          </h3>
          <InfoRow label="Date of Birth" value={formatDate(student.dateOfBirth)} />
          <InfoRow label="Gender" value={student.gender} />
          <InfoRow label="Address" value={student.address} />
        </div>

        {/* Parent Info */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
          <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-3">
            Parent / Guardian
          </h3>
          <InfoRow label="Name"  value={student.parentName} />
          <InfoRow label="Phone" value={student.parentPhone} />
          <InfoRow label="Email" value={student.parentEmail} />
        </div>

        {/* Academic */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 col-span-2">
          <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-3">
            Academic
          </h3>
          <div className="flex items-center py-2.5 border-b border-gray-100 dark:border-gray-800">
            <span className="w-36 text-sm text-gray-500 dark:text-gray-400 flex-shrink-0">Section</span>
            <select
              defaultValue={student.sectionId ?? ''}
              onChange={handleAssignSection}
              className="text-sm font-medium text-gray-900 dark:text-gray-100 border-0 bg-transparent outline-none
                cursor-pointer hover:text-primary-600 -ml-1 px-1 rounded"
            >
              <option value="">— Not assigned —</option>
              {sections.map((sec) => (
                <option key={sec.id} value={sec.id}>
                  {sec.schoolClassName} – {sec.name} ({sec.academicYearName})
                </option>
              ))}
            </select>
          </div>
          <InfoRow label="Student Code" value={student.studentCode} />
        </div>
      </div>

      {/* ── Edit Modal ─────────────────────────────────────────────────────── */}
      <Modal isOpen={editOpen} onClose={() => setEditOpen(false)} title="Edit Student Details">
        <form onSubmit={editForm.handleSubmit(handleEdit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="First Name" error={editForm.formState.errors.firstName?.message} required>
              <Input {...editForm.register('firstName')} />
            </FormField>
            <FormField label="Last Name" error={editForm.formState.errors.lastName?.message} required>
              <Input {...editForm.register('lastName')} />
            </FormField>
            <FormField label="Date of Birth" error={editForm.formState.errors.dateOfBirth?.message} required>
              <Input {...editForm.register('dateOfBirth')} type="date" />
            </FormField>
            <FormField label="Gender" error={editForm.formState.errors.gender?.message} required>
              <select {...editForm.register('gender')}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-900
                  outline-none focus:border-primary-500">
                <option value="">Select</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </FormField>
            <FormField label="Address" className="col-span-2">
              <Input {...editForm.register('address')} />
            </FormField>
            <FormField label="Parent Name" error={editForm.formState.errors.parentName?.message} required>
              <Input {...editForm.register('parentName')} />
            </FormField>
            <FormField label="Parent Phone" error={editForm.formState.errors.parentPhone?.message} required>
              <Input {...editForm.register('parentPhone')} type="tel" />
            </FormField>
            <FormField label="Parent Email" error={editForm.formState.errors.parentEmail?.message} className="col-span-2">
              <Input {...editForm.register('parentEmail')} type="email" />
            </FormField>
          </div>

          {editForm.formState.errors.root && (
            <p className="text-sm text-red-500">{editForm.formState.errors.root.message}</p>
          )}

          <div className="flex gap-3 pt-2">
            <button type="submit"
              disabled={editForm.formState.isSubmitting}
              className="px-5 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg
                hover:bg-primary-700 disabled:opacity-60 transition-colors">
              {editForm.formState.isSubmitting ? 'Saving...' : 'Save Changes'}
            </button>
            <button type="button" onClick={() => setEditOpen(false)}
              className="px-5 py-2 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-sm rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800">
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      {/* ── Create Login Modal ─────────────────────────────────────────────── */}
      <Modal isOpen={loginOpen} onClose={() => setLoginOpen(false)} title="Create Login Account">
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          This will give <strong>{student.fullName}</strong> access to the student portal.
        </p>
        <form onSubmit={loginForm.handleSubmit(handleCreateLogin)} className="space-y-4">
          <FormField label="Username" error={loginForm.formState.errors.username?.message} required>
            <Input {...loginForm.register('username')} placeholder="ravi.kumar" autoComplete="off" />
          </FormField>
          <FormField label="Password" error={loginForm.formState.errors.password?.message} required>
            <div className="relative">
              <Input
                {...loginForm.register('password')}
                type={showPw ? 'text' : 'password'}
                placeholder="Min 6 characters"
                autoComplete="new-password"
              />
              <button type="button" onClick={() => setShowPw((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500">
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </FormField>

          {loginForm.formState.errors.root && (
            <p className="text-sm text-red-500">{loginForm.formState.errors.root.message}</p>
          )}

          <div className="flex gap-3 pt-2">
            <button type="submit"
              disabled={loginForm.formState.isSubmitting}
              className="px-5 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg
                hover:bg-primary-700 disabled:opacity-60 transition-colors">
              {loginForm.formState.isSubmitting ? 'Creating...' : 'Create Account'}
            </button>
            <button type="button" onClick={() => setLoginOpen(false)}
              className="px-5 py-2 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-sm rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800">
              Cancel
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}