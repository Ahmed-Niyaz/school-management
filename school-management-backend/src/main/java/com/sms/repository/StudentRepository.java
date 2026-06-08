package com.sms.repository;

import com.sms.entity.Student;
import com.sms.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface StudentRepository extends JpaRepository<Student, Long> {
    List<Student> findBySection_Id(Long sectionId);
    List<Student> findBySection_SchoolClass_IdAndSection_AcademicYear_Id(Long classId, Long yearId);
    Optional<Student> findByStudentCode(String studentCode);
    Optional<Student> findByUser(User user);
    boolean existsByStudentCode(String studentCode);
    long countBySection_Id(Long sectionId);
}