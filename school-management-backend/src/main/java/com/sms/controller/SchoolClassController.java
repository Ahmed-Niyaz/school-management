package com.sms.controller;

import com.sms.dto.request.SchoolClassRequest;
import com.sms.dto.request.SubjectAssignRequest;
import com.sms.dto.response.SchoolClassResponse;
import com.sms.service.SchoolClassService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/classes")
@RequiredArgsConstructor
public class SchoolClassController {

    private final SchoolClassService schoolClassService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SchoolClassResponse> create(@Valid @RequestBody SchoolClassRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(schoolClassService.create(request));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<List<SchoolClassResponse>> getAll() {
        return ResponseEntity.ok(schoolClassService.getAll());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<SchoolClassResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(schoolClassService.getById(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SchoolClassResponse> update(@PathVariable Long id,
                                                      @Valid @RequestBody SchoolClassRequest request) {
        return ResponseEntity.ok(schoolClassService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        schoolClassService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/subjects")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SchoolClassResponse> addSubject(@PathVariable Long id,
                                                          @Valid @RequestBody SubjectAssignRequest request) {
        return ResponseEntity.ok(schoolClassService.addSubject(id, request.getSubjectId()));
    }

    @DeleteMapping("/{id}/subjects/{subjectId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SchoolClassResponse> removeSubject(@PathVariable Long id,
                                                             @PathVariable Long subjectId) {
        return ResponseEntity.ok(schoolClassService.removeSubject(id, subjectId));
    }
}