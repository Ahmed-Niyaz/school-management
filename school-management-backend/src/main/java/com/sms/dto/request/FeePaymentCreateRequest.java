package com.sms.dto.request;


import com.sms.entity.PaymentMode;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.LocalDate;

@Data
public class FeePaymentCreateRequest {

    @NotNull(message = "Student is required")
    private Long studentId;

    @NotNull(message = "Fee structure is required")
    private Long feeStructureId;

    @NotNull @Positive(message = "Amount must be positive")
    private Double amountPaid;

    @NotNull(message = "Payment date is required")
    private LocalDate paymentDate;

    @NotNull(message = "Payment mode is required")
    private PaymentMode paymentMode;

    private String remarks;
}