package com.sms.service;

import com.sms.dto.request.SubjectRequest;
import com.sms.dto.response.SubjectResponse;
import com.sms.entity.Subject;
import com.sms.exception.DuplicateResourceException;
import com.sms.exception.ResourceNotFoundException;
import com.sms.repository.SubjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class SubjectService {

    private final SubjectRepository subjectRepository;

    public SubjectResponse create(SubjectRequest request) {
        if (subjectRepository.existsByCode(request.getCode().toUpperCase())) {
            throw new DuplicateResourceException("Subject code already exists: " + request.getCode());
        }
        Subject subject = Subject.builder()
                .name(request.getName())
                .code(request.getCode().toUpperCase())
                .build();
        return toResponse(subjectRepository.save(subject));
    }

    @Transactional(readOnly = true)
    public List<SubjectResponse> getAll() {
        return subjectRepository.findAll()
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public SubjectResponse getById(Long id) {
        return toResponse(findById(id));
    }

    public SubjectResponse update(Long id, SubjectRequest request) {
        Subject subject = findById(id);
        String newCode = request.getCode().toUpperCase();
        if (!subject.getCode().equals(newCode) && subjectRepository.existsByCode(newCode)) {
            throw new DuplicateResourceException("Subject code already exists: " + newCode);
        }
        subject.setName(request.getName());
        subject.setCode(newCode);
        return toResponse(subjectRepository.save(subject));
    }

    public void delete(Long id) {
        subjectRepository.delete(findById(id));
    }

    // Package-visible so SchoolClassService can reuse it
    Subject findById(Long id) {
        return subjectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Subject not found: " + id));
    }

    SubjectResponse toResponse(Subject s) {
        return SubjectResponse.builder()
                .id(s.getId()).name(s.getName()).code(s.getCode())
                .build();
    }
}
