package com.sms.service;

import com.sms.dto.request.SchoolClassRequest;
import com.sms.dto.response.SchoolClassResponse;
import com.sms.dto.response.SubjectResponse;
import com.sms.entity.SchoolClass;
import com.sms.entity.Subject;
import com.sms.exception.DuplicateResourceException;
import com.sms.exception.ResourceNotFoundException;
import com.sms.repository.SchoolClassRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class SchoolClassService {

    private final SchoolClassRepository schoolClassRepository;
    private final SubjectService subjectService;

    public SchoolClassResponse create(SchoolClassRequest request) {
        if (schoolClassRepository.existsByName(request.getName())) {
            throw new DuplicateResourceException("Class already exists: " + request.getName());
        }
        SchoolClass schoolClass = SchoolClass.builder()
                .name(request.getName())
                .description(request.getDescription())
                .build();
        return toResponse(schoolClassRepository.save(schoolClass));
    }

    @Transactional(readOnly = true)
    public List<SchoolClassResponse> getAll() {
        return schoolClassRepository.findAll()
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public SchoolClassResponse getById(Long id) {
        return toResponse(findById(id));
    }

    public SchoolClassResponse update(Long id, SchoolClassRequest request) {
        SchoolClass schoolClass = findById(id);
        if (!schoolClass.getName().equals(request.getName())
                && schoolClassRepository.existsByName(request.getName())) {
            throw new DuplicateResourceException("Class already exists: " + request.getName());
        }
        schoolClass.setName(request.getName());
        schoolClass.setDescription(request.getDescription());
        return toResponse(schoolClassRepository.save(schoolClass));
    }

    public void delete(Long id) {
        schoolClassRepository.delete(findById(id));
    }

    public SchoolClassResponse addSubject(Long classId, Long subjectId) {
        SchoolClass schoolClass = findById(classId);
        Subject subject = subjectService.findById(subjectId);

        boolean alreadyAssigned = schoolClass.getSubjects()
                .stream().anyMatch(s -> s.getId().equals(subjectId));
        if (alreadyAssigned) {
            throw new DuplicateResourceException("Subject is already assigned to this class");
        }

        schoolClass.getSubjects().add(subject);
        return toResponse(schoolClassRepository.save(schoolClass));
    }

    public SchoolClassResponse removeSubject(Long classId, Long subjectId) {
        SchoolClass schoolClass = findById(classId);
        schoolClass.getSubjects().removeIf(s -> s.getId().equals(subjectId));
        return toResponse(schoolClassRepository.save(schoolClass));
    }

    SchoolClass findById(Long id) {
        return schoolClassRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Class not found: " + id));
    }

    private SchoolClassResponse toResponse(SchoolClass c) {
        List<SubjectResponse> subjects = c.getSubjects().stream()
                .map(subjectService::toResponse)
                .collect(Collectors.toList());
        return SchoolClassResponse.builder()
                .id(c.getId())
                .name(c.getName())
                .description(c.getDescription())
                .subjects(subjects)
                .build();
    }
}