import { useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { gradeBadge, formatDate } from '../../utils/helpers';
import { downloadElementAsPdf } from '../../utils/pdf';
import ReportCardPdfTemplate from './ReportCardPdfTemplate';

function ExamCard({ result }) {
  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">
      {/* Exam header */}
      <div className={`px-5 py-3 flex items-center justify-between border-b ${
        result.passed
          ? 'bg-green-50 border-green-100 dark:bg-green-500/10 dark:border-green-500/20'
          : 'bg-red-50 border-red-100 dark:bg-red-500/10 dark:border-red-500/20'
      }`}>
        <div>
          <p className="font-semibold text-gray-900 dark:text-gray-100">{result.examName}</p>
          {result.examDate && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{formatDate(result.examDate)}</p>
          )}
        </div>
        <div className="flex items-center gap-3 text-sm">
          <div className="text-right">
            <p className="font-bold text-gray-900 dark:text-gray-100">
              {result.totalMarksObtained}/{result.totalMaxMarks}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Total</p>
          </div>
          <div className="text-right">
            <p className={`font-bold ${
              result.percentage >= 75 ? 'text-green-600' :
              result.percentage >= 50 ? 'text-yellow-600' : 'text-red-500'
            }`}>
              {result.percentage}%
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Score</p>
          </div>
          <div className="flex flex-col items-center gap-1">
            {result.overallGrade && (
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full
                ${gradeBadge(result.overallGrade)}`}>
                {result.overallGrade}
              </span>
            )}
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
              result.passed
                ? 'bg-green-100 text-green-700'
                : 'bg-red-100 text-red-600'
            }`}>
              {result.passed ? 'PASS' : 'FAIL'}
            </span>
          </div>
        </div>
      </div>

      {/* Subject breakdown */}
      {result.subjectMarks.length > 0 ? (
        <div className="overflow-x-auto"><table className="w-full text-sm min-w-[640px]">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800">
              <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                Subject
              </th>
              <th className="text-center px-4 py-2.5 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                Marks
              </th>
              <th className="text-center px-4 py-2.5 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                Grade
              </th>
              <th className="text-center px-4 py-2.5 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {result.subjectMarks.map((m) => (
              <tr key={m.subjectId}
                className={`hover:bg-gray-50 dark:hover:bg-gray-800 ${!m.passed ? 'bg-red-50/40 dark:bg-red-500/10' : ''}`}>
                <td className="px-4 py-2.5 font-medium text-gray-800 dark:text-gray-100">
                  {m.subjectName}
                  <span className="ml-1.5 text-xs text-gray-400 dark:text-gray-500 font-mono">({m.subjectCode})</span>
                </td>
                <td className="text-center px-4 py-2.5">
                  <span className="font-semibold text-gray-900 dark:text-gray-100">{m.marksObtained}</span>
                  <span className="text-gray-400 dark:text-gray-500 text-xs">/{m.maxMarks}</span>
                </td>
                <td className="text-center px-4 py-2.5">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full
                    ${gradeBadge(m.grade)}`}>
                    {m.grade ?? '—'}
                  </span>
                </td>
                <td className="text-center px-4 py-2.5">
                  <span className={`text-xs font-semibold ${
                    m.passed ? 'text-green-600' : 'text-red-500'
                  }`}>
                    {m.passed ? '✓ Pass' : '✗ Fail'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
      ) : (
        <p className="text-sm text-gray-400 dark:text-gray-500 px-5 py-4">No marks entered yet.</p>
      )}
    </div>
  );
}

export default function ReportCardView({ reportCard }) {
  const pdfRef = useRef(null);
  const [downloading, setDownloading] = useState(false);

  if (!reportCard) return null;

  const overallPassed = reportCard.examResults.filter((r) => r.passed).length;
  const total         = reportCard.examResults.length;

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const safeName = reportCard.studentName.replace(/\s+/g, '_');
      await downloadElementAsPdf(pdfRef.current, `Report_Card_${safeName}.pdf`);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div>
      {/* Action bar */}
      <div className="flex justify-end mb-4">
        <button onClick={handleDownload} disabled={downloading} className="btn-primary">
          <Download className="w-4 h-4" />
          {downloading ? 'Generating…' : 'Download PDF'}
        </button>
      </div>

      {/* Off-screen printable template captured for the PDF */}
      <div style={{ position: 'fixed', left: -10000, top: 0, pointerEvents: 'none' }} aria-hidden>
        <ReportCardPdfTemplate ref={pdfRef} reportCard={reportCard} />
      </div>

      {/* Student header */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 mb-5">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-primary-100 flex items-center justify-center
            text-primary-700 font-bold text-xl">
            {reportCard.studentName.split(' ').map((n) => n[0]).join('').slice(0, 2)}
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">{reportCard.studentName}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-mono">{reportCard.studentCode}</p>
            <div className="flex gap-2 mt-1.5">
              <span className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-2 py-0.5 rounded-full">
                {reportCard.sectionName}
              </span>
              <span className="text-xs bg-primary-100 text-primary-700 px-2 py-0.5 rounded-full">
                {reportCard.academicYear}
              </span>
            </div>
          </div>
          {total > 0 && (
            <div className="ml-auto text-right">
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{overallPassed}/{total}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Exams Passed</p>
            </div>
          )}
        </div>
      </div>

      {/* Exam results */}
      {reportCard.examResults.length === 0 ? (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-12 text-center">
          <p className="text-gray-500 dark:text-gray-400 text-sm">No exam results yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reportCard.examResults.map((result) => (
            <ExamCard key={result.examId} result={result} />
          ))}
        </div>
      )}
    </div>
  );
}