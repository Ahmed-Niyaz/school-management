import { useEffect, useState } from 'react';
import { Plus, Edit2, Star, CheckCircle } from 'lucide-react';
import {
  getAcademicYears, createAcademicYear,
  updateAcademicYear, setCurrentYear,
} from '../../api/academic.api';
import Modal from '../../components/common/Modal';
import FormField from '../../components/common/FormField';
import Input from '../../components/common/Input';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate } from '../../utils/helpers';

const EMPTY_FORM = { name: '', startDate: '', endDate: '' };

export default function AcademicYearsPage() {
  const [years, setYears]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [flash, setFlash]       = useState('');
  const [pageError, setPageError] = useState('');

  // Single modal handles both add and edit
  const [modalOpen, setModalOpen]   = useState(false);
  const [editItem, setEditItem]     = useState(null);   // null = add mode
  const [form, setForm]             = useState(EMPTY_FORM);
  const [formError, setFormError]   = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { load(); }, []);

  const load = () =>
    getAcademicYears()
      .then((res) => setYears(res.data))
      .catch(() => setPageError('Failed to load academic years'))
      .finally(() => setLoading(false));

  const showFlash = (msg) => { setFlash(msg); setTimeout(() => setFlash(''), 3000); };

  const openAdd = () => {
    setEditItem(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (year) => {
    setEditItem(year);
    setForm({ name: year.name, startDate: year.startDate, endDate: year.endDate });
    setFormError('');
    setModalOpen(true);
  };

  const closeModal = () => { setModalOpen(false); setEditItem(null); };

  const handleSubmit = async () => {
    const { name, startDate, endDate } = form;
    if (!name.trim() || !startDate || !endDate) {
      setFormError('All fields are required');
      return;
    }
    if (endDate <= startDate) {
      setFormError('End date must be after start date');
      return;
    }
    setSubmitting(true);
    setFormError('');
    try {
      if (editItem) {
        const res = await updateAcademicYear(editItem.id, form);
        setYears((prev) => prev.map((y) => y.id === editItem.id ? res.data : y));
        showFlash('Academic year updated.');
      } else {
        const res = await createAcademicYear(form);
        setYears((prev) => [...prev, res.data]);
        showFlash('Academic year created.');
      }
      closeModal();
    } catch (err) {
      setFormError(err.response?.data?.error ?? 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSetCurrent = async (year) => {
    if (year.current) return;
    try {
      await setCurrentYear(year.id);
      setYears((prev) => prev.map((y) => ({ ...y, current: y.id === year.id })));
      showFlash(`${year.name} is now the current academic year.`);
    } catch (err) {
      setPageError(err.response?.data?.error ?? 'Failed to set current year');
    }
  };

  if (loading) return <LoadingSpinner className="h-64" />;

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-gray-500 dark:text-gray-400">{years.length} year(s) configured</p>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2.5
            rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Academic Year
        </button>
      </div>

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

      {years.length === 0 ? (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-12 text-center">
          <p className="text-gray-500 dark:text-gray-400 text-sm">No academic years configured yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {years.map((year) => (
            <div
              key={year.id}
              className={`bg-white dark:bg-gray-900 border rounded-xl p-5 flex items-center justify-between ${
                year.current ? 'border-primary-300 bg-primary-50/40' : 'border-gray-200 dark:border-gray-800'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-gray-900 dark:text-gray-100">{year.name}</p>
                  {year.current && (
                    <span className="text-xs bg-primary-100 text-primary-700 px-2 py-0.5
                      rounded-full font-medium">
                      Current
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                  {formatDate(year.startDate)} — {formatDate(year.endDate)}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {!year.current && (
                  <button
                    onClick={() => handleSetCurrent(year)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs border border-gray-300 dark:border-gray-700
                      rounded-lg text-gray-600 dark:text-gray-400 hover:bg-yellow-50 hover:border-yellow-300
                      hover:text-yellow-700 transition-colors"
                  >
                    <Star className="w-3.5 h-3.5" />
                    Set Current
                  </button>
                )}
                <button
                  onClick={() => openEdit(year)}
                  className="p-1.5 rounded-lg text-gray-400 dark:text-gray-500 hover:text-primary-600
                    hover:bg-primary-50 transition-colors"
                  title="Edit"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={closeModal}
        title={editItem ? 'Edit Academic Year' : 'Add Academic Year'}
      >
        <div className="space-y-4">
          <FormField label="Year Name" required>
            <Input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. 2024-25"
            />
          </FormField>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Start Date" required>
              <Input
                type="date"
                value={form.startDate}
                onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
              />
            </FormField>
            <FormField label="End Date" required>
              <Input
                type="date"
                value={form.endDate}
                onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))}
              />
            </FormField>
          </div>

          {formError && <p className="text-sm text-red-500">{formError}</p>}

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="px-5 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg
                hover:bg-primary-700 disabled:opacity-60 transition-colors"
            >
              {submitting ? 'Saving...' : editItem ? 'Update' : 'Create'}
            </button>
            <button
              onClick={closeModal}
              className="px-5 py-2 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-sm rounded-lg
                hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}