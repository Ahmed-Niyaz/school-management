package com.sms.controller;

import com.sms.dto.request.FeeStructureCreateRequest;
import com.sms.dto.response.FeeStructureResponse;
import com.sms.service.FeeStructureService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/fee-structures")
@RequiredArgsConstructor
public class FeeStructureController {

    private final FeeStructureService feeStructureService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<FeeStructureResponse> create(
            @Valid @RequestBody FeeStructureCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(feeStructureService.create(request));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<FeeStructureResponse>> getAll() {
        return ResponseEntity.ok(feeStructureService.getAll());
    }

    // Filter by class and year: /api/fee-structures/class/1?yearId=1
    @GetMapping("/class/{classId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<FeeStructureResponse>> getByClassAndYear(
            @PathVariable Long classId,
            @RequestParam Long yearId) {
        return ResponseEntity.ok(feeStructureService.getByClassAndYear(classId, yearId));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<FeeStructureResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(feeStructureService.getById(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<FeeStructureResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody FeeStructureCreateRequest request) {
        return ResponseEntity.ok(feeStructureService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        feeStructureService.delete(id);
        return ResponseEntity.noContent().build();
    }
}