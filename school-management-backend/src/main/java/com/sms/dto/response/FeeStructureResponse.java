package com.sms.dto.response;

import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class FeeStructureResponse {
    private Long id;
    private Long schoolClassId;
    private String schoolClassName;
    private Long academicYearId;
    private String academicYearName;
    private String feeType;
    private Double amount;
    private String frequency;
    private Double annualTotal;          // calculated: amount × periods
    private String description;
}
