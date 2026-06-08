package com.sms.dto.request;

import com.sms.entity.Gender;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.LocalDate;

@Data
public class StudentUpdateRequest {

    @NotBlank private String firstName;
    @NotBlank private String lastName;

    @NotNull @Past
    private LocalDate dateOfBirth;

    @NotNull
    private Gender gender;

    private String address;

    @NotBlank private String parentName;
    @NotBlank private String parentPhone;

    @Email private String parentEmail;
}