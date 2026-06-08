package com.sms.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AssignTeacherRequest {
    @NotNull(message = "Teacher ID is required")
    private Long teacherId;
}