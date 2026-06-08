package com.sms.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.util.List;

@Data
public class MarkEntryRequest {

    @NotEmpty(message = "Marks list cannot be empty")
    private List<SubjectMarkEntry> marks;

    @Data
    public static class SubjectMarkEntry {

        @NotNull(message = "Subject ID is required")
        private Long subjectId;

        @NotNull(message = "Marks obtained is required")
        @DecimalMin(value = "0.0", message = "Marks cannot be negative")
        private Double marksObtained;
    }
}