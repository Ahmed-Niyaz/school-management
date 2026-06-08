import { useEffect, useState } from 'react';
import { Plus, Mail, Phone, BadgeCheck, CheckCircle, Briefcase } from 'lucide-react';
import { getTeachers, registerTeacher } from '../../api/teachers.api';
import Modal from '../../components/common/Modal';
import FormField from '../../components/common/FormField';
import Input from '../../components/common/Input';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const EMPTY_FORM = {
  firstName: '', lastName: '', employeeCode: '',
  email: '', phone: '', username: '', password: '',
};

export default function TeachersPage() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [flash, setFlash]       = useState('');
  const [pageError, setPageError] = useState('');

  const [modalOpen, setModalOpen]   = useState(false);
  const [form, setForm]             = useState(EMPTY_FORM);
  const [formError, setFormError]   = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { load(); }, []);

  const load = () =>
    getTeachers()
      .then((res) => setTeachers(res.data))
      .catch(() => setPageError('Failed to load teachers'))
      .finally(() => setLoading(false));

  const showFlash = (msg) => { setFlash(msg); setTimeout(() => setFlash(''), 3000); };

  const openAdd = () => { setForm(EMPTY_FORM); setFormError(''); setModalOpen(true); };

  const handleSubmit = async () => {
    const { firstName, lastName, employeeCode, username, password } = form;
    if (!firstName.trim() || !lastName.trim() || !employeeCode.trim() || !username.trim() || !password) {
      setFormError('Name, employee code, username and password are required');
      return;
    }
    if (password.length < 6) {
      setFormError('Password must be at least 6 characters');
      return;
    }
    setSubmitting(true); setFormError('');
    try {
      await registerTeacher(form);
      await load();
      showFlash(`Teacher "${firstName} ${lastName}" registered. They can sign in with username "${username}".`);
      setModalOpen(false);
    } catch (err) {
      setFormError(err.response?.data?.error ?? 'Failed to register teacher');
    } finally {
      setSubmitting(false);
    }
  };

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  if (loading) return <LoadingSpinner className="h-64" />;

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-gray-500 dark:text-gray-400">{teachers.length} teacher(s) on staff</p>
        <button onClick={openAdd} className="btn-primary">
          <Plus className="w-4 h-4" />
          Add Teacher
        </button>
      </div>

      {flash && (
        <div className="mb-4 bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-500/20 rounded-xl px-4 py-3 flex gap-2">
          <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-green-700 dark:text-green-300">{flash}</p>
        </div>
      )}
      {pageError && (
        <div className="mb-4 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl px-4 py-3">
          <p className="text-sm text-red-600 dark:text-red-300">{pageError}</p>
        </div>
      )}

      {teachers.length === 0 ? (
        <div className="card p-12 text-center">
          <Briefcase className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
          <p className="text-gray-500 dark:text-gray-400 text-sm">No teachers yet. Add your first teacher to give them a login.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {teachers.map((t) => (
            <div key={t.id} className="card p-5">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-primary-100 dark:bg-primary-600/20 flex items-center justify-center text-primary-700 dark:text-primary-300 font-bold">
                  {t.fullName?.[0]?.toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-gray-900 dark:text-gray-100 truncate">{t.fullName}</p>
                    {t.active && (
                      <span className="badge bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-300">
                        <BadgeCheck className="w-3 h-3" /> Active
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-medium text-gray-400 dark:text-gray-500 mt-0.5">{t.employeeCode}</p>
                  <div className="mt-2 space-y-1">
                    {t.email && (
                      <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1.5 truncate">
                        <Mail className="w-3.5 h-3.5 flex-shrink-0" /> {t.email}
                      </p>
                    )}
                    {t.phone && (
                      <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 flex-shrink-0" /> {t.phone}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Teacher" maxWidth="max-w-xl">
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="First Name" required>
              <Input value={form.firstName} onChange={set('firstName')} placeholder="Anita" />
            </FormField>
            <FormField label="Last Name" required>
              <Input value={form.lastName} onChange={set('lastName')} placeholder="Sharma" />
            </FormField>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Employee Code" required>
              <Input value={form.employeeCode} onChange={set('employeeCode')} placeholder="EMP-004" />
            </FormField>
            <FormField label="Phone">
              <Input value={form.phone} onChange={set('phone')} placeholder="98765-43210" />
            </FormField>
          </div>
          <FormField label="Email">
            <Input type="email" value={form.email} onChange={set('email')} placeholder="anita@school.edu" />
          </FormField>

          <div className="pt-2 border-t border-gray-100 dark:border-gray-800">
            <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wide mb-3 mt-3">Login credentials</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Username" required>
                <Input value={form.username} onChange={set('username')} placeholder="teacher4" />
              </FormField>
              <FormField label="Password" required>
                <Input type="password" value={form.password} onChange={set('password')} placeholder="Min. 6 characters" />
              </FormField>
            </div>
          </div>

          {formError && <p className="text-sm text-red-500">{formError}</p>}

          <div className="flex gap-3 pt-2">
            <button onClick={handleSubmit} disabled={submitting} className="btn-primary">
              {submitting ? 'Registering...' : 'Register Teacher'}
            </button>
            <button onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
