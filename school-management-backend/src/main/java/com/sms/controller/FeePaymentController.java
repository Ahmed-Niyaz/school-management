package com.sms.controller;

import com.sms.dto.request.FeePaymentCreateRequest;
import com.sms.dto.response.FeePaymentResponse;
import com.sms.dto.response.StudentFeeStatusResponse;
import com.sms.entity.User;
import com.sms.service.FeePaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/fee-payments")
@RequiredArgsConstructor
public class FeePaymentController {

    private final FeePaymentService feePaymentService;

    // Record a new payment
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<FeePaymentResponse> record(
            @Valid @RequestBody FeePaymentCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(feePaymentService.recordPayment(request));
    }

    // All payments for a student
    @GetMapping("/student/{studentId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<FeePaymentResponse>> getByStudent(
            @PathVariable Long studentId) {
        return ResponseEntity.ok(feePaymentService.getByStudent(studentId));
    }

    // Fee status (dues) for a student
    @GetMapping("/student/{studentId}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<StudentFeeStatusResponse> getFeeStatus(
            @PathVariable Long studentId) {
        return ResponseEntity.ok(feePaymentService.getFeeStatus(studentId));
    }

    // Get payment by ID
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<FeePaymentResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(feePaymentService.getById(id));
    }

    // Look up a payment by receipt number
    @GetMapping("/receipt/{receiptNumber}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<FeePaymentResponse> getByReceipt(
            @PathVariable String receiptNumber) {
        return ResponseEntity.ok(feePaymentService.getByReceiptNumber(receiptNumber));
    }

    // Student views own payments
    @GetMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<List<FeePaymentResponse>> myPayments(
            Authentication authentication) {
        return ResponseEntity.ok(feePaymentService.getMyPayments(
                (User) authentication.getPrincipal()));
    }

    // Student views own fee status and dues
    @GetMapping("/me/status")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<StudentFeeStatusResponse> myFeeStatus(
            Authentication authentication) {
        return ResponseEntity.ok(feePaymentService.getMyFeeStatus(
                (User) authentication.getPrincipal()));
    }
}
