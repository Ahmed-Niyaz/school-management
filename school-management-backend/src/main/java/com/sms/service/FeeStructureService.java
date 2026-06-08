package com.sms.service;

import com.sms.dto.request.FeeStructureCreateRequest;
import com.sms.dto.response.FeeStructureResponse;
import com.sms.entity.*;
import com.sms.exception.ResourceNotFoundException;
import com.sms.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class FeeStructureService {

    private final FeeStructureRepository feeStructureRepository;
    private final SchoolClassRepository  schoolClassRepository;
    private final AcademicYearRepository academicYearRepository;

    public FeeStructureResponse create(FeeStructureCreateRequest request) {
        SchoolClass schoolClass = schoolClassRepository.findById(request.getSchoolClassId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Class not found: " + request.getSchoolClassId()));

        AcademicYear academicYear = academicYearRepository.findById(request.getAcademicYearId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Academic year not found: " + request.getAcademicYearId()));

        FeeStructure fs = FeeStructure.builder()
                .schoolClass(schoolClass)
                .academicYear(academicYear)
                .feeType(request.getFeeType())
                .amount(request.getAmount())
                .frequency(request.getFrequency())
                .description(request.getDescription())
                .build();

        return toResponse(feeStructureRepository.save(fs));
    }

    @Transactional(readOnly = true)
    public List<FeeStructureResponse> getAll() {
        return feeStructureRepository.findAll()
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<FeeStructureResponse> getByClassAndYear(Long classId, Long yearId) {
        return feeStructureRepository.findBySchoolClass_IdAndAcademicYear_Id(classId, yearId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public FeeStructureResponse getById(Long id) {
        return toResponse(findById(id));
    }

    public FeeStructureResponse update(Long id, FeeStructureCreateRequest request) {
        FeeStructure fs = findById(id);
        fs.setFeeType(request.getFeeType());
        fs.setAmount(request.getAmount());
        fs.setFrequency(request.getFrequency());
        fs.setDescription(request.getDescription());
        return toResponse(feeStructureRepository.save(fs));
    }

    public void delete(Long id) {
        feeStructureRepository.delete(findById(id));
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    FeeStructure findById(Long id) {
        return feeStructureRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Fee structure not found: " + id));
    }

    // Annual total: Monthly × 12, Quarterly × 4, Annual × 1
    static double calculateAnnualFee(FeeStructure fs) {
        return switch (fs.getFrequency()) {
            case MONTHLY   -> fs.getAmount() * 12;
            case QUARTERLY -> fs.getAmount() * 4;
            case ANNUAL    -> fs.getAmount();
        };
    }

    FeeStructureResponse toResponse(FeeStructure fs) {
        return FeeStructureResponse.builder()
                .id(fs.getId())
                .schoolClassId(fs.getSchoolClass().getId())
                .schoolClassName(fs.getSchoolClass().getName())
                .academicYearId(fs.getAcademicYear().getId())
                .academicYearName(fs.getAcademicYear().getName())
                .feeType(fs.getFeeType())
                .amount(fs.getAmount())
                .frequency(fs.getFrequency().name())
                .annualTotal(calculateAnnualFee(fs))
                .description(fs.getDescription())
                .build();
    }
}