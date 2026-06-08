package com.sms.dto.response;

import lombok.*;
import java.time.LocalDate;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class AttendanceSummaryResponse {
    private Long studentId;
    private String studentCode;
    private String studentName;
    private LocalDate startDate;
    private LocalDate endDate;
    private int totalDays;
    private int presentDays;
    private int absentDays;
    private int lateDays;
    private int halfDayDays;
    private double attendancePercentage;   // (present + late) / total * 100
}