import { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, CheckCircle } from 'lucide-react';
import { getAllClasses, getAcademicYears } from '../../api/academic.api';
import {
  getFeeStructuresByClass, createFeeStructure,
  updateFeeStructure, deleteFeeStructure,
} from '../../api/fees.api';
import { formatCurrency } from '../../utils/helpers';
import Modal from '../../components/common/Modal';
import FormField from '../../components/common/FormField';
import Input from '../../components/common/Input';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const FREQ_LABEL  = { MONTHLY: 'Monthly', QUARTERLY: 'Quarterly', ANNUAL: 'Annual' };
const FREQ_MULT   = { MONTHLY: 12, QUARTERLY: 4, ANNUAL: 1 };
const COMMON_FEES = ['Tuition', 'Lab', 'Sports', 'Transport', 'Library', 'Exam Fee'];
const EMPTY = { feeType: '', amount: '', frequency: 'MONTHLY', description: '' };

export default function FeeStructuresPage() {
  const [classes, setClasses]     = useState([]);
  const [years, setYears]         = useState([]);
  const [selClass, setSelClass]   = useState('');
  const [selYear, setSelYear]     = useState('');
  const [structures, setStructures] = useState([]);
  const [loading, setLoading]     = useState(false);
  const [flash, setFlash]         = useState('');
  const [pageError, setPageError] = useState('');

  const [modal, setModal]     = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm]       = useState(EMPTY);
  const [formErr, setFormErr] = useState('');
  const [saving, setSaving]   = useState(false);

  useEffect(() => {
    Promise.all([getAllClasses(), getAcademicYears()])
      .then(([clsRes, yrRes]) => {
        setClasses(clsRes.data);
        setYears(yrRes.data);
        const cur = yrRes.data.find((y) => y.current);
        if (cur) setSelYear(String(cur.id));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!selClass || !selYear) { setStructures([]); return; }
    setLoading(true);
    getFeeStructuresByClass(selClass, selYear)
      .then((r) => setStructures(r.data))
      .catch(() => setPageError('Failed to load fee structures'))
      .finally(() => setLoading(false));
  }, [selClass, selYear]);

  const showFlash = (msg) => { setFlash(msg); setTimeout(() => setFlash(''), 3000); };

  const openAdd = () => {
    setEditItem(null); setForm(EMPTY); setFormErr(''); setModal(true);
  };
  const openEdit = (item) => {
    setEditItem(item);
    setForm({ feeType: item.feeType, amount: String(item.amount),
      frequency: item.frequency, description: item.description ?? '' });
    setFormErr(''); setModal(true);
  };

  const handleSave = async () => {
    if (!form.feeType.trim() || !form.amount) {
      setFormErr('Fee type and amount are required'); return;
    }
    if (parseFloat(form.amount) <= 0) {
      setFormErr('Amount must be greater than zero'); return;
    }
    setSaving(true); setFormErr('');
    const payload = {
      schoolClassId: Number(selClass), academicYearId: Number(selYear),
      feeType: form.feeType, amount: parseFloat(form.amount),
      frequency: form.frequency,
      description: form.description || undefined,
    };
    try {
      if (editItem) {
        const r = await updateFeeStructure(editItem.id, payload);
        setStructures((p) => p.map((s) => s.id === editItem.id ? r.data : s));
        showFlash('Fee structure updated.');
      } else {
        const r = await createFeeStructure(payload);
        setStructures((p) => [...p, r.data]);
        showFlash('Fee structure created.');
      }
      setModal(false);
    } catch (err) {
      setFormErr(err.response?.data?.error ?? 'Operation failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.feeType}" fee structure?`)) return;
    try {
      await deleteFeeStructure(item.id);
      setStructures((p) => p.filter((s) => s.id !== item.id));
      showFlash('Deleted.');
    } catch (err) {
      setPageError(err.response?.data?.error ?? 'Failed to delete');
    }
  };

  const totalAnnual = structures.reduce((sum, s) => sum + (s.annualTotal ?? 0), 0);
  const selectedClassName = classes.find((c) => String(c.id) === selClass)?.name;
  const selectedYearName  = years.find((y) => String(y.id) === selYear)?.name;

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

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center justify-between mb-5">
        <div className="flex gap-3">
          <select value={selClass} onChange={(e) => setSelClass(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-900
              outline-none focus:border-primary-500 min-w-40">
            <option value="">Select class</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <select value={selYear} onChange={(e) => setSelYear(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-900
              outline-none focus:border-primary-500 min-w-36">
            <option value="">Select year</option>
            {years.map((y) => (
              <option key={y.id} value={y.id}>
                {y.name}{y.current ? ' (Current)' : ''}
              </option>
            ))}
          </select>
        </div>
        {selClass && selYear && (
          <button onClick={openAdd}
            className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2.5
              rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors">
            <Plus className="w-4 h-4" />
            Add Fee Type
          </button>
        )}
      </div>

      {loading && <LoadingSpinner className="h-32" />}

      {!loading && selClass && selYear && structures.length === 0 && (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-12 text-center">
          <p className="text-gray-500 dark:text-gray-400 text-sm">No fee structures defined yet for this class and year.</p>
        </div>
      )}

      {!loading && structures.length > 0 && (
        <>
          {/* Summary bar */}
          <div className="bg-primary-50 border border-primary-100 rounded-xl px-5 py-3
            flex items-center justify-between mb-4">
            <p className="text-sm text-primary-800 font-medium">
              {selectedClassName} · {selectedYearName} · {structures.length} fee type(s)
            </p>
            <div className="text-right">
              <p className="text-sm text-primary-600">Total annual fees</p>
              <p className="text-lg font-bold text-primary-800">{formatCurrency(totalAnnual)}</p>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto"><table className="w-full text-sm min-w-[640px]">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
                  {['Fee Type', 'Frequency', 'Amount', 'Annual Total', 'Description', ''].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold
                      text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {structures.map((s) => (
                  <tr key={s.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">{s.feeType}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5
                        rounded-full font-medium">
                        {FREQ_LABEL[s.frequency]}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-800 dark:text-gray-100">
                      {formatCurrency(s.amount)}
                      <span className="text-xs text-gray-400 dark:text-gray-500 ml-1">
                        /{FREQ_LABEL[s.frequency].toLowerCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-gray-900 dark:text-gray-100">
                      {formatCurrency(s.annualTotal)}
                    </td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{s.description ?? '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 justify-end">
                        <button onClick={() => openEdit(s)}
                          className="p-1.5 rounded-lg text-gray-400 dark:text-gray-500 hover:text-primary-600
                            hover:bg-primary-50 transition-colors">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(s)}
                          className="p-1.5 rounded-lg text-gray-400 dark:text-gray-500 hover:text-red-600
                            hover:bg-red-50 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800">
                  <td colSpan={3} className="px-4 py-3 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Total Annual Fees
                  </td>
                  <td className="px-4 py-3 text-sm font-bold text-primary-700">
                    {formatCurrency(totalAnnual)}
                  </td>
                  <td colSpan={2} />
                </tr>
              </tfoot>
            </table></div>
          </div>
        </>
      )}

      {!selClass && (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-12 text-center">
          <p className="text-gray-500 dark:text-gray-400 text-sm">Select a class and academic year to manage fee structures.</p>
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal isOpen={modal} onClose={() => setModal(false)}
        title={editItem ? 'Edit Fee Structure' : 'Add Fee Structure'}>
        <div className="space-y-4">
          <FormField label="Fee Type" required>
            <div className="space-y-2">
              {/* Quick-pick common types */}
              <div className="flex flex-wrap gap-2">
                {COMMON_FEES.map((f) => (
                  <button key={f} type="button"
                    onClick={() => setForm((p) => ({ ...p, feeType: f }))}
                    className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${
                      form.feeType === f
                        ? 'bg-primary-100 border-primary-400 text-primary-700 font-medium'
                        : 'border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:border-primary-300 hover:text-primary-600'
                    }`}>
                    {f}
                  </button>
                ))}
              </div>
              <Input
                value={form.feeType}
                onChange={(e) => setForm((p) => ({ ...p, feeType: e.target.value }))}
                placeholder="Or type a custom fee name"
              />
            </div>
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Amount (₹)" required>
              <Input
                type="number" min="1" step="0.01"
                value={form.amount}
                onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
                placeholder="1500"
              />
            </FormField>
            <FormField label="Frequency" required>
              <select value={form.frequency}
                onChange={(e) => setForm((p) => ({ ...p, frequency: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-900
                  outline-none focus:border-primary-500">
                {Object.entries(FREQ_LABEL).map(([val, label]) => (
                  <option key={val} value={val}>{label}</option>
                ))}
              </select>
            </FormField>
          </div>

          {/* Annual total preview */}
          {form.amount && parseFloat(form.amount) > 0 && (
            <div className="bg-blue-50 border border-blue-100 rounded-lg px-4 py-2.5 flex
              items-center justify-between">
              <p className="text-sm text-blue-700">Annual total</p>
              <p className="text-sm font-bold text-blue-800">
                {formatCurrency(parseFloat(form.amount) * (FREQ_MULT[form.frequency] ?? 1))}
              </p>
            </div>
          )}

          <FormField label="Description">
            <Input
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Optional notes"
            />
          </FormField>

          {formErr && <p className="text-sm text-red-500">{formErr}</p>}

          <div className="flex gap-3 pt-2">
            <button onClick={handleSave} disabled={saving}
              className="px-5 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg
                hover:bg-primary-700 disabled:opacity-60 transition-colors">
              {saving ? 'Saving...' : editItem ? 'Update' : 'Add Fee Structure'}
            </button>
            <button onClick={() => setModal(false)}
              className="px-5 py-2 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-sm rounded-lg
                hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}