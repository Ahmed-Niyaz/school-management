package com.sms.service;

import com.sms.dto.request.*;
import com.sms.dto.response.AuthResponse;
import com.sms.entity.Role;
import com.sms.entity.Student;
import com.sms.entity.Teacher;
import com.sms.entity.User;
import com.sms.exception.DuplicateResourceException;
import com.sms.exception.ResourceNotFoundException;
import com.sms.repository.StudentRepository;
import com.sms.repository.TeacherRepository;
import com.sms.repository.UserRepository;
import com.sms.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final TeacherRepository teacherRepository;
    private final StudentRepository studentRepository;
    private final JwtUtil jwtUtil;
    private final PasswordEncoder passwordEncoder;

    // ── Existing: Login ────────────────────────────────────────────────────────

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
        );
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
        return AuthResponse.builder()
                .token(jwtUtil.generateToken(user))
                .username(user.getUsername())
                .role(user.getRole().name())
                .build();
    }

    // ── Existing: Change password ──────────────────────────────────────────────

    public void changePassword(ChangePasswordRequest request, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new BadCredentialsException("Current password is incorrect");
        }
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }


    @Transactional
    public AuthResponse registerAdmin(AdminRegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new DuplicateResourceException("Username is already taken: " + request.getUsername());
        }

        User admin = User.builder()
                .username(request.getUsername())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.ADMIN)
                .active(true)
                .build();
        userRepository.save(admin);

        return AuthResponse.builder()
                .token(jwtUtil.generateToken(admin))
                .username(admin.getUsername())
                .role(admin.getRole().name())
                .build();
    }

    // ── New: Admin creates a teacher account ──────────────────────────────────
    // Creates both the User (login) and the Teacher profile in one transaction

    @Transactional
    public void registerTeacher(TeacherRegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new DuplicateResourceException("Username is already taken: " + request.getUsername());
        }
        if (teacherRepository.existsByEmployeeCode(request.getEmployeeCode())) {
            throw new DuplicateResourceException("Employee code already exists: " + request.getEmployeeCode());
        }

        User user = User.builder()
                .username(request.getUsername())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.TEACHER)
                .active(true)
                .build();
        userRepository.save(user);

        Teacher teacher = Teacher.builder()
                .user(user)
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .employeeCode(request.getEmployeeCode())
                .phone(request.getPhone())
                .email(request.getEmail())
                .active(true)
                .build();
        teacherRepository.save(teacher);
    }

    // ── New: Admin gives a student login access ────────────────────────────────
    // The student must already be enrolled. This just adds a User account and
    // links it to their existing Student row.

    @Transactional
    public void createStudentAccount(StudentAccountRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new DuplicateResourceException("Username is already taken: " + request.getUsername());
        }

        Student student = studentRepository.findById(request.getStudentId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Student not found: " + request.getStudentId()));

        if (student.getUser() != null) {
            throw new DuplicateResourceException(
                    "Student " + student.getStudentCode() + " already has a login account.");
        }

        User user = User.builder()
                .username(request.getUsername())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.STUDENT)
                .active(true)
                .build();
        userRepository.save(user);

        student.setUser(user);
        studentRepository.save(student);
    }
}