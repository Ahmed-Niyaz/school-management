package com.sms.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class SectionAssignRequest {
    @NotNull(message = "Section ID is required")
    private Long sectionId;
}