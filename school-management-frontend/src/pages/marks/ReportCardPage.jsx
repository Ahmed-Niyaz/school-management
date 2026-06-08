import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getReportCard } from '../../api/marks.api';
import ReportCardView from './ReportCardView';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function ReportCardPage() {
  const { studentId } = useParams();
  const [reportCard, setReportCard] = useState(null);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');

  useEffect(() => {
    getReportCard(studentId)
      .then((r) => setReportCard(r.data))
      .catch(() => setError('Failed to load report card'))
      .finally(() => setLoading(false));
  }, [studentId]);

  if (loading) return <LoadingSpinner className="h-64" />;
  if (error)   return <p className="text-red-500 text-sm p-4">{error}</p>;

  return (
    <div className="max-w-3xl">
      <Link to="/students"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400
          hover:text-gray-800 mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Back to Students
      </Link>
      <ReportCardView reportCard={reportCard} />
    </div>
  );
}