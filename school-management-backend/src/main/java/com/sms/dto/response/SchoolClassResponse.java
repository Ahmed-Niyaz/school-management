package com.sms.dto.response;

import lombok.*;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class SchoolClassResponse {
    private Long id;
    private String name;
    private String description;
    private List<SubjectResponse> subjects;
}
