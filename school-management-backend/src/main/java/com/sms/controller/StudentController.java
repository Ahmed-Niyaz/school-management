package com.sms.controller;

import com.sms.dto.request.*;
import com.sms.dto.response.MessageResponse;
import com.sms.dto.response.StudentResponse;
import com.sms.entity.User;
import com.sms.service.StudentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/students")
@RequiredArgsConstructor
public class StudentController {

    private final StudentService studentService;

    @PatchMapping("/{id}/create-account")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<MessageResponse> createLoginAccount(
            @PathVariable Long id,
            @Valid @RequestBody StudentAccountRequest request) {
        return ResponseEntity.ok(studentService.createLoginAccount(id, request));
    }

    // Enroll a new student
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<StudentResponse> enroll(@Valid @RequestBody StudentCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(studentService.enrollStudent(request));
    }

    // List all students
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<List<StudentResponse>> getAll() {
        return ResponseEntity.ok(studentService.getAllStudents());
    }

    // Get student by ID
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<StudentResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(studentService.getStudentById(id));
    }

    // Get student by student code
    @GetMapping("/code/{studentCode}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<StudentResponse> getByCode(@PathVariable String studentCode) {
        return ResponseEntity.ok(studentService.getStudentByCode(studentCode));
    }

    // Get all students in a section
    @GetMapping("/section/{sectionId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<List<StudentResponse>> getBySection(@PathVariable Long sectionId) {
        return ResponseEntity.ok(studentService.getStudentsBySection(sectionId));
    }

    // Update student profile
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<StudentResponse> update(@PathVariable Long id,
                                                  @Valid @RequestBody StudentUpdateRequest request) {
        return ResponseEntity.ok(studentService.updateStudent(id, request));
    }

    // Deactivate (soft delete)
    @PatchMapping("/{id}/deactivate")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deactivate(@PathVariable Long id) {
        studentService.deactivateStudent(id);
        return ResponseEntity.noContent().build();
    }

    // Move student to a different section
    @PatchMapping("/{id}/assign-section")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<StudentResponse> assignSection(@PathVariable Long id,
                                                         @Valid @RequestBody SectionAssignRequest request) {
        return ResponseEntity.ok(studentService.assignSection(id, request.getSectionId()));
    }

    // Student viewing their own profile
    @GetMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<StudentResponse> myProfile(Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        return ResponseEntity.ok(studentService.getMyProfile(user));
    }
}
