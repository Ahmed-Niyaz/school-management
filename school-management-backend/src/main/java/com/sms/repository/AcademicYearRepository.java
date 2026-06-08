package com.sms.repository;

import com.sms.entity.AcademicYear;
import org.springframework.data.jpa.repository.JpaRepository;

import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface AcademicYearRepository extends JpaRepository<AcademicYear, Long> {
    Optional<AcademicYear> findByCurrentTrue();
    Optional<AcademicYear> findByName(String name);
    boolean existsByName(String name);

    @Modifying
    @Query("UPDATE AcademicYear y SET y.current = false")
    void unsetAllCurrent();
}