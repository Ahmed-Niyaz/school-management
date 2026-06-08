package com.sms.repository;

import com.sms.entity.FeePayment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface FeePaymentRepository extends JpaRepository<FeePayment, Long> {
    List<FeePayment> findByStudent_Id(Long studentId);
    Optional<FeePayment> findByReceiptNumber(String receiptNumber);
    List<FeePayment> findByStudent_IdAndFeeStructure_Id(Long studentId, Long feeStructureId);
    boolean existsByReceiptNumber(String receiptNumber);

    @Query("SELECT fp FROM FeePayment fp " +
            "WHERE fp.student.id = :studentId " +
            "AND fp.feeStructure.schoolClass.id = :classId " +
            "AND fp.feeStructure.academicYear.id = :yearId")
    List<FeePayment> findByStudentAndClassAndYear(
            @Param("studentId") Long studentId,
            @Param("classId") Long classId,
            @Param("yearId") Long yearId);
}