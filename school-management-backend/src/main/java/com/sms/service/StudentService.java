package com.sms.service;

import com.sms.dto.request.StudentAccountRequest;
import com.sms.dto.request.StudentCreateRequest;
import com.sms.dto.response.StudentResponse;
import com.sms.dto.request.StudentUpdateRequest;
import com.sms.dto.response.MessageResponse;
import com.sms.entity.Role;
import com.sms.entity.Section;
import com.sms.entity.Student;
import com.sms.entity.User;
import com.sms.exception.DuplicateResourceException;
import com.sms.exception.ResourceNotFoundException;
import com.sms.repository.SectionRepository;
import com.sms.repository.StudentRepository;
import com.sms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class StudentService {

    private final StudentRepository studentRepository;
    private final SectionRepository sectionRepository;
    private final UserRepository userRepository;    // ← new
    private final PasswordEncoder     passwordEncoder;   // ← new

    public StudentResponse enrollStudent(StudentCreateRequest request) {
        Section section = findSectionById(request.getSectionId());

        // If username is supplied, validate and create login account
        User user = null;
        if (StringUtils.hasText(request.getUsername())) {
            if (!StringUtils.hasText(request.getPassword())) {
                throw new IllegalArgumentException("Password is required when a username is provided");
            }
            if (userRepository.existsByUsername(request.getUsername())) {
                throw new DuplicateResourceException("Username already taken: " + request.getUsername());
            }
            user = User.builder()
                    .username(request.getUsername())
                    .password(passwordEncoder.encode(request.getPassword()))
                    .role(Role.STUDENT)
                    .active(true)
                    .build();
            userRepository.save(user);
        }

        Student student = Student.builder()
                .studentCode(generateStudentCode())
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .dateOfBirth(request.getDateOfBirth())
                .gender(request.getGender())
                .address(request.getAddress())
                .parentName(request.getParentName())
                .parentPhone(request.getParentPhone())
                .parentEmail(request.getParentEmail())
                .section(section)
                .user(user)           // null if no login account was requested
                .active(true)
                .build();

        return toResponse(studentRepository.save(student));
    }

    // ── All other methods unchanged from Phase 4 ──────────────────────────────

    @Transactional(readOnly = true)
    public List<StudentResponse> getAllStudents() {
        return studentRepository.findAll()
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public StudentResponse getStudentById(Long id) {
        return toResponse(findStudentById(id));
    }

    @Transactional(readOnly = true)
    public StudentResponse getStudentByCode(String code) {
        return toResponse(studentRepository.findByStudentCode(code)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + code)));
    }

    @Transactional(readOnly = true)
    public List<StudentResponse> getStudentsBySection(Long sectionId) {
        return studentRepository.findBySection_Id(sectionId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public StudentResponse updateStudent(Long id, StudentUpdateRequest request) {
        Student student = findStudentById(id);
        student.setFirstName(request.getFirstName());
        student.setLastName(request.getLastName());
        student.setDateOfBirth(request.getDateOfBirth());
        student.setGender(request.getGender());
        student.setAddress(request.getAddress());
        student.setParentName(request.getParentName());
        student.setParentPhone(request.getParentPhone());
        student.setParentEmail(request.getParentEmail());
        return toResponse(studentRepository.save(student));
    }

    public void deactivateStudent(Long id) {
        Student student = findStudentById(id);
        student.setActive(false);
        studentRepository.save(student);
    }

    public StudentResponse assignSection(Long studentId, Long sectionId) {
        Student student = findStudentById(studentId);
        student.setSection(findSectionById(sectionId));
        return toResponse(studentRepository.save(student));
    }

    @Transactional(readOnly = true)
    public StudentResponse getMyProfile(User user) {
        return toResponse(studentRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("No student profile linked to this account")));
    }

    // ── Helpers ────────────────────────────────────────────────────────────────

    private Student findStudentById(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + id));
    }

    private Section findSectionById(Long id) {
        return sectionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Section not found: " + id));
    }

    private String generateStudentCode() {
        // Admission number — e.g. "ADM-2026-0001"
        int year = LocalDate.now().getYear();
        String prefix = "ADM-" + year + "-";
        long next = studentRepository.count() + 1;
        String code;
        do {
            code = prefix + String.format("%04d", next++);
        } while (studentRepository.existsByStudentCode(code));
        return code;
    }

    private StudentResponse toResponse(Student s) {
        return StudentResponse.builder()
                .hasLoginAccount(s.getUser() != null)
                .id(s.getId())
                .studentCode(s.getStudentCode())
                .firstName(s.getFirstName())
                .lastName(s.getLastName())
                .fullName(s.getFullName())
                .dateOfBirth(s.getDateOfBirth())
                .gender(s.getGender() != null ? s.getGender().name() : null)
                .address(s.getAddress())
                .parentName(s.getParentName())
                .parentPhone(s.getParentPhone())
                .parentEmail(s.getParentEmail())
                .sectionId(s.getSection() != null ? s.getSection().getId() : null)
                .sectionName(s.getSection() != null ? s.getSection().getDisplayName() : null)
                .active(s.isActive())
                .build();
    }

    @Transactional
    public MessageResponse createLoginAccount(Long studentId, StudentAccountRequest request) {
        Student student = findStudentById(studentId);

        if (student.getUser() != null) {
            throw new DuplicateResourceException(
                    "Student " + student.getStudentCode() + " already has a login account");
        }
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new DuplicateResourceException("Username already taken: " + request.getUsername());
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

        return new MessageResponse("Login account created for " + student.getFullName()
                + " (" + student.getStudentCode() + ")");
    }
}