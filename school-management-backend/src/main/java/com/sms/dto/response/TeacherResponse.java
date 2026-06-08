package com.sms.dto.response;
import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class TeacherResponse {
    private Long id;
    private String fullName;
    private String employeeCode;
    private String email;
    private String phone;
    private boolean active;
}