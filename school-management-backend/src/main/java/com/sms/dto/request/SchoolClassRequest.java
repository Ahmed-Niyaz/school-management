package com.sms.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class SchoolClassRequest {
    @NotBlank(message = "Class name is required")
    private String name;           // "Grade 6", "Class 10"

    private String description;
}