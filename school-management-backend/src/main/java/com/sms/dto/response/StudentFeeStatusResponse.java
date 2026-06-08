package com.sms.dto.response;

import lombok.*;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class StudentFeeStatusResponse {
    private Long studentId;
    private String studentCode;
    private String studentName;
    private String className;
    private String academicYear;
    private List<FeeTypeStatusEntry> feeDetails;
    private Double totalDue;
    private Double totalPaid;
    private Double totalBalance;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class FeeTypeStatusEntry {
        private Long feeStructureId;
        private String feeType;
        private String frequency;
        private Double annualDue;
        private Double totalPaid;
        private Double balance;
    }
}
