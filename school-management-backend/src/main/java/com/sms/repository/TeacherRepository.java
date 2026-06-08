package com.sms.repository;

import com.sms.entity.Teacher;
import com.sms.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TeacherRepository extends JpaRepository<Teacher, Long> {
    Optional<Teacher> findByUser(User user);
    Optional<Teacher> findByEmployeeCode(String employeeCode);
    boolean existsByEmployeeCode(String employeeCode);
}