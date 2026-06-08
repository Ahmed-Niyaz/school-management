package com.sms.service;

import com.sms.dto.request.MarkEntryRequest;
import com.sms.dto.response.MarkResponse;
import com.sms.dto.response.ReportCardResponse;
import com.sms.dto.response.StudentExamResultResponse;
import com.sms.entity.*;
import com.sms.exception.ResourceNotFoundException;
import com.sms.repository.*;
import com.sms.util.GradeCalculator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class MarkService {

    private final MarkRepository    markRepository;
    private final ExamRepository    examRepository;
    private final StudentRepository studentRepository;
    private final SubjectRepository subjectRepository;

    // ── Enter / update marks for one student across all subjects in one exam ──

    public StudentExamResultResponse enterMarks(Long examId, Long studentId,
                                                MarkEntryRequest request) {
        Exam exam = findExamById(examId);
        Student student = findStudentById(studentId);

        for (MarkEntryRequest.SubjectMarkEntry entry : request.getMarks()) {
            Subject subject = subjectRepository.findById(entry.getSubjectId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Subject not found: " + entry.getSubjectId()));

            if (entry.getMarksObtained() > exam.getTotalMarks()) {
                throw new IllegalArgumentException(
                        subject.getName() + ": marks obtained (" + entry.getMarksObtained()
                                + ") exceed total marks (" + exam.getTotalMarks() + ")");
            }

            double pct = (entry.getMarksObtained() / exam.getTotalMarks()) * 100;

            // Upsert: update if exists, create if not
            Mark mark = markRepository
                    .findByExam_IdAndStudent_IdAndSubject_Id(examId, studentId, entry.getSubjectId())
                    .orElse(Mark.builder().exam(exam).student(student).subject(subject).build());

            mark.setMarksObtained(entry.getMarksObtained());
            mark.setMaxMarks(exam.getTotalMarks());
            mark.setGrade(GradeCalculator.calculateGrade(pct));
            mark.setPassed(entry.getMarksObtained() >= exam.getPassingMarks());

            markRepository.save(mark);
        }

        return getStudentExamResult(examId, studentId);
    }

    // ── Result views ──────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public StudentExamResultResponse getStudentExamResult(Long examId, Long studentId) {
        Exam exam       = findExamById(examId);
        Student student = findStudentById(studentId);
        List<Mark> marks = markRepository.findByExam_IdAndStudent_Id(examId, studentId);
        return buildStudentResult(student, exam, marks);
    }

    @Transactional(readOnly = true)
    public List<StudentExamResultResponse> getExamResults(Long examId) {
        Exam exam = findExamById(examId);
        return studentRepository.findBySection_Id(exam.getSection().getId()).stream()
                .map(student -> {
                    List<Mark> marks = markRepository.findByExam_IdAndStudent_Id(
                            examId, student.getId());
                    return buildStudentResult(student, exam, marks);
                })
                .collect(Collectors.toList());
    }

    // ── Report card ───────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public ReportCardResponse getReportCard(Long studentId) {
        Student student = findStudentById(studentId);

        if (student.getSection() == null) {
            throw new ResourceNotFoundException("Student is not assigned to any section");
        }

        List<Exam> exams = examRepository
                .findBySection_IdOrderByExamDateAsc(student.getSection().getId());

        List<ReportCardResponse.ExamResultEntry> examResults = exams.stream()
                .map(exam -> {
                    List<Mark> marks = markRepository
                            .findByExam_IdAndStudent_Id(exam.getId(), studentId);
                    return buildExamEntry(exam, marks);
                })
                .collect(Collectors.toList());

        return ReportCardResponse.builder()
                .studentId(studentId)
                .studentCode(student.getStudentCode())
                .studentName(student.getFullName())
                .sectionName(student.getSection().getDisplayName())
                .academicYear(student.getSection().getAcademicYear().getName())
                .examResults(examResults)
                .build();
    }

    // ── Student self-view ─────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public ReportCardResponse getMyReportCard(User user) {
        Student student = studentRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No student profile linked to this account"));
        return getReportCard(student.getId());
    }

    @Transactional(readOnly = true)
    public StudentExamResultResponse getMyExamResult(Long examId, User user) {
        Student student = studentRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No student profile linked to this account"));
        return getStudentExamResult(examId, student.getId());
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private StudentExamResultResponse buildStudentResult(Student student, Exam exam,
                                                         List<Mark> marks) {
        List<MarkResponse> markResponses = marks.stream()
                .map(this::toMarkResponse).collect(Collectors.toList());

        double totalObtained = marks.stream().mapToDouble(Mark::getMarksObtained).sum();
        double totalMax      = marks.isEmpty() ? 0 : exam.getTotalMarks() * marks.size();
        double pct           = totalMax > 0
                ? Math.round((totalObtained / totalMax * 100) * 100.0) / 100.0 : 0.0;
        boolean allPassed    = !marks.isEmpty()
                && marks.stream().allMatch(m -> Boolean.TRUE.equals(m.getPassed()));

        return StudentExamResultResponse.builder()
                .studentId(student.getId())
                .studentCode(student.getStudentCode())
                .studentName(student.getFullName())
                .examId(exam.getId())
                .examName(exam.getName())
                .examDate(exam.getExamDate())
                .subjectMarks(markResponses)
                .totalMarksObtained(totalObtained)
                .totalMaxMarks(totalMax)
                .percentage(pct)
                .overallGrade(totalMax > 0 ? GradeCalculator.calculateGrade(pct) : null)
                .passed(allPassed)
                .build();
    }

    private ReportCardResponse.ExamResultEntry buildExamEntry(Exam exam, List<Mark> marks) {
        List<MarkResponse> markResponses = marks.stream()
                .map(this::toMarkResponse).collect(Collectors.toList());

        double totalObtained = marks.stream().mapToDouble(Mark::getMarksObtained).sum();
        double totalMax      = marks.isEmpty() ? 0 : exam.getTotalMarks() * marks.size();
        double pct           = totalMax > 0
                ? Math.round((totalObtained / totalMax * 100) * 100.0) / 100.0 : 0.0;
        boolean allPassed    = !marks.isEmpty()
                && marks.stream().allMatch(m -> Boolean.TRUE.equals(m.getPassed()));

        return ReportCardResponse.ExamResultEntry.builder()
                .examId(exam.getId())
                .examName(exam.getName())
                .examDate(exam.getExamDate())
                .subjectMarks(markResponses)
                .totalMarksObtained(totalObtained)
                .totalMaxMarks(totalMax)
                .percentage(pct)
                .overallGrade(totalMax > 0 ? GradeCalculator.calculateGrade(pct) : null)
                .passed(allPassed)
                .build();
    }

    private MarkResponse toMarkResponse(Mark m) {
        return MarkResponse.builder()
                .id(m.getId())
                .subjectId(m.getSubject().getId())
                .subjectName(m.getSubject().getName())
                .subjectCode(m.getSubject().getCode())
                .marksObtained(m.getMarksObtained())
                .maxMarks(m.getMaxMarks())
                .grade(m.getGrade())
                .passed(m.getPassed())
                .build();
    }

    private Exam findExamById(Long id) {
        return examRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Exam not found: " + id));
    }

    private Student findStudentById(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + id));
    }
}
