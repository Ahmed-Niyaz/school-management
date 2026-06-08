package com.sms.service;

import com.sms.dto.request.SectionCreateRequest;
import com.sms.dto.request.SectionUpdateRequest;
import com.sms.dto.response.SectionResponse;
import com.sms.entity.*;
import com.sms.exception.DuplicateResourceException;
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
public class SectionService {

    private final SectionRepository     sectionRepository;
    private final SchoolClassRepository schoolClassRepository;
    private final AcademicYearRepository academicYearRepository;
    private final TeacherRepository     teacherRepository;
    private final StudentRepository     studentRepository;

    public SectionResponse create(SectionCreateRequest request) {
        SchoolClass schoolClass = schoolClassRepository.findById(request.getSchoolClassId())
                .orElseThrow(() -> new ResourceNotFoundException("Class not found: " + request.getSchoolClassId()));

        AcademicYear academicYear = academicYearRepository.findById(request.getAcademicYearId())
                .orElseThrow(() -> new ResourceNotFoundException("Academic year not found: " + request.getAcademicYearId()));

        sectionRepository.findBySchoolClass_IdAndNameAndAcademicYear_Id(
                        request.getSchoolClassId(), request.getName(), request.getAcademicYearId())
                .ifPresent(s -> { throw new DuplicateResourceException(
                        "Section '" + request.getName() + "' already exists for this class and year"); });

        Teacher classTeacher = null;
        if (request.getClassTeacherId() != null) {
            classTeacher = teacherRepository.findById(request.getClassTeacherId())
                    .orElseThrow(() -> new ResourceNotFoundException("Teacher not found: " + request.getClassTeacherId()));
        }

        Section section = Section.builder()
                .schoolClass(schoolClass)
                .name(request.getName())
                .academicYear(academicYear)
                .classTeacher(classTeacher)
                .build();

        return toResponse(sectionRepository.save(section));
    }

    @Transactional(readOnly = true)
    public List<SectionResponse> getAll() {
        return sectionRepository.findAll()
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<SectionResponse> getByClassAndYear(Long classId, Long yearId) {
        return sectionRepository.findBySchoolClass_IdAndAcademicYear_Id(classId, yearId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<SectionResponse> getByYear(Long yearId) {
        return sectionRepository.findByAcademicYear_Id(yearId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public SectionResponse getById(Long id) {
        return toResponse(findById(id));
    }

    public SectionResponse update(Long id, SectionUpdateRequest request) {
        Section section = findById(id);
        sectionRepository.findBySchoolClass_IdAndNameAndAcademicYear_Id(
                        section.getSchoolClass().getId(), request.getName(), section.getAcademicYear().getId())
                .ifPresent(existing -> {
                    if (!existing.getId().equals(id)) {
                        throw new DuplicateResourceException(
                                "Section '" + request.getName() + "' already exists in this class");
                    }
                });
        section.setName(request.getName());
        return toResponse(sectionRepository.save(section));
    }

    public SectionResponse assignTeacher(Long sectionId, Long teacherId) {
        Section section = findById(sectionId);
        Teacher teacher = teacherRepository.findById(teacherId)
                .orElseThrow(() -> new ResourceNotFoundException("Teacher not found: " + teacherId));
        section.setClassTeacher(teacher);
        return toResponse(sectionRepository.save(section));
    }

    public void delete(Long id) {
        Section section = findById(id);
        long count = studentRepository.countBySection_Id(id);
        if (count > 0) {
            throw new IllegalStateException(
                    "Cannot delete section — " + count + " student(s) are still enrolled in it");
        }
        sectionRepository.delete(section);
    }

    private Section findById(Long id) {
        return sectionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Section not found: " + id));
    }

    private SectionResponse toResponse(Section s) {
        return SectionResponse.builder()
                .id(s.getId())
                .name(s.getName())
                .schoolClassId(s.getSchoolClass().getId())
                .schoolClassName(s.getSchoolClass().getName())
                .academicYearId(s.getAcademicYear().getId())
                .academicYearName(s.getAcademicYear().getName())
                .classTeacherId(s.getClassTeacher() != null ? s.getClassTeacher().getId() : null)
                .classTeacherName(s.getClassTeacher() != null ? s.getClassTeacher().getFullName() : null)
                .studentCount(studentRepository.countBySection_Id(s.getId()))
                .build();
    }
}
