package com.sms.dto.request;


import com.sms.entity.AttendanceStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AttendanceUpdateRequest {

    @NotNull(message = "Status is required")
    private AttendanceStatus status;

    private String remarks;
}