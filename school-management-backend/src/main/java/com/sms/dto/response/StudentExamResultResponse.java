package com.sms.dto.response;

import lombok.*;
import java.time.LocalDate;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class StudentExamResultResponse {
    private Long studentId;
    private String studentCode;
    private String studentName;
    private Long examId;
    private String examName;
    private LocalDate examDate;
    private List<MarkResponse> subjectMarks;
    private Double totalMarksObtained;
    private Double totalMaxMarks;
    private Double percentage;
    private String overallGrade;
    private Boolean passed;             // true only if passed every subject
}
