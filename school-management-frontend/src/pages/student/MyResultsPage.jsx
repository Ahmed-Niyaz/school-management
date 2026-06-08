import { useEffect, useState } from 'react';
import { getMyReportCard } from '../../api/marks.api';
import ReportCardView from '../marks/ReportCardView';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function MyResultsPage() {
  const [reportCard, setReportCard] = useState(null);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');

  useEffect(() => {
    getMyReportCard()
      .then((r) => setReportCard(r.data))
      .catch(() => setError('Failed to load your results'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner className="h-64" />;
  if (error)   return (
    <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3">
      <p className="text-sm text-red-600">{error}</p>
    </div>
  );

  return (
    <div className="max-w-3xl">
      <ReportCardView reportCard={reportCard} />
    </div>
  );
}