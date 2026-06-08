package com.sms.dto.response;

import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class SectionResponse {
    private Long id;
    private String name;
    private Long schoolClassId;
    private String schoolClassName;
    private Long academicYearId;
    private String academicYearName;
    private Long classTeacherId;
    private String classTeacherName;  // e.g. "Priya Mehta"
    private long studentCount;
}
