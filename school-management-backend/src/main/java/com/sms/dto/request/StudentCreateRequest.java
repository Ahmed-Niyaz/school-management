package com.sms.dto.request;

import com.sms.entity.Gender;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.LocalDate;

@Data
public class StudentCreateRequest {

    @NotBlank(message = "First name is required")
    private String firstName;

    @NotBlank(message = "Last name is required")
    private String lastName;

    @NotNull @Past(message = "Date of birth must be in the past")
    private LocalDate dateOfBirth;

    @NotNull private Gender gender;
    private String address;

    @NotBlank private String parentName;
    @NotBlank private String parentPhone;
    @Email  private String parentEmail;

    @NotNull(message = "Section is required")
    private Long sectionId;

    // ── Optional: provide these to create a login account during enrollment ──
    // If username is given, password must also be given
    private String username;

    @Size(min = 6, message = "Password must be at least 6 characters")
    private String password;
}