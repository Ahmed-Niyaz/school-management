package com.sms.dto.response;

import lombok.*;
import java.time.LocalDate;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ExamResponse {
    private Long id;
    private String name;
    private Long sectionId;
    private String sectionName;
    private LocalDate examDate;
    private Double totalMarks;
    private Double passingMarks;
}