import { forwardRef } from 'react';
import { formatDate, formatCurrency } from '../../utils/helpers';
import { SCHOOL_NAME, SCHOOL_TAGLINE } from '../../config/brand';

// Print-friendly single-payment fee receipt. Light-only inline styles so it
// captures cleanly to PDF regardless of the app theme.
const FeeReceiptPdfTemplate = forwardRef(({ payment }, ref) => {
  if (!payment) return null;

  const ink = '#111827';
  const muted = '#6b7280';
  const line = '#e5e7eb';
  const brand = '#4f46e5';

  const label = { fontSize: 12, color: muted, marginBottom: 2 };
  const value = { fontSize: 14, color: ink, fontWeight: 600 };

  return (
    <div
      ref={ref}
      style={{
        width: 720, padding: 40, background: '#fff', color: ink,
        fontFamily: 'Inter, Arial, sans-serif', boxSizing: 'border-box',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
        borderBottom: `2px solid ${brand}`, paddingBottom: 16, marginBottom: 22 }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 800, color: brand }}>{SCHOOL_NAME}</div>
          <div style={{ fontSize: 12, color: muted, marginTop: 2 }}>{SCHOOL_TAGLINE}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 16, fontWeight: 700, letterSpacing: '0.08em' }}>FEE RECEIPT</div>
          <div style={{ fontSize: 12, color: muted, marginTop: 4 }}>No. {payment.receiptNumber}</div>
        </div>
      </div>

      {/* Meta */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <div style={label}>Received From</div>
          <div style={value}>{payment.studentName}</div>
          <div style={{ fontSize: 12, color: muted }}>{payment.studentCode}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={label}>Payment Date</div>
          <div style={value}>{formatDate(payment.paymentDate)}</div>
        </div>
      </div>

      {/* Line item */}
      <table style={{ width: '100%', borderCollapse: 'collapse', border: `1px solid ${line}` }}>
        <thead>
          <tr>
            <th style={{ textAlign: 'left', padding: '10px 12px', fontSize: 11, color: muted,
              textTransform: 'uppercase', letterSpacing: '0.04em', borderBottom: `1px solid ${line}`, background: '#f9fafb' }}>
              Particulars
            </th>
            <th style={{ textAlign: 'right', padding: '10px 12px', fontSize: 11, color: muted,
              textTransform: 'uppercase', letterSpacing: '0.04em', borderBottom: `1px solid ${line}`, background: '#f9fafb' }}>
              Amount
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style={{ padding: '12px', fontSize: 14, color: ink, borderBottom: `1px solid ${line}` }}>
              {payment.feeType}
              {payment.remarks ? <span style={{ color: muted, fontSize: 12 }}> — {payment.remarks}</span> : null}
            </td>
            <td style={{ padding: '12px', fontSize: 14, color: ink, textAlign: 'right', borderBottom: `1px solid ${line}` }}>
              {formatCurrency(payment.amountPaid)}
            </td>
          </tr>
          <tr>
            <td style={{ padding: '12px', fontSize: 15, fontWeight: 700 }}>Total Paid</td>
            <td style={{ padding: '12px', fontSize: 15, fontWeight: 800, textAlign: 'right', color: brand }}>
              {formatCurrency(payment.amountPaid)}
            </td>
          </tr>
        </tbody>
      </table>

      {/* Payment mode */}
      <div style={{ marginTop: 16, fontSize: 13, color: ink }}>
        <span style={{ color: muted }}>Payment Mode: </span>
        <strong>{payment.paymentMode?.replace('_', ' ')}</strong>
      </div>

      {/* Footer */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 56 }}>
        <div style={{ fontSize: 12, color: muted }}>Received with thanks.</div>
        <div style={{ textAlign: 'center', fontSize: 12, color: muted }}>
          <div style={{ borderTop: `1px solid ${ink}`, width: 180, paddingTop: 4 }}>Authorised Signatory</div>
        </div>
      </div>
      <div style={{ fontSize: 10, color: muted, textAlign: 'center', marginTop: 24 }}>
        This is a computer-generated receipt from {SCHOOL_NAME}.
      </div>
    </div>
  );
});

FeeReceiptPdfTemplate.displayName = 'FeeReceiptPdfTemplate';
export default FeeReceiptPdfTemplate;
