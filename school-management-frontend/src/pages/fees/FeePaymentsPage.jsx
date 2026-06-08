import { useEffect, useState, useMemo } from 'react';
import { Search, Plus, Receipt, CheckCircle } from 'lucide-react';
import { getAllStudents } from '../../api/students.api';
import {
  getStudentFeeStatus, getPaymentsByStudent,
  recordPayment, getPaymentByReceipt,
} from '../../api/fees.api';
import { formatCurrency, formatDate } from '../../utils/helpers';
import Modal from '../../components/common/Modal';
import FormField from '../../components/common/FormField';
import Input from '../../components/common/Input';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import FeeReceiptButton from './FeeReceiptButton';

const today = new Date().toISOString().split('T')[0];
const PAYMENT_MODES = [
  { value: 'CASH',             label: 'Cash' },
  { value: 'ONLINE_TRANSFER',  label: 'Online Transfer' },
  { value: 'CHEQUE',           label: 'Cheque' },
];
const EMPTY_PAYMENT = {
  feeStructureId: '', amountPaid: '',
  paymentDate: today, paymentMode: 'CASH', remarks: '',
};

// ── Fee status progress bar ───────────────────────────────────────────────────
function FeeBar({ paid, total }) {
  const pct = total > 0 ? Math.min(100, Math.round((paid / total) * 100)) : 0;
  return (
    <div className="flex items-center gap-2 mt-1">
      <div className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${
            pct >= 100 ? 'bg-green-500' : pct > 50 ? 'bg-yellow-400' : 'bg-red-400'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs text-gray-500 dark:text-gray-400 w-10 text-right">{pct}%</span>
    </div>
  );
}

export default function FeePaymentsPage() {
  const [students, setStudents]   = useState([]);
  const [studentSearch, setStudentSearch] = useState('');
  const [selStudentId, setSelStudentId]   = useState('');

  const [feeStatus, setFeeStatus]   = useState(null);
  const [payments, setPayments]     = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError]   = useState('');

  const [flash, setFlash]           = useState('');
  const [pageError, setPageError]   = useState('');

  // Record payment modal
  const [payModal, setPayModal]     = useState(false);
  const [payForm, setPayForm]       = useState(EMPTY_PAYMENT);
  const [payFormErr, setPayFormErr] = useState('');
  const [paySaving, setPaySaving]   = useState(false);
  const [lastReceipt, setLastReceipt] = useState('');

  useEffect(() => {
    getAllStudents()
      .then((r) => setStudents(r.data.filter((s) => s.active)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!selStudentId) { setFeeStatus(null); setPayments([]); return; }
    setLoadingData(true);
    setDataError('');
    Promise.all([
      getStudentFeeStatus(selStudentId),
      getPaymentsByStudent(selStudentId),
    ])
      .then(([fsRes, pmRes]) => {
        setFeeStatus(fsRes.data);
        setPayments(pmRes.data);
      })
      .catch(() => setDataError('Failed to load fee data'))
      .finally(() => setLoadingData(false));
  }, [selStudentId]);

  const showFlash = (msg) => { setFlash(msg); setTimeout(() => setFlash(''), 4000); };

  const filteredStudents = useMemo(() => {
    if (!studentSearch) return students;
    const q = studentSearch.toLowerCase();
    return students.filter(
      (s) => s.fullName.toLowerCase().includes(q) || s.studentCode.toLowerCase().includes(q)
    );
  }, [students, studentSearch]);

  // ── Payment modal ──────────────────────────────────────────────────────────
  const openPayModal = () => {
    setPayForm(EMPTY_PAYMENT); setPayFormErr(''); setLastReceipt(''); setPayModal(true);
  };

  const handleFeeStructureChange = (feeStructureId) => {
    const detail = feeStatus?.feeDetails?.find(
      (d) => String(d.feeStructureId) === String(feeStructureId)
    );
    setPayForm((p) => ({
      ...p,
      feeStructureId,
      amountPaid: detail ? String(Math.max(0, Math.round(detail.balance))) : '',
    }));
  };

  const handleRecordPayment = async () => {
    if (!payForm.feeStructureId || !payForm.amountPaid || !payForm.paymentDate) {
      setPayFormErr('Fee type, amount, and date are required'); return;
    }
    if (parseFloat(payForm.amountPaid) <= 0) {
      setPayFormErr('Amount must be greater than zero'); return;
    }
    setPaySaving(true); setPayFormErr('');
    try {
      const r = await recordPayment({
        studentId:      Number(selStudentId),
        feeStructureId: Number(payForm.feeStructureId),
        amountPaid:     parseFloat(payForm.amountPaid),
        paymentDate:    payForm.paymentDate,
        paymentMode:    payForm.paymentMode,
        remarks:        payForm.remarks || undefined,
      });
      setPayments((p) => [r.data, ...p]);
      setLastReceipt(r.data.receiptNumber);

      // Refresh fee status
      const fsRes = await getStudentFeeStatus(selStudentId);
      setFeeStatus(fsRes.data);

      setPayModal(false);
      showFlash(`Payment recorded. Receipt: ${r.data.receiptNumber}`);
    } catch (err) {
      setPayFormErr(err.response?.data?.error ?? 'Failed to record payment');
    } finally {
      setPaySaving(false);
    }
  };

  const selectedStudent = students.find((s) => String(s.id) === selStudentId);

  return (
    <div>
      {flash && (
        <div className="mb-4 bg-green-50 border border-green-200 rounded-lg px-4 py-3 flex gap-2">
          <Receipt className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-green-700">{flash}</p>
        </div>
      )}
      {pageError && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          <p className="text-sm text-red-600">{pageError}</p>
        </div>
      )}

      {/* Student selector */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5 mb-5">
        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">
          Select Student
        </p>
        <div className="flex flex-col gap-2 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
            <input
              type="text"
              placeholder="Search by name or student code..."
              value={studentSearch}
              onChange={(e) => setStudentSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-sm
                outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-200"
            />
          </div>
          <select
            value={selStudentId}
            onChange={(e) => setSelStudentId(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-900
              outline-none focus:border-primary-500"
            size={filteredStudents.length > 0 && studentSearch ? Math.min(5, filteredStudents.length + 1) : 1}
          >
            <option value="">— Choose a student —</option>
            {filteredStudents.map((s) => (
              <option key={s.id} value={s.id}>
                {s.studentCode} — {s.fullName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loadingData && <LoadingSpinner className="h-32" />}
      {dataError && <p className="text-sm text-red-500 py-4">{dataError}</p>}

      {!loadingData && feeStatus && (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-5">
            {[
              { label: 'Annual Due',  value: formatCurrency(feeStatus.totalDue),
                color: 'text-gray-900 dark:text-gray-100' },
              { label: 'Total Paid',  value: formatCurrency(feeStatus.totalPaid),
                color: 'text-green-600' },
              { label: 'Balance',     value: formatCurrency(feeStatus.totalBalance),
                color: feeStatus.totalBalance > 0 ? 'text-red-500' : 'text-green-600' },
            ].map(({ label, value, color }) => (
              <div key={label}
                className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-5 py-4">
                <p className={`text-2xl font-bold ${color}`}>{value}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{label}</p>
              </div>
            ))}
          </div>

          {/* Fee breakdown */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden mb-5">
            <div className="px-5 py-3 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 flex items-center
              justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                  {feeStatus.studentName}
                  <span className="ml-2 text-xs font-mono text-gray-400 dark:text-gray-500">
                    {feeStatus.studentCode}
                  </span>
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  {feeStatus.className} · {feeStatus.academicYear}
                </p>
              </div>
              <button
                onClick={openPayModal}
                disabled={!feeStatus.feeDetails?.length}
                className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2
                  rounded-lg text-sm font-medium hover:bg-primary-700
                  disabled:opacity-50 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Record Payment
              </button>
            </div>

            {feeStatus.feeDetails.length === 0 ? (
              <p className="text-sm text-gray-400 dark:text-gray-500 px-5 py-6 text-center">
                No fee structures defined for this student's class.
              </p>
            ) : (
              <div className="divide-y divide-gray-100 dark:divide-gray-800">
                {feeStatus.feeDetails.map((d) => (
                  <div key={d.feeStructureId} className="px-5 py-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{d.feeType}</p>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                          {d.frequency} · Annual: {formatCurrency(d.annualDue)}
                        </p>
                      </div>
                      <div className="flex gap-6 text-right">
                        <div>
                          <p className="text-sm font-medium text-green-600">
                            {formatCurrency(d.totalPaid)}
                          </p>
                          <p className="text-xs text-gray-400 dark:text-gray-500">Paid</p>
                        </div>
                        <div>
                          <p className={`text-sm font-bold ${
                            d.balance > 0 ? 'text-red-500' :
                            d.balance < 0 ? 'text-blue-600' : 'text-green-600'
                          }`}>
                            {d.balance > 0 ? formatCurrency(d.balance) :
                             d.balance < 0 ? `+${formatCurrency(Math.abs(d.balance))}` : '✓ Paid'}
                          </p>
                          <p className="text-xs text-gray-400 dark:text-gray-500">
                            {d.balance > 0 ? 'Due' : d.balance < 0 ? 'Overpaid' : 'Balance'}
                          </p>
                        </div>
                      </div>
                    </div>
                    <FeeBar paid={d.totalPaid} total={d.annualDue} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Payment history */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">
            <div className="px-5 py-3 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
              <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                Payment History
                <span className="ml-2 text-xs text-gray-400 dark:text-gray-500 font-normal">
                  {payments.length} record(s)
                </span>
              </p>
            </div>
            {payments.length === 0 ? (
              <p className="text-sm text-gray-400 dark:text-gray-500 text-center px-5 py-8">
                No payments recorded yet.
              </p>
            ) : (
              <div className="overflow-x-auto"><table className="w-full text-sm min-w-[640px]">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-gray-800">
                    {['Receipt', 'Fee Type', 'Amount', 'Date', 'Mode', 'Remarks', ''].map((h, i) => (
                      <th key={i} className="text-left px-4 py-3 text-xs font-semibold
                        text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {payments.map((p) => (
                    <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                      <td className="px-4 py-3">
                        <span className="font-mono text-xs bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300
                          px-2 py-0.5 rounded">
                          {p.receiptNumber}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-800 dark:text-gray-100">{p.feeType}</td>
                      <td className="px-4 py-3 font-semibold text-green-700">
                        {formatCurrency(p.amountPaid)}
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{formatDate(p.paymentDate)}</td>
                      <td className="px-4 py-3">
                        <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5
                          rounded-full font-medium">
                          {p.paymentMode.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{p.remarks || '—'}</td>
                      <td className="px-4 py-3 text-right">
                        <FeeReceiptButton payment={p} compact />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table></div>
            )}
          </div>
        </>
      )}

      {!selStudentId && !loadingData && (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-12 text-center">
          <p className="text-gray-500 dark:text-gray-400 text-sm">Search and select a student to view their fee status.</p>
        </div>
      )}

      {/* ── Record Payment Modal ──────────────────────────────────────── */}
      <Modal isOpen={payModal} onClose={() => setPayModal(false)}
        title={`Record Payment — ${selectedStudent?.fullName ?? ''}`}>
        <div className="space-y-4">
          <FormField label="Fee Type" required>
            <select
              value={payForm.feeStructureId}
              onChange={(e) => handleFeeStructureChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-900
                outline-none focus:border-primary-500"
            >
              <option value="">Select fee type</option>
              {feeStatus?.feeDetails?.map((d) => (
                <option key={d.feeStructureId} value={d.feeStructureId}>
                  {d.feeType}
                  {d.balance > 0 ? ` (due: ${formatCurrency(d.balance)})` : ' (paid ✓)'}
                </option>
              ))}
            </select>
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Amount (₹)" required>
              <Input
                type="number" min="1" step="0.01"
                value={payForm.amountPaid}
                onChange={(e) => setPayForm((p) => ({ ...p, amountPaid: e.target.value }))}
                placeholder="0"
              />
            </FormField>
            <FormField label="Payment Date" required>
              <Input
                type="date" max={today}
                value={payForm.paymentDate}
                onChange={(e) => setPayForm((p) => ({ ...p, paymentDate: e.target.value }))}
              />
            </FormField>
          </div>

          <FormField label="Payment Mode" required>
            <div className="flex gap-2">
              {PAYMENT_MODES.map(({ value, label }) => (
                <button key={value} type="button"
                  onClick={() => setPayForm((p) => ({ ...p, paymentMode: value }))}
                  className={`flex-1 py-2 text-sm rounded-lg border transition-colors ${
                    payForm.paymentMode === value
                      ? 'bg-primary-100 border-primary-400 text-primary-700 font-medium'
                      : 'border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:border-primary-300'
                  }`}>
                  {label}
                </button>
              ))}
            </div>
          </FormField>

          <FormField label="Remarks">
            <Input
              value={payForm.remarks}
              onChange={(e) => setPayForm((p) => ({ ...p, remarks: e.target.value }))}
              placeholder="e.g. April-June installment"
            />
          </FormField>

          {payFormErr && <p className="text-sm text-red-500">{payFormErr}</p>}

          <div className="flex gap-3 pt-2">
            <button onClick={handleRecordPayment} disabled={paySaving}
              className="flex-1 py-2.5 bg-primary-600 text-white text-sm font-semibold
                rounded-lg hover:bg-primary-700 disabled:opacity-60 transition-colors">
              {paySaving ? 'Recording...' : 'Record Payment'}
            </button>
            <button onClick={() => setPayModal(false)}
              className="px-5 py-2.5 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-sm
                rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}