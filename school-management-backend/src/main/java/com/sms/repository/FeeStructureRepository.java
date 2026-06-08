package com.sms.repository;

import com.sms.entity.FeeStructure;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FeeStructureRepository extends JpaRepository<FeeStructure, Long> {
    List<FeeStructure> findBySchoolClass_IdAndAcademicYear_Id(Long classId, Long yearId);
}