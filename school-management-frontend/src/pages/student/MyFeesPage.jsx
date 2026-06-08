import { useEffect, useState } from 'react';
import { getMyFeeStatus, getMyPayments } from '../../api/fees.api';
import { formatCurrency, formatDate } from '../../utils/helpers';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import FeeReceiptButton from '../fees/FeeReceiptButton';

function FeeBar({ paid, total }) {
  const pct = total > 0 ? Math.min(100, Math.round((paid / total) * 100)) : 0;
  return (
    <div className="flex items-center gap-2 mt-1.5">
      <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${
            pct >= 100 ? 'bg-green-500' : pct > 50 ? 'bg-yellow-400' : 'bg-red-400'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs text-gray-500 dark:text-gray-400 w-10 text-right shrink-0">{pct}%</span>
    </div>
  );
}

export default function MyFeesPage() {
  const [feeStatus, setFeeStatus] = useState(null);
  const [payments, setPayments]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');

  useEffect(() => {
    Promise.all([getMyFeeStatus(), getMyPayments()])
      .then(([fsRes, pmRes]) => {
        setFeeStatus(fsRes.data);
        setPayments(pmRes.data);
      })
      .catch(() => setError('Failed to load your fee information'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner className="h-64" />;
  if (error)   return (
    <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3">
      <p className="text-sm text-red-600">{error}</p>
    </div>
  );
  if (!feeStatus) return null;

  const isAllPaid = feeStatus.totalBalance <= 0;

  return (
    <div className="max-w-3xl">
      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-5 py-4">
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {formatCurrency(feeStatus.totalDue)}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Annual Fees</p>
        </div>
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-5 py-4">
          <p className="text-2xl font-bold text-green-600">
            {formatCurrency(feeStatus.totalPaid)}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Total Paid</p>
        </div>
        <div className={`border rounded-xl px-5 py-4 ${
          isAllPaid
            ? 'bg-green-50 border-green-200'
            : 'bg-red-50 border-red-200'
        }`}>
          <p className={`text-2xl font-bold ${
            isAllPaid ? 'text-green-600' : 'text-red-500'
          }`}>
            {isAllPaid ? '✓ Clear' : formatCurrency(feeStatus.totalBalance)}
          </p>
          <p className={`text-sm mt-0.5 ${isAllPaid ? 'text-green-600' : 'text-red-500'}`}>
            {isAllPaid ? 'No dues pending' : 'Balance Due'}
          </p>
        </div>
      </div>

      {/* Balance due banner */}
      {!isAllPaid && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl px-5 py-3 mb-5">
          <p className="text-sm text-orange-800 font-medium">
            ⚠ You have a pending balance of {formatCurrency(feeStatus.totalBalance)}.
            Please contact the school office to make a payment.
          </p>
        </div>
      )}

      {/* Fee breakdown */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden mb-6">
        <div className="px-5 py-3 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
          <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            Fee Breakdown
            <span className="ml-2 text-xs text-gray-400 dark:text-gray-500 font-normal">
              {feeStatus.className} · {feeStatus.academicYear}
            </span>
          </p>
        </div>
        {feeStatus.feeDetails.length === 0 ? (
          <p className="text-sm text-gray-400 dark:text-gray-500 text-center px-5 py-8">
            No fee structures assigned yet.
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
                         d.balance < 0 ? 'Overpaid' : '✓ Clear'}
                      </p>
                      <p className="text-xs text-gray-400 dark:text-gray-500">
                        {d.balance > 0 ? 'Due' : 'Balance'}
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
              {payments.length} payment(s)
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
                {['Receipt', 'Fee Type', 'Amount', 'Date', 'Mode', ''].map((h, i) => (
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
                  <td className="px-4 py-3 text-right">
                    <FeeReceiptButton payment={p} compact />
                  </td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
      </div>
    </div>
  );
}