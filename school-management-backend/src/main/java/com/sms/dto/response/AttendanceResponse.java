package com.sms.dto.response;

import lombok.*;
import java.time.LocalDate;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class AttendanceResponse {
    private Long id;
    private Long studentId;
    private String studentCode;
    private String studentName;
    private LocalDate date;
    private String status;
    private String remarks;
    private Long sectionId;
    private String sectionName;
    private String markedBy;
}