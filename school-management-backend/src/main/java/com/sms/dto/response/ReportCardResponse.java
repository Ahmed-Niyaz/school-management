package com.sms.dto.response;

import lombok.*;
import java.time.LocalDate;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ReportCardResponse {
    private Long studentId;
    private String studentCode;
    private String studentName;
    private String sectionName;
    private String academicYear;
    private List<ExamResultEntry> examResults;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class ExamResultEntry {
        private Long examId;
        private String examName;
        private LocalDate examDate;
        private List<MarkResponse> subjectMarks;
        private Double totalMarksObtained;
        private Double totalMaxMarks;
        private Double percentage;
        private String overallGrade;
        private Boolean passed;
    }
}