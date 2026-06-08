package com.sms.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.LocalDate;

@Data
public class ExamCreateRequest {

    @NotBlank(message = "Exam name is required")
    private String name;                    // "Unit Test 1", "Mid Term", "Annual"

    @NotNull(message = "Section is required")
    private Long sectionId;

    private LocalDate examDate;

    @NotNull @Positive(message = "Total marks must be positive")
    private Double totalMarks;              // max marks per subject in this exam

    @NotNull @Positive(message = "Passing marks must be positive")
    private Double passingMarks;            // passing threshold per subject
}