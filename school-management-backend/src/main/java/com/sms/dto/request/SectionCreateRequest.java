package com.sms.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class SectionCreateRequest {
    @NotNull(message = "Class ID is required")
    private Long schoolClassId;

    @NotBlank(message = "Section name is required")
    private String name;           // "A", "B", "C"

    @NotNull(message = "Academic year ID is required")
    private Long academicYearId;

    private Long classTeacherId;   // optional at creation
}