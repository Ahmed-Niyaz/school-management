package com.sms.controller;

import com.sms.dto.request.AssignTeacherRequest;
import com.sms.dto.request.SectionCreateRequest;
import com.sms.dto.request.SectionUpdateRequest;
import com.sms.dto.response.SectionResponse;
import com.sms.service.SectionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/sections")
@RequiredArgsConstructor
public class SectionController {

    private final SectionService sectionService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SectionResponse> create(@Valid @RequestBody SectionCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(sectionService.create(request));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<List<SectionResponse>> getAll(
            @RequestParam(required = false) Long classId,
            @RequestParam(required = false) Long yearId) {
        if (classId != null && yearId != null) {
            return ResponseEntity.ok(sectionService.getByClassAndYear(classId, yearId));
        }
        if (yearId != null) {
            return ResponseEntity.ok(sectionService.getByYear(yearId));
        }
        return ResponseEntity.ok(sectionService.getAll());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<SectionResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(sectionService.getById(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SectionResponse> update(@PathVariable Long id,
                                                  @Valid @RequestBody SectionUpdateRequest request) {
        return ResponseEntity.ok(sectionService.update(id, request));
    }

    @PatchMapping("/{id}/assign-teacher")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SectionResponse> assignTeacher(@PathVariable Long id,
                                                         @Valid @RequestBody AssignTeacherRequest request) {
        return ResponseEntity.ok(sectionService.assignTeacher(id, request.getTeacherId()));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        sectionService.delete(id);
        return ResponseEntity.noContent().build();
    }
}