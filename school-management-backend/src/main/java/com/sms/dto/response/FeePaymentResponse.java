package com.sms.dto.response;

import lombok.*;
import java.time.LocalDate;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class FeePaymentResponse {
    private Long id;
    private Long studentId;
    private String studentCode;
    private String studentName;
    private Long feeStructureId;
    private String feeType;
    private Double amountPaid;
    private LocalDate paymentDate;
    private String receiptNumber;
    private String paymentMode;
    private String remarks;
}