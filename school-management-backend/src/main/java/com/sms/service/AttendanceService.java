package com.sms.service;

import com.sms.dto.request.AttendanceMarkRequest;
import com.sms.dto.request.AttendanceUpdateRequest;
import com.sms.dto.response.AttendanceResponse;
import com.sms.dto.response.AttendanceSummaryResponse;
import com.sms.entity.*;
import com.sms.exception.ResourceNotFoundException;
import com.sms.repository.AttendanceRepository;
import com.sms.repository.SectionRepository;
import com.sms.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final SectionRepository sectionRepository;
    private final StudentRepository studentRepository;

    // ── Mark attendance (bulk) ────────────────────────────────────────────────
    // Upsert: updates existing records for the date, creates new ones if absent.
    // Teachers can re-mark the same date without errors.

    public List<AttendanceResponse> markAttendance(AttendanceMarkRequest request, User markedBy) {
        if (request.getDate().isAfter(LocalDate.now())) {
            throw new IllegalArgumentException("Cannot mark attendance for a future date");
        }

        Section section = sectionRepository.findById(request.getSectionId())
                .orElseThrow(() -> new ResourceNotFoundException("Section not found: " + request.getSectionId()));

        List<Attendance> saved = new ArrayList<>();

        for (AttendanceMarkRequest.AttendanceEntry entry : request.getAttendanceList()) {
            Student student = studentRepository.findById(entry.getStudentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + entry.getStudentId()));

            // Update existing record if already marked for this date, otherwise create
            Attendance attendance = attendanceRepository
                    .findByStudent_IdAndDate(entry.getStudentId(), request.getDate())
                    .orElse(Attendance.builder()
                            .student(student)
                            .section(section)
                            .date(request.getDate())
                            .build());

            attendance.setStatus(entry.getStatus());
            attendance.setRemarks(entry.getRemarks());
            attendance.setMarkedBy(markedBy);

            saved.add(attendanceRepository.save(attendance));
        }

        return saved.stream().map(this::toResponse).collect(Collectors.toList());
    }

    // ── Update single record ──────────────────────────────────────────────────

    public AttendanceResponse update(Long id, AttendanceUpdateRequest request, User updatedBy) {
        Attendance attendance = attendanceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Attendance record not found: " + id));
        attendance.setStatus(request.getStatus());
        attendance.setRemarks(request.getRemarks());
        attendance.setMarkedBy(updatedBy);
        return toResponse(attendanceRepository.save(attendance));
    }

    // ── Section views ─────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<AttendanceResponse> getSectionAttendanceByDate(Long sectionId, LocalDate date) {
        if (!sectionRepository.existsById(sectionId)) {
            throw new ResourceNotFoundException("Section not found: " + sectionId);
        }
        return attendanceRepository.findBySection_IdAndDate(sectionId, date)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<AttendanceSummaryResponse> getSectionSummary(Long sectionId,
                                                             LocalDate startDate, LocalDate endDate) {
        if (!sectionRepository.existsById(sectionId)) {
            throw new ResourceNotFoundException("Section not found: " + sectionId);
        }
        return studentRepository.findBySection_Id(sectionId).stream()
                .map(student -> {
                    List<Attendance> records = attendanceRepository
                            .findByStudent_IdAndDateBetweenOrderByDateDesc(student.getId(), startDate, endDate);
                    return buildSummary(student, records, startDate, endDate);
                })
                .collect(Collectors.toList());
    }

    // ── Student views (admin/teacher) ─────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<AttendanceResponse> getStudentAttendance(Long studentId,
                                                         LocalDate startDate, LocalDate endDate) {
        if (!studentRepository.existsById(studentId)) {
            throw new ResourceNotFoundException("Student not found: " + studentId);
        }
        if (startDate != null && endDate != null) {
            return attendanceRepository.findByStudent_IdAndDateBetweenOrderByDateDesc(studentId, startDate, endDate)
                    .stream().map(this::toResponse).collect(Collectors.toList());
        }
        return attendanceRepository.findByStudent_IdOrderByDateDesc(studentId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public AttendanceSummaryResponse getStudentSummary(Long studentId,
                                                       LocalDate startDate, LocalDate endDate) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + studentId));
        List<Attendance> records = attendanceRepository
                .findByStudent_IdAndDateBetweenOrderByDateDesc(studentId, startDate, endDate);
        return buildSummary(student, records, startDate, endDate);
    }

    // ── Student self-view ─────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<AttendanceResponse> getMyAttendance(User user) {
        Student student = getStudentFromUser(user);
        return attendanceRepository.findByStudent_IdOrderByDateDesc(student.getId())
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public AttendanceSummaryResponse getMySummary(User user, LocalDate startDate, LocalDate endDate) {
        Student student = getStudentFromUser(user);
        List<Attendance> records = attendanceRepository
                .findByStudent_IdAndDateBetweenOrderByDateDesc(student.getId(), startDate, endDate);
        return buildSummary(student, records, startDate, endDate);
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private Student getStudentFromUser(User user) {
        return studentRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No student profile linked to this account"));
    }

    private AttendanceSummaryResponse buildSummary(Student student, List<Attendance> records,
                                                   LocalDate startDate, LocalDate endDate) {
        int total   = records.size();
        int present = count(records, AttendanceStatus.PRESENT);
        int absent  = count(records, AttendanceStatus.ABSENT);
        int late    = count(records, AttendanceStatus.LATE);
        int halfDay = count(records, AttendanceStatus.HALF_DAY);

        // Present + Late both count as attended for percentage calculation
        double pct = total > 0
                ? Math.round(((present + late) * 100.0 / total) * 100.0) / 100.0
                : 0.0;

        return AttendanceSummaryResponse.builder()
                .studentId(student.getId())
                .studentCode(student.getStudentCode())
                .studentName(student.getFullName())
                .startDate(startDate)
                .endDate(endDate)
                .totalDays(total)
                .presentDays(present)
                .absentDays(absent)
                .lateDays(late)
                .halfDayDays(halfDay)
                .attendancePercentage(pct)
                .build();
    }

    private int count(List<Attendance> records, AttendanceStatus status) {
        return (int) records.stream().filter(a -> a.getStatus() == status).count();
    }

    private AttendanceResponse toResponse(Attendance a) {
        return AttendanceResponse.builder()
                .id(a.getId())
                .studentId(a.getStudent().getId())
                .studentCode(a.getStudent().getStudentCode())
                .studentName(a.getStudent().getFullName())
                .date(a.getDate())
                .status(a.getStatus().name())
                .remarks(a.getRemarks())
                .sectionId(a.getSection().getId())
                .sectionName(a.getSection().getDisplayName())
                .markedBy(a.getMarkedBy() != null ? a.getMarkedBy().getUsername() : null)
                .build();
    }
}