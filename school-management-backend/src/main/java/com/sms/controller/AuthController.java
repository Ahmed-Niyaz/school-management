package com.sms.controller;


import com.sms.dto.request.*;
import com.sms.dto.response.AuthResponse;
import com.sms.dto.response.MessageResponse;
import com.sms.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PutMapping("/change-password")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> changePassword(@Valid @RequestBody ChangePasswordRequest request,
                                               Principal principal) {
        authService.changePassword(request, principal.getName());
        return ResponseEntity.noContent().build();
    }

    // ── New: Only existing admin can create a new admin
    @PostMapping("/register")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AuthResponse> registerAdmin(@Valid @RequestBody AdminRegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(authService.registerAdmin(request));
    }

    // ── New: Admin creates a teacher ──────────────────────────────────────────────
    @PostMapping("/register/teacher")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<MessageResponse> registerTeacher(@Valid @RequestBody TeacherRegisterRequest request) {
        authService.registerTeacher(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new MessageResponse("Teacher account created successfully"));
    }
    
}