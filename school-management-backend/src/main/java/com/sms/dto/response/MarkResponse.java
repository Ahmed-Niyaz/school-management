package com.sms.dto.response;

import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class MarkResponse {
    private Long id;
    private Long subjectId;
    private String subjectName;
    private String subjectCode;
    private Double marksObtained;
    private Double maxMarks;
    private String grade;
    private Boolean passed;
}