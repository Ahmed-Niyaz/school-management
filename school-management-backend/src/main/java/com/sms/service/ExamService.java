package com.sms.service;

import com.sms.dto.request.ExamCreateRequest;
import com.sms.dto.response.ExamResponse;
import com.sms.entity.Exam;
import com.sms.entity.Section;
import com.sms.exception.ResourceNotFoundException;
import com.sms.repository.ExamRepository;
import com.sms.repository.SectionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class ExamService {

    private final ExamRepository    examRepository;
    private final SectionRepository sectionRepository;

    public ExamResponse create(ExamCreateRequest request) {
        Section section = sectionRepository.findById(request.getSectionId())
                .orElseThrow(() -> new ResourceNotFoundException("Section not found: " + request.getSectionId()));

        if (request.getPassingMarks() > request.getTotalMarks()) {
            throw new IllegalArgumentException("Passing marks cannot exceed total marks");
        }

        Exam exam = Exam.builder()
                .name(request.getName())
                .section(section)
                .examDate(request.getExamDate())
                .totalMarks(request.getTotalMarks())
                .passingMarks(request.getPassingMarks())
                .build();

        return toResponse(examRepository.save(exam));
    }

    @Transactional(readOnly = true)
    public List<ExamResponse> getBySection(Long sectionId) {
        if (!sectionRepository.existsById(sectionId)) {
            throw new ResourceNotFoundException("Section not found: " + sectionId);
        }
        return examRepository.findBySection_IdOrderByExamDateAsc(sectionId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ExamResponse getById(Long id) {
        return toResponse(findById(id));
    }

    public ExamResponse update(Long id, ExamCreateRequest request) {
        Exam exam = findById(id);
        if (request.getPassingMarks() > request.getTotalMarks()) {
            throw new IllegalArgumentException("Passing marks cannot exceed total marks");
        }
        exam.setName(request.getName());
        exam.setExamDate(request.getExamDate());
        exam.setTotalMarks(request.getTotalMarks());
        exam.setPassingMarks(request.getPassingMarks());
        return toResponse(examRepository.save(exam));
    }

    public void delete(Long id) {
        examRepository.delete(findById(id));
    }

    // Package-accessible so MarkService can reuse without service-to-service injection
    Exam findById(Long id) {
        return examRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Exam not found: " + id));
    }

    ExamResponse toResponse(Exam e) {
        return ExamResponse.builder()
                .id(e.getId())
                .name(e.getName())
                .sectionId(e.getSection().getId())
                .sectionName(e.getSection().getDisplayName())
                .examDate(e.getExamDate())
                .totalMarks(e.getTotalMarks())
                .passingMarks(e.getPassingMarks())
                .build();
    }
}