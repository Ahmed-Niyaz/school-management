import { forwardRef } from 'react';
import { formatDate } from '../../utils/helpers';
import { SCHOOL_NAME, SCHOOL_TAGLINE, PRINCIPAL_NAME } from '../../config/brand';

// A clean, print-friendly A4 report card. Light-only inline styles so it
// captures correctly to PDF regardless of the app's light/dark theme.
const ReportCardPdfTemplate = forwardRef(({ reportCard }, ref) => {
  if (!reportCard) return null;

  const ink = '#111827';
  const muted = '#6b7280';
  const line = '#e5e7eb';
  const brand = '#4f46e5';

  const th = {
    textAlign: 'left', padding: '8px 10px', fontSize: 11, color: muted,
    textTransform: 'uppercase', letterSpacing: '0.04em', borderBottom: `1px solid ${line}`,
  };
  const td = { padding: '8px 10px', fontSize: 13, color: ink, borderBottom: `1px solid ${line}` };

  return (
    <div
      ref={ref}
      style={{
        width: 760, padding: 40, background: '#fff', color: ink,
        fontFamily: 'Inter, Arial, sans-serif', boxSizing: 'border-box',
      }}
    >
      {/* School header */}
      <div style={{ textAlign: 'center', borderBottom: `2px solid ${brand}`, paddingBottom: 16, marginBottom: 20 }}>
        <div style={{ fontSize: 24, fontWeight: 800, color: brand, letterSpacing: '-0.01em' }}>{SCHOOL_NAME}</div>
        <div style={{ fontSize: 12, color: muted, marginTop: 2 }}>{SCHOOL_TAGLINE}</div>
        <div style={{ fontSize: 14, fontWeight: 700, marginTop: 12, letterSpacing: '0.08em', color: ink }}>
          STUDENT REPORT CARD
        </div>
      </div>

      {/* Student details */}
      <table style={{ width: '100%', marginBottom: 22, borderCollapse: 'collapse' }}>
        <tbody>
          <tr>
            <td style={{ fontSize: 13, padding: '3px 0' }}><strong>Name:</strong> {reportCard.studentName}</td>
            <td style={{ fontSize: 13, padding: '3px 0' }}><strong>Admission No:</strong> {reportCard.studentCode}</td>
          </tr>
          <tr>
            <td style={{ fontSize: 13, padding: '3px 0' }}><strong>Class / Section:</strong> {reportCard.sectionName}</td>
            <td style={{ fontSize: 13, padding: '3px 0' }}><strong>Academic Year:</strong> {reportCard.academicYear}</td>
          </tr>
        </tbody>
      </table>

      {/* Exams */}
      {reportCard.examResults.map((exam) => (
        <div key={exam.examId} style={{ marginBottom: 22, breakInside: 'avoid' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: ink }}>{exam.examName}</div>
            <div style={{ fontSize: 12, color: muted }}>{exam.examDate ? formatDate(exam.examDate) : ''}</div>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', border: `1px solid ${line}` }}>
            <thead>
              <tr>
                <th style={th}>Subject</th>
                <th style={{ ...th, textAlign: 'center' }}>Marks</th>
                <th style={{ ...th, textAlign: 'center' }}>Grade</th>
                <th style={{ ...th, textAlign: 'center' }}>Result</th>
              </tr>
            </thead>
            <tbody>
              {exam.subjectMarks.map((m) => (
                <tr key={m.subjectId}>
                  <td style={td}>{m.subjectName} <span style={{ color: muted, fontSize: 11 }}>({m.subjectCode})</span></td>
                  <td style={{ ...td, textAlign: 'center' }}>{m.marksObtained}<span style={{ color: muted }}>/{m.maxMarks}</span></td>
                  <td style={{ ...td, textAlign: 'center', fontWeight: 700 }}>{m.grade ?? '—'}</td>
                  <td style={{ ...td, textAlign: 'center', color: m.passed ? '#16a34a' : '#dc2626', fontWeight: 600 }}>
                    {m.passed ? 'Pass' : 'Fail'}
                  </td>
                </tr>
              ))}
              <tr>
                <td style={{ ...td, fontWeight: 700, background: '#f9fafb' }}>Total</td>
                <td style={{ ...td, textAlign: 'center', fontWeight: 700, background: '#f9fafb' }}>
                  {exam.totalMarksObtained}/{exam.totalMaxMarks}
                </td>
                <td style={{ ...td, textAlign: 'center', fontWeight: 700, background: '#f9fafb' }}>{exam.overallGrade ?? '—'}</td>
                <td style={{ ...td, textAlign: 'center', fontWeight: 700, background: '#f9fafb', color: brand }}>
                  {exam.percentage}%
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      ))}

      {/* Footer */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 48 }}>
        <div style={{ textAlign: 'center', fontSize: 12, color: muted }}>
          <div style={{ borderTop: `1px solid ${ink}`, width: 160, paddingTop: 4 }}>Class Teacher</div>
        </div>
        <div style={{ textAlign: 'center', fontSize: 12, color: muted }}>
          <div style={{ fontWeight: 600, color: ink, marginBottom: 4 }}>{PRINCIPAL_NAME}</div>
          <div style={{ borderTop: `1px solid ${ink}`, width: 160, paddingTop: 4 }}>Principal</div>
        </div>
      </div>
      <div style={{ fontSize: 10, color: muted, textAlign: 'center', marginTop: 24 }}>
        This is a computer-generated report card from {SCHOOL_NAME}.
      </div>
    </div>
  );
});

ReportCardPdfTemplate.displayName = 'ReportCardPdfTemplate';
export default ReportCardPdfTemplate;
