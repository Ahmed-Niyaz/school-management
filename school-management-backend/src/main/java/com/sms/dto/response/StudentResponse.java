package com.sms.dto.response;

import lombok.*;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentResponse {
    private Long id;
    private String studentCode;
    private String firstName;
    private String lastName;
    private String fullName;
    private LocalDate dateOfBirth;
    private String gender;
    private String address;
    private String parentName;
    private String parentPhone;
    private String parentEmail;
    private Long sectionId;
    private String sectionName;    // e.g. "Grade 6 - A"
    private boolean active;
    private boolean hasLoginAccount;
}