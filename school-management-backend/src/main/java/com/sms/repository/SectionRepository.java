package com.sms.repository;

import com.sms.entity.Section;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SectionRepository extends JpaRepository<Section, Long> {
    List<Section> findByAcademicYear_Id(Long yearId);
    List<Section> findBySchoolClass_IdAndAcademicYear_Id(Long classId, Long yearId);
    List<Section> findByClassTeacher_Id(Long teacherId);
    Optional<Section> findBySchoolClass_IdAndNameAndAcademicYear_Id(Long classId, String name, Long yearId);
}