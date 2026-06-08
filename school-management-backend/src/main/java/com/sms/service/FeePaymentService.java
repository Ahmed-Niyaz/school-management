package com.sms.service;

import com.sms.dto.request.FeePaymentCreateRequest;
import com.sms.dto.response.FeePaymentResponse;
import com.sms.dto.response.StudentFeeStatusResponse;
import com.sms.entity.*;
import com.sms.exception.ResourceNotFoundException;
import com.sms.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class FeePaymentService {

    private final FeePaymentRepository   feePaymentRepository;
    private final FeeStructureRepository feeStructureRepository;
    private final FeeStructureService    feeStructureService;
    private final StudentRepository      studentRepository;

    // ── Record a payment ──────────────────────────────────────────────────────

    public FeePaymentResponse recordPayment(FeePaymentCreateRequest request) {
        Student student = findStudentById(request.getStudentId());
        FeeStructure feeStructure = feeStructureService.findById(request.getFeeStructureId());

        // Ensure this fee structure applies to the student's class
        if (student.getSection() == null ||
                !student.getSection().getSchoolClass().getId()
                        .equals(feeStructure.getSchoolClass().getId())) {
            throw new IllegalArgumentException(
                    "Fee structure '" + feeStructure.getFeeType()
                            + "' does not apply to the student's class");
        }

        FeePayment payment = FeePayment.builder()
                .student(student)
                .feeStructure(feeStructure)
                .amountPaid(request.getAmountPaid())
                .paymentDate(request.getPaymentDate())
                .receiptNumber(generateReceiptNumber())
                .paymentMode(request.getPaymentMode())
                .remarks(request.getRemarks())
                .build();

        return toResponse(feePaymentRepository.save(payment));
    }

    // ── Payment views ─────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<FeePaymentResponse> getByStudent(Long studentId) {
        if (!studentRepository.existsById(studentId)) {
            throw new ResourceNotFoundException("Student not found: " + studentId);
        }
        return feePaymentRepository.findByStudent_Id(studentId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public FeePaymentResponse getById(Long id) {
        return toResponse(feePaymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found: " + id)));
    }

    @Transactional(readOnly = true)
    public FeePaymentResponse getByReceiptNumber(String receiptNumber) {
        return toResponse(feePaymentRepository.findByReceiptNumber(receiptNumber)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Receipt not found: " + receiptNumber)));
    }

    // ── Fee status & dues ─────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public StudentFeeStatusResponse getFeeStatus(Long studentId) {
        Student student = findStudentById(studentId);

        if (student.getSection() == null) {
            throw new ResourceNotFoundException("Student is not assigned to any section");
        }

        Long classId = student.getSection().getSchoolClass().getId();
        Long yearId  = student.getSection().getAcademicYear().getId();

        List<FeeStructure> structures =
                feeStructureRepository.findBySchoolClass_IdAndAcademicYear_Id(classId, yearId);

        List<StudentFeeStatusResponse.FeeTypeStatusEntry> feeDetails = structures.stream()
                .map(fs -> {
                    double annualDue = FeeStructureService.calculateAnnualFee(fs);

                    double paid = feePaymentRepository
                            .findByStudent_IdAndFeeStructure_Id(studentId, fs.getId())
                            .stream().mapToDouble(FeePayment::getAmountPaid).sum();

                    return StudentFeeStatusResponse.FeeTypeStatusEntry.builder()
                            .feeStructureId(fs.getId())
                            .feeType(fs.getFeeType())
                            .frequency(fs.getFrequency().name())
                            .annualDue(annualDue)
                            .totalPaid(paid)
                            .balance(annualDue - paid)
                            .build();
                })
                .collect(Collectors.toList());

        double totalDue  = feeDetails.stream()
                .mapToDouble(StudentFeeStatusResponse.FeeTypeStatusEntry::getAnnualDue).sum();
        double totalPaid = feeDetails.stream()
                .mapToDouble(StudentFeeStatusResponse.FeeTypeStatusEntry::getTotalPaid).sum();

        return StudentFeeStatusResponse.builder()
                .studentId(studentId)
                .studentCode(student.getStudentCode())
                .studentName(student.getFullName())
                .className(student.getSection().getSchoolClass().getName())
                .academicYear(student.getSection().getAcademicYear().getName())
                .feeDetails(feeDetails)
                .totalDue(totalDue)
                .totalPaid(totalPaid)
                .totalBalance(totalDue - totalPaid)
                .build();
    }

    // ── Student self-view ─────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<FeePaymentResponse> getMyPayments(User user) {
        Student student = getStudentFromUser(user);
        return getByStudent(student.getId());
    }

    @Transactional(readOnly = true)
    public StudentFeeStatusResponse getMyFeeStatus(User user) {
        Student student = getStudentFromUser(user);
        return getFeeStatus(student.getId());
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private String generateReceiptNumber() {
        int year = LocalDate.now().getYear();
        String prefix = "RCP-" + year + "-";
        long count = feePaymentRepository.count() + 1;
        String receiptNo;
        do {
            receiptNo = prefix + String.format("%05d", count++);
        } while (feePaymentRepository.existsByReceiptNumber(receiptNo));
        return receiptNo;
    }

    private Student findStudentById(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + id));
    }

    private Student getStudentFromUser(User user) {
        return studentRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No student profile linked to this account"));
    }

    private FeePaymentResponse toResponse(FeePayment p) {
        return FeePaymentResponse.builder()
                .id(p.getId())
                .studentId(p.getStudent().getId())
                .studentCode(p.getStudent().getStudentCode())
                .studentName(p.getStudent().getFullName())
                .feeStructureId(p.getFeeStructure().getId())
                .feeType(p.getFeeStructure().getFeeType())
                .amountPaid(p.getAmountPaid())
                .paymentDate(p.getPaymentDate())
                .receiptNumber(p.getReceiptNumber())
                .paymentMode(p.getPaymentMode().name())
                .remarks(p.getRemarks())
                .build();
    }
}
