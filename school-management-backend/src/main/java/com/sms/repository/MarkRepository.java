package com.sms.repository;

import com.sms.entity.Mark;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MarkRepository extends JpaRepository<Mark, Long> {
    List<Mark> findByExam_Id(Long examId);
    List<Mark> findByStudent_Id(Long studentId);
    List<Mark> findByExam_IdAndStudent_Id(Long examId, Long studentId);
    Optional<Mark> findByExam_IdAndStudent_IdAndSubject_Id(Long examId, Long studentId, Long subjectId);
    boolean existsByExam_IdAndStudent_IdAndSubject_Id(Long examId, Long studentId, Long subjectId);
}