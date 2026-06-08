package com.sms.service;

import com.sms.dto.response.TeacherResponse;
import com.sms.entity.Teacher;
import com.sms.repository.TeacherRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TeacherService {

    private final TeacherRepository teacherRepository;

    public List<TeacherResponse> getAll() {
        return teacherRepository.findAll()
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    private TeacherResponse toResponse(Teacher t) {
        return TeacherResponse.builder()
                .id(t.getId())
                .fullName(t.getFullName())
                .employeeCode(t.getEmployeeCode())
                .email(t.getEmail())
                .phone(t.getPhone())
                .active(t.isActive())
                .build();
    }
}