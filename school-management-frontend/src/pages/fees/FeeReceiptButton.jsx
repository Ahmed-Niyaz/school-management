import { useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { downloadElementAsPdf } from '../../utils/pdf';
import FeeReceiptPdfTemplate from './FeeReceiptPdfTemplate';

// Self-contained per-row receipt download (renders its own off-screen template).
export default function FeeReceiptButton({ payment, compact = false }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);

  const handle = async () => {
    setBusy(true);
    try {
      await downloadElementAsPdf(ref.current, `Receipt_${payment.receiptNumber}.pdf`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button
        onClick={handle}
        disabled={busy}
        title="Download receipt"
        className={compact
          ? 'inline-flex items-center gap-1 text-xs font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 disabled:opacity-50'
          : 'btn-secondary'}
      >
        <Download className="w-3.5 h-3.5" />
        {busy ? '…' : 'Receipt'}
      </button>

      <div style={{ position: 'fixed', left: -10000, top: 0, pointerEvents: 'none' }} aria-hidden>
        <FeeReceiptPdfTemplate ref={ref} payment={payment} />
      </div>
    </>
  );
}
