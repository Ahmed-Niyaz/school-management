package com.sms.dto.request;


import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class TeacherRegisterRequest {

    // Login credentials (creates a row in users table)
    @NotBlank(message = "Username is required")
    private String username;

    @NotBlank @Size(min = 6, message = "Password must be at least 6 characters")
    private String password;

    // Teacher profile (creates a row in teachers table)
    @NotBlank(message = "First name is required")
    private String firstName;

    @NotBlank(message = "Last name is required")
    private String lastName;

    @NotBlank(message = "Employee code is required")
    private String employeeCode;

    private String phone;

    @Email(message = "Invalid email format")
    private String email;
}