package com.sms.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class StudentAccountRequest {

    @NotNull(message = "Student ID is required")
    private Long studentId;          // must already be enrolled

    @NotBlank(message = "Username is required")
    private String username;

    @NotBlank @Size(min = 6, message = "Password must be at least 6 characters")
    private String password;
}