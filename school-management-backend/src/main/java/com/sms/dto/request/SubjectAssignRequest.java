package com.sms.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class SubjectAssignRequest {
    @NotNull(message = "Subject ID is required")
    private Long subjectId;
}
