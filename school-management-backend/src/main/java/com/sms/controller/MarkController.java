package com.sms.controller;

import com.sms.dto.request.MarkEntryRequest;
import com.sms.dto.response.ReportCardResponse;
import com.sms.dto.response.StudentExamResultResponse;
import com.sms.entity.User;
import com.sms.service.MarkService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/marks")
@RequiredArgsConstructor
public class MarkController {

    private final MarkService markService;

    // Enter / update marks for one student across all subjects in one exam
    @PostMapping("/exam/{examId}/student/{studentId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<StudentExamResultResponse> enterMarks(
            @PathVariable Long examId,
            @PathVariable Long studentId,
            @Valid @RequestBody MarkEntryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(markService.enterMarks(examId, studentId, request));
    }

    // All students' results for an exam
    @GetMapping("/exam/{examId}/results")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<List<StudentExamResultResponse>> getExamResults(
            @PathVariable Long examId) {
        return ResponseEntity.ok(markService.getExamResults(examId));
    }

    // One student's result in a specific exam
    @GetMapping("/exam/{examId}/student/{studentId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<StudentExamResultResponse> getStudentExamResult(
            @PathVariable Long examId,
            @PathVariable Long studentId) {
        return ResponseEntity.ok(markService.getStudentExamResult(examId, studentId));
    }

    // Full report card for a student (all exams)
    @GetMapping("/student/{studentId}/report-card")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<ReportCardResponse> getReportCard(@PathVariable Long studentId) {
        return ResponseEntity.ok(markService.getReportCard(studentId));
    }

    // Student views own result in a specific exam
    @GetMapping("/me/exam/{examId}")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<StudentExamResultResponse> myExamResult(
            @PathVariable Long examId,
            Authentication authentication) {
        return ResponseEntity.ok(markService.getMyExamResult(
                examId, (User) authentication.getPrincipal()));
    }

    // Student views own full report card
    @GetMapping("/me/report-card")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ReportCardResponse> myReportCard(Authentication authentication) {
        return ResponseEntity.ok(markService.getMyReportCard(
                (User) authentication.getPrincipal()));
    }
}