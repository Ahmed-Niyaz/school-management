package com.sms.repository;

import com.sms.entity.Attendance;
import com.sms.entity.AttendanceStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface AttendanceRepository extends JpaRepository<Attendance, Long> {
    List<Attendance> findBySection_IdAndDate(Long sectionId, LocalDate date);
    Optional<Attendance> findByStudent_IdAndDate(Long studentId, LocalDate date);
    List<Attendance> findByStudent_IdAndDateBetweenOrderByDateDesc(Long studentId, LocalDate start, LocalDate end);
    long countByStudent_IdAndStatusAndDateBetween(Long studentId, AttendanceStatus status, LocalDate start, LocalDate end);
    boolean existsByStudent_IdAndDate(Long studentId, LocalDate date);
    List<Attendance> findBySection_IdAndDateBetween(Long sectionId, LocalDate startDate, LocalDate endDate);

    List<Attendance> findByStudent_IdOrderByDateDesc(Long id);
}