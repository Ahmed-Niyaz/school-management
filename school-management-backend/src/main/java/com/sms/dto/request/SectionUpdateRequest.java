package com.sms.dto.request;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class SectionUpdateRequest {
    @NotBlank(message = "Section name is required")
    private String name;
}
