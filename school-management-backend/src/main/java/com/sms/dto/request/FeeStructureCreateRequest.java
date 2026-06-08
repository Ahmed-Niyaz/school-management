package com.sms.dto.request;


import com.sms.entity.FeeFrequency;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class FeeStructureCreateRequest {

    @NotNull(message = "Class is required")
    private Long schoolClassId;

    @NotNull(message = "Academic year is required")
    private Long academicYearId;

    @NotBlank(message = "Fee type is required")
    private String feeType;               // "Tuition", "Lab", "Sports", "Transport"

    @NotNull @Positive(message = "Amount must be positive")
    private Double amount;                // amount per frequency period

    @NotNull(message = "Frequency is required")
    private FeeFrequency frequency;       // MONTHLY, QUARTERLY, ANNUAL

    private String description;
}