package com.sms.service;

import com.sms.dto.request.AcademicYearRequest;
import com.sms.dto.response.AcademicYearResponse;
import com.sms.entity.AcademicYear;
import com.sms.exception.DuplicateResourceException;
import com.sms.exception.ResourceNotFoundException;
import com.sms.repository.AcademicYearRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class AcademicYearService {

    private final AcademicYearRepository academicYearRepository;

    public AcademicYearResponse create(AcademicYearRequest request) {
        if (academicYearRepository.existsByName(request.getName())) {
            throw new DuplicateResourceException("Academic year already exists: " + request.getName());
        }
        AcademicYear year = AcademicYear.builder()
                .name(request.getName())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .current(false)
                .build();
        return toResponse(academicYearRepository.save(year));
    }

    @Transactional(readOnly = true)
    public List<AcademicYearResponse> getAll() {
        return academicYearRepository.findAll()
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public AcademicYearResponse getById(Long id) {
        return toResponse(findById(id));
    }

    @Transactional(readOnly = true)
    public AcademicYearResponse getCurrent() {
        return toResponse(academicYearRepository.findByCurrentTrue()
                .orElseThrow(() -> new ResourceNotFoundException("No current academic year is set")));
    }

    public AcademicYearResponse update(Long id, AcademicYearRequest request) {
        AcademicYear year = findById(id);
        if (!year.getName().equals(request.getName())
                && academicYearRepository.existsByName(request.getName())) {
            throw new DuplicateResourceException("Academic year already exists: " + request.getName());
        }
        year.setName(request.getName());
        year.setStartDate(request.getStartDate());
        year.setEndDate(request.getEndDate());
        return toResponse(academicYearRepository.save(year));
    }

    // Unsets all others then marks this one as current — single transaction
    public void setCurrentYear(Long id) {
        academicYearRepository.unsetAllCurrent();
        AcademicYear year = findById(id);
        year.setCurrent(true);
        academicYearRepository.save(year);
    }

    private AcademicYear findById(Long id) {
        return academicYearRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Academic year not found: " + id));
    }

    private AcademicYearResponse toResponse(AcademicYear y) {
        return AcademicYearResponse.builder()
                .id(y.getId())
                .name(y.getName())
                .startDate(y.getStartDate())
                .endDate(y.getEndDate())
                .current(y.isCurrent())
                .build();
    }
}