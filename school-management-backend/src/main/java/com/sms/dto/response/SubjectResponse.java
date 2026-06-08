package com.sms.dto.response;

import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class SubjectResponse {
    private Long id;
    private String name;
    private String code;
}
